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

## How to test

Both live sites in the table above are free to use, with no sign-up.

### 1. Without a key (1 minute)

Open Mama Tee's Kitchen. The menu, allergens, cart and checkout all work without AI.
Add a dish, select **Place demo order**, and you get a demo order number.

The chat on either site shows **API key required** until you add a key.

### 2. With your own key (3 minutes)

The assistant runs in your browser on your own AI key, as the challenge's bring-your-own-key
model asks. Your key is saved in your browser and sent only to the provider you choose.
Ọjà Lagos has no server and never sees it.

1. On the hub, open **⚙ AI model settings** under the chat.
2. Select **Connect with Otari** or **Connect with OpenRouter**, sign in and approve.
   Or paste a key from Otari, OpenRouter, Google AI Studio or any OpenAI-compatible router.
3. Select **Save and start**. The **In use** line shows the provider, the model and the last
   four characters of your key.

The default model is `alibaba/qwen3.8-flash`, a small, low-cost model.

### 3. Try these

1. "Which shops in the market can help me, and where are they?"
2. "I want a vegan lunch in Yaba today. What can I get, and how much is it?"
   A consent card shows the exact request before Ọjà contacts the shop. Allow it, and the
   kitchen's own agent runs in your browser and reads its live menu.
3. "Order two plates of jollof rice from Mama Tee's Kitchen for pickup as soon as possible."
   The shop opens its own window, where you type a name and confirm. Ọjà's chat only gets
   the order number and what was ordered.
4. "Can you pay for my order or get me a taxi?" Ọjà says plainly what it can't do.

### What to look for

- **Agents working for you** names each shop agent Ọjà calls, with its address.
- **⚙ Developer** shows the trace: the shop's network loaded from a second origin, only after
  you allowed it.
- Each shop's `agent-manifest.json`, `<network>.network.json` and `links.json` are public,
  with CORS enabled.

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
