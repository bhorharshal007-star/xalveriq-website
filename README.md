# Xalveriq website

Static HTML, CSS and JavaScript. The HTML already contains the generated pharmacy sections. Serve the project root over HTTP for local preview. Opening an HTML file directly will break root-relative links and demo data requests.

With Python already installed on Windows, run `py -m http.server 5186 --bind 127.0.0.1` in this folder and open [the local homepage](http://127.0.0.1:5186/). Use Ctrl+C to stop the server.

## Site structure and motion

Visitors start with the studio offer, then see the tools, services, process, studio background, frequently asked questions and contact form. Pharmacy Discovery leads the service list. Detailed pricing lives in the India catalogue. All example routes, stock changes and conversations use simulated data.

| Area | Interaction | Where to edit |
| --- | --- | --- |
| Identity | The supplied Primary Logo appears in full in About. The header and footer show the symbol and name side by side using two views of the same asset. The symbol settles into place once on entry. | `assets/primary-logo.webp`, `.official-logo` and `.brand-seal` in `assets/studio.css` |
| Navigation | Each link lifts 3 px and scales to 104% on hover or keyboard focus. Opening the mobile menu staggers links by 60 ms. Escape returns focus to the menu button. | `assets/studio.css` and `assets/js/navigation.js` |
| Background | Two diagonal layers glide on alternating 16 and 13 second cycles. Their edges stay sharp. | `.silk` in `assets/studio.css` and `assets/silk.svg` |
| Earth | A 10.91-second opening move passes over the Atlantic, the Americas and the pole, then eases into continuous rotation. The 132 camera orientations were estimated from the supplied recording. No video is downloaded by the site. Scrolling, dragging or using the arrow keys interrupts the opening. Home and double-click return to India. Space toggles motion. | `assets/orbit.json` stores normalized rotations in x, y, z, w order. See `sampleTour` in `assets/js/globe.js`. The perspective distance is 2.23 Earth radii in both renderers. |
| Type | The globe wraps uppercase Xalveriq lettering and smaller service strips in opposite directions. Each strip repeats every 310 texture units with a 58-unit caption. The site logo uses the supplied artwork separately. | Keep `makeMap` and `texture` in sync with the shader in `assets/js/sphere.js`. |
| Routes | Intercontinental flights connect 50 points. Shorter routes join cities within three regional groups. Each path has 48 segments. The GPU interpolates the light along the arc and expands it at arrival. The software fallback projects the path on a smaller canvas. | Keep `nodes` and `countries` in the same order. Coordinates are longitude then latitude. The same camera projects land, arcs and pins. |
| Landings | A visible arrival triggers a short pulse and one Demo country label. The label tracks the endpoint for 2.24 seconds. At least 2.6 seconds pass before the next highlight. No visitor location or transaction feed is used. | `showArrival` in `assets/js/globe.js` and `.landing-pin` in `assets/studio.css` |
| Services and pricing | Newly visible rows rise into place in 65 ms increments. Opening the stock example shows a local three-step demonstration. | `assets/js/navigation.js` and `assets/js/studio.js` |
| Workflows and agencies | Switching demo tabs reveals a sample conversation or stock result. Each workflow step lights briefly. The agency example traces the four steps in sequence. | `assets/js/workflow.js` and the subpage rules in `assets/studio.css` |
| How we work | Three waves of filaments rise from a moving horizon. The numbered steps pulse in order, with the timeline switching to a vertical layout on phones. The agency illustration traces an enquiry through development and handover. | `assets/js/horizon.js` and `assets/studio.css` |

The globe uses WebGL 2 when supported and a smaller software canvas otherwise. It stops automatic rendering when offscreen or in a hidden tab. The operating system’s reduced-motion setting disables automatic rotation and decorative transitions. Manual globe controls remain available. Test with motion both enabled and reduced after changing timing.

## Production

Vercel runs `node scripts/public-site.mjs` without installing dependencies and serves only `dist/`. The script copies the public site from a clean checkout. The repository also contains a separate project which is excluded from this build. Run the build in a fresh directory to avoid stale files.

## Editing

| Location | What it controls |
| --- | --- |
| assets/type.css and assets/fonts/ | DM Sans for body and headings. DM Sans Bold for globe captions. Both fonts include SIL Open Font License files. |
| `index.html` | Company homepage, services table with pharmacy first, expandable sample stock handoff, FAQ, email enquiry and base styles |
| `assets/orbit.css` | Shared layouts and responsive motion styles |
| `assets/js/globe.js`, `assets/js/sphere.js`, `assets/silk.svg` and `assets/earth.json` | Interactive globe, simulated trails and simplified [Natural Earth 1:50m land](https://www.naturalearthdata.com/about/terms-of-use/) coastlines in hundredths of a degree |
| `assets/js/horizon.js` | Interactive colour fan in How we work |
| `assets/site.css` | Shared marketing theme, responsive layouts, animated gradient and reduced motion |
| `assets/js/navigation.js` and `assets/js/workflow.js` | Menu, reveals and fictional workflow preview |
| `assets/config/site.js` | Public email, WhatsApp, phone, hours and optional service URLs |
| `assets/config/pharmacy-pricing.js` | INR amounts, plan rules, hosting scope, templates, extras and external demo link |
| `industries/pharmacy/index.html` and `terms/index.html` | Pharmacy product page and terms |
| `assets/pharmacy-solutions/` | Shared generated styles, pharmacy components and screenshots |
| `scripts/pharmacy-form.html` | Shared pharmacy form template, including district choices and plan labels |
| `assets/js/pharmacy-*.js`, `assets/js/xq-common.js`, `assets/i18n/pharmacy.js` | Estimate, draft, quote state and Hindi overview |
| `demos/pharmacy/` and `assets/pharmacy/` | Local fictional storefront, dashboard, sample data, translations and browser storage |
| `Xalveriq-services-prompt.md` | Historical service brief. Check current prices against the site and catalogue. |
| `assets/studio.css` and `assets/js/studio.js` | Homepage, ribbon, moving tools, section transitions, stock example, draft composer, time zones and old link handling |
| `india/index.html` and `assets/js/india.js` | Catalogue, industry comparisons, pricing and WhatsApp enquiry |
| `agencies/index.html`, `workflows/index.html` and `privacy/index.html` | Partner pilot, workflow examples and privacy notice |
| `sitemap.xml` | Public marketing routes. Confirm the canonical hostname before publication. |
| `scripts/enquiry.mjs` and `tests/enquiry.test.mjs` | Optional server handler and isolated tests. The static preview has no inbox or booking service. |

## Keeping content in sync

Use Node 20 or newer. Run `node scripts/build.mjs` after changing marked fragments, the shared contact template, public contact configuration, pharmacy catalogue or base styles. It refreshes marked blocks across the website, including the India catalogue and workflows and regenerates `assets/pharmacy-solutions/xalveriq-shared.css`. Run `node scripts/build.mjs --check` to check without rewriting.

Some price and contact labels also appear directly in the HTML or shared template. Review them alongside catalogue changes. Keep the existing Xalveriq artwork, SVG definitions, colour values and favicon intact.

## Routes and data

- `/#contact` prepares an email. `/?topic=agency#contact` starts a partner enquiry. The preferred time is a request until confirmed.
- `/india/#pricing` lists prices. Legacy links such as `/#pricing` and `/?industry=pharmacy&need=quote#contact` redirect in the browser to the India catalogue or its quote form.
- `/workflows/` opens with pharmacy and lets visitors select other sample workflows. `/agencies/` describes the pilot. `/privacy/` explains what happens to visitor data.
- `/industries/pharmacy/` supports plan and add-on links. `/terms/` lists scope and payment terms.
- `/demos/pharmacy/` and `/demos/pharmacy/dashboard/` use fictional data in browser storage. The external medical store demo is a separate site. Local port 5178 is reserved by existing code for paired services on ports 8787 and 8789.

## Contact and configuration

The seven company pages use `socials` in `assets/config/site.js`. Instagram and LinkedIn are company profiles. YouTube currently points to the founder’s BuildXHarshal channel. If changing to a company channel, update both the URL and founder label in `assets/js/navigation.js`. A blank URL hides its icon.

The homepage prepares an email locally, with a copy option. WhatsApp links prepare drafts. No message is sent until the visitor sends it. Keep private credentials and enquiry records outside the site directory. The globe and stock example are illustrations.

Leave `schedulingUrl` empty until a verified calendar is available. A calendar click does not confirm a booking. The local `xq:interaction` event carries only an event name. No tracking provider is connected.

Leave `enquiryUrl` empty for email drafts. To enable direct delivery, use a trusted server with a 12 KiB body limit and pass a Web Request and trusted client identifier to the handler returned by `createEnquiryHandler`. Supply the site's exact origin, a shared rate limiter (`take`) and a durable `saveAndQueue` adapter. The adapter must atomically save the validated data and queue one owner notification, enforce a unique request ID, return an existing receipt for an identical retry and flag conflicting payloads. See the mock in `tests/enquiry.test.mjs`. There is no storage or notification adapter in this static project. Verify receipt and update the privacy notice before configuring the client URL. The client requires a successful JSON response with `received` true and the matching `requestId`.

## Checks

The original test command is `node --test "tests/*.test.mjs"`. Two suites use historic Git commit `1535a16`, absent from this isolated project, and some assertions describe older offers and styling. XLSX tests require the declared ExcelJS development dependency. The core, CSV and QR/language suites can run directly with Node. Lint and type checking require the development tools in the package manifest.
