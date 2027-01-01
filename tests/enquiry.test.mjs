import test from 'node:test';
import assert from 'node:assert/strict';
import { createEnquiryHandler } from '../scripts/enquiry.mjs';

const origin = 'https://example.org';
const draft = {
  requestId: 'bf31d7ce-66de-43e9-9724-bbdd9f1868e1', agency: false,
  name: 'Example', email: 'sample@example.org', problem: 'Synthetic stock test',
  zone: 'Asia/Kolkata', call: '2099-05-10T09:00'
};
const post = (changes = {}, source = origin) => new Request(origin + '/test', {
  method: 'POST', headers: { origin: source, 'content-type': 'application/json' },
  body: JSON.stringify({ ...draft, ...changes })
});

test('enquiry handler stays unavailable without an approved adapter or trusted client', async () => {
  assert.equal((await createEnquiryHandler({})(post(), 'client')).status, 503);
  const handle = createEnquiryHandler({ origin, take: () => true, saveAndQueue: () => null });
  assert.equal((await handle(post(), null)).status, 503);
  assert.equal((await handle(post(), 'client')).status, 503);
});

test('invalid form fields, excessive requests and other origins do not reach the inbox', async () => {
  let writes = 0;
  const handle = createEnquiryHandler({
    origin, take: key => key !== 'blocked', saveAndQueue: () => { writes++; }
  });
  assert.equal((await handle(post(), 'blocked')).status, 429);
  assert.equal((await handle(post({}, 'https://example.net'), 'client')).status, 403);
  for (const bad of [{name: ' '}, {email: 'incorrect'}, {problem: 'x'.repeat(601)},
    {website: 'file:///test'}, {call:'2001-01-01T12:00'}, {zone:'Invalid'}, {requestId: 1}]) {
    assert.equal((await handle(post(bad), 'client')).status, 400);
  }
  assert.equal(writes, 0);
});

test('retries after lost acknowledgement create one record and one queued notice in a test adapter', async () => {
  const inbox = new Map(), notices = [];
  const handle = createEnquiryHandler({
    origin, take: () => true,
    saveAndQueue(data) {
      const id = data.requestId;
      if (!inbox.has(id)) {
        inbox.set(id, data);
        notices.push(id);
        throw Error('simulated lost acknowledgement');
      }
      if (inbox.get(id).name !== data.name) return { conflict: true };
      return { saved: true, queued: true, requestId: id };
    }
  });
  assert.equal((await handle(post(), 'client')).status, 503);
  assert.deepEqual(await (await handle(post(), 'client')).json(), { received: true, requestId: draft.requestId });
  assert.equal((await handle(post({name: 'changed'}), 'client')).status, 409);
  assert.equal(inbox.size, 1);
  assert.deepEqual(notices, [draft.requestId]);
});
