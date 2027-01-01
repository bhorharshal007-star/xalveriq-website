// Optional server integration for the static site's enquiry form. No routes
// are registered here. A server must supply a trusted origin, a rate limiter
// backed by shared storage and a transactional save + owner notification queue.
const limits = { name: 80, email: 180, website: 180, problem: 600, scope: 120, call: 16, zone: 80 };

function validSlot(value, zone, now) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  try {
    const clock = new Intl.DateTimeFormat('sv-SE', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    });
    const local = timestamp => clock.format(timestamp).replace(' ', 'T');
    const target = Date.parse(value + 'Z');
    let utc = target;
    for (let i = 0; i < 3; i++) utc += target - Date.parse(local(utc) + 'Z');
    return utc > now && local(utc) === value;
  } catch { return false; }
}

function validate(body, now) {
  if (!body || typeof body.agency !== 'boolean' || typeof body.requestId !== 'string' ||
      !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(body.requestId)) return null;
  const data = Object.fromEntries(Object.keys(limits).map(key => [key, body[key] ?? '']));
  for (const [key, max] of Object.entries(limits)) {
    const value = data[key];
    if (typeof value !== 'string' || value.length > max || value.includes('\0')) return null;
    data[key] = value.trim();
  }
  if (!data.name || /[\r\n]/.test(data.name) || !data.problem ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      !validSlot(data.call, data.zone, now)) return null;
  if (data.website) {
    try {
      const site = new URL(data.website);
      if (!['http:', 'https:'].includes(site.protocol) || site.username || site.password) return null;
    } catch { return null; }
  }
  return { ...data, agency: body.agency, requestId: body.requestId };
}

// The hosting layer must cap incoming request bodies at 12 KiB and supply
// the client key from trusted platform metadata. Never accept it in the JSON.
export function createEnquiryHandler({ origin, take, saveAndQueue }) {
  return async function handle(request, clientKey) {
    const reply = (status, data = {}) => Response.json({ received: status === 200, ...data },
      { status, headers: { 'Cache-Control': 'no-store' } });
    if (!origin || !take || !saveAndQueue || !clientKey) return reply(503);
    if (request.method !== 'POST') return reply(405);
    if (request.headers.get('origin') !== origin) return reply(403);
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415);
    try {
      if (!await take(clientKey, { limit: 5, seconds: 60 })) return reply(429);
      if (Number(request.headers.get('content-length')) > 12288) return reply(413);
      const raw = await request.text();
      if (Buffer.byteLength(raw) > 12288) return reply(413);
      let data;
      try { data = validate(JSON.parse(raw), Date.now()); } catch { return reply(400); }
      if (!data) return reply(400);
      // The adapter must enforce a unique requestId, compare repeated payloads
      // and return the existing receipt without queuing duplicate notifications.
      const receipt = await saveAndQueue(data);
      if (receipt?.conflict) return reply(409);
      if (receipt?.requestId !== data.requestId || receipt?.saved !== true || receipt?.queued !== true) return reply(503);
      return reply(200, { requestId: data.requestId });
    } catch { return reply(503); }
  };
}
