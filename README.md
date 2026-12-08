# Ọjà Lagos — an open agentic market for Lagos small businesses

Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

Small shops in Lagos are invisible to big AI platforms. Ọjà Lagos shows another way: every
shop publishes **its own agent on its own website**, following the
[Worldwide Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md),
and one market assistant talks to all of them — in the visitor's browser, on the
visitor's own AI key, with the visitor's approval before any shop is contacted.

| Site | Folder | Live address | Network URL |
| --- | --- | --- | --- |
| Ọjà Lagos (market hub) | `oja-market/` | https://oja-lagos.netlify.app | https://oja-lagos.netlify.app/oja_market |
| Mama Tee's Kitchen (food shop) | `mama-tee-kitchen/` | https://mamatee-kitchen.netlify.app | https://mamatee-kitchen.netlify.app/mama_tee_kitchen |

The shops are fictional and every order is simulated: no payment, no real delivery.

## How it works

1. The visitor asks Ọjà, for example "I want a vegan lunch in Yaba today".
2. Ọjà's guide agent reads the market directory and picks the shops that fit.
3. Before contacting a shop, the visitor sees a consent card with the exact request.
   Nothing reaches the shop until they allow it.
4. The shop's own network (`agent-manifest.json` → `mama_tee_kitchen.network.json`) loads
   and runs **in the visitor's browser**, on the visitor's key. It reads the shop's live
   menu through the shop's action bridge — Ọjà keeps no prices of its own.
5. To order, the shop opens **its own window**, where the visitor types their name and
   address and confirms. Ọjà's chat only gets the order number and what was ordered.

Each shop also works on its own: its page has a full menu, cart, checkout and its own
assistant that can fill the cart and place a demo order (with a confirmation dialog).

## Spec conformance

- Public, CORS-enabled `agent-manifest.json`, `<network>.network.json` and `links.json`
  on each site (see `_headers`).
- Browser runtime in `runtime/` (the agentify-website runtime from the challenge repo).
- Chat interface plus BYOK settings (OpenRouter, Otari or any OpenAI-compatible router).
- Grounded capabilities: registered site actions (`website_*` tools) with write
  confirmation owned by the runtime and the site.
- Cross-origin call: the hub loads the shop's exact named network from a second origin,
  only after the visitor approves; the key goes only to the visitor's router.
- Closed peer policy (`allowed_peers`), private-context rules, step limits and honest
  error reporting from the runtime.

## Run it locally

Needs Node.js 22+.

```shell
node switch-urls.mjs local
node tools/agentify-website/scripts/serve_site.mjs mama-tee-kitchen --port 8091
node tools/agentify-website/scripts/serve_site.mjs oja-market --port 8090
```

Open http://localhost:8090/ (the hub) — the kitchen is at http://127.0.0.1:8091/. The two
host names are different on purpose, so the key cookie never reaches the other site.
Run `node switch-urls.mjs live` before you publish.

## Tests

```shell
(cd mama-tee-kitchen && node --test "tests/*.test.mjs")
(cd oja-market && node --test "tests/*.test.mjs")
node tools/agentify-website/scripts/build_network.mjs oja-market/oja_market.hocon --manifest oja-market/agent-manifest.json --check
node tools/agentify-website/scripts/check_partner.mjs https://mamatee-kitchen.netlify.app/mama_tee_kitchen --origin https://oja-lagos.netlify.app
```

## Deploy (Netlify)

Create one Netlify site per folder from this repository: **Add new site → Import from
Git**, pick this repo, set **Base directory** to the folder (`oja-market` or
`mama-tee-kitchen`), leave the build command empty and the publish directory as the base
directory, and name the sites `oja-lagos` and `mamatee-kitchen`. If a name is taken,
change it in `sites.json` and run `node switch-urls.mjs live` again.

## Credits and licence

The browser runtime and build scripts in `runtime/` and `tools/agentify-website/` come
from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
under the Apache-2.0 licence. Fonts are under the SIL Open Font License (see `fonts/`). Motion uses
[GSAP](https://github.com/greensock/GSAP) 3.15.1 (GreenSock standard no-charge licence)
and [Lenis](https://github.com/darkroomengineering/lenis) 1.3.30 (MIT), both stored in each
site's `vendor/` folder, with effects adapted from [React Bits](https://github.com/DavidHDev/react-bits)
(split text, count-up, spotlight card) rewritten in plain JavaScript in `motion.js`. All
motion turns off when the visitor's device asks for reduced motion.
