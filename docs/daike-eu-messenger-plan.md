# The daike.eu messenger, and Каското at daike.eu/kaskoto: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Status:** live since 2026-12-23.

**Goal:** Clients open and stay on `https://daike.eu/kaskoto/`, and each further calculator is one more line in a list.

**Architecture:** A small Cloudflare Worker („the messenger“) answers `daike.eu/<name>`, takes the files from that calculator's Cloudflare Pages project and hands them over. The calculators are still published separately. Laravel and the APIs do not change.

**Tech Stack:** Cloudflare Workers (plain JavaScript, no packages), `node --test`, Wrangler 4; Vite 6 and Playwright in Каското.

**Spec:** the decisions below, agreed with Plamen on 2026-12-23.

## Decisions

| Approach | For | Against |
|---|---|---|
| **Messenger on daike.eu (chosen)** | The address bar stays on daike.eu; one place for all calculators; no DNS | One more part that all calculators depend on |
| Redirect (live since 2026-12-23) | No code | The address bar shows zastrahovaite.com |
| `kaskoto.daike.eu` | No messenger | A DNS record and an API change for each calculator; not the address Teodor asked for |

- `https://daike.eu/kaskoto/` becomes the main address, also for Google.
- `kaskoto.zastrahovaite.com` keeps working and names daike.eu as the main address. It does not redirect: that domain is not on Cloudflare, so a Redirect Rule cannot do it.
- Files in `/assets/` are kept by the browser for a year. The page itself is always checked for a new version.
- Home insurance follows in its own plan. **Do not add the `imushtestvo` DNS record in cPanel.**

## Checked on 2026-12-23

- Both APIs accept `https://daike.eu`, so no API deploy is needed.
- `vite build --base=./` gives a build that works from any folder. Only `manifest.webmanifest` still has absolute paths.
- Pages answers **200 with the HTML page** for a file that does not exist, for example `/assets/index-OLD.js`.
- Redirect Rules run before Workers. So the messenger can be ready while the redirect still works, and switching is turning one rule off.

## Global Constraints

- **[ASK]** marks a step that changes something live. Get a yes for that step first.
- Каското: branch `client-order-confirmation`. Commit messages have no attribution lines.
- No secrets, office phones or emails in the messenger.
- The messenger never sends the visitor's cookies to a Pages project: on daike.eu they belong to Laravel.
- Nobody sends a test order except Plamen: orders are real.

## Review Focus

1. A visitor's page is open while a new version is published, and it asks for an old file. Expected: 404, never the HTML page saved for a year as code. (Task 1)
2. `daike.eu/kaskoto` without the last slash, with `?fbclid=x`. Expected: `/kaskoto/?fbclid=x`, with all files loading. (Task 1)
3. Cloudflare Pages does not answer. Expected: a short message in Bulgarian and status 503, not a blank page. (Task 1)
4. A Laravel address that begins the same, such as `daike.eu/kaskoto-info`. Expected: Laravel answers. (Task 1)
5. `daike.eu/Kaskoto`, as phones like to write it. Expected: the calculator opens, as it does today. (Task 4)

## Files

| File | Change |
|---|---|
| `/Applications/MAMP/htdocs/reactjs/daike-router/` | new project, own git repository |
| `src/index.js`, `test/index.test.js`, `wrangler.jsonc`, `package.json` | the messenger, its tests and addresses |
| `deploy.sh`, `README.md` | publishing, and how to add a calculator |
| Каското: `vite.config.js`, `public/manifest.webmanifest`, `index.html`, `deploy.sh`, `tests/look.spec.js` | works from a folder; new main address |

---

### Task 1: The messenger

**Files:** Create `package.json` (`"type": "module"`, script `"test": "node --test"`), `src/index.js`, `test/index.test.js`, `.gitignore`.

**Interfaces:**
- Produces: `calculators`, an object of folder name → Pages address, with `'kaskoto-test'` and `'kaskoto'`, both `https://kaskoto.pages.dev`.
- Produces: `handle(request: Request, fetcher = fetch): Promise<Response>`. The default export is `{ fetch: request => handle(request) }`.

- [x] **Step 1:** Write the failing tests. `fetcher` is a stand-in that records what it was asked for.

| Request | Expected |
|---|---|
| `/kaskoto?fbclid=x` | 302 to `https://daike.eu/kaskoto/?fbclid=x`, nothing fetched |
| `/kaskoto/` | fetches `https://kaskoto.pages.dev/`; the page's own `cache-control` is kept |
| `/kaskoto/assets/index-a.js` | fetches `/assets/index-a.js`; `cache-control: public, max-age=31536000, immutable` |
| `/kaskoto/assets/index-OLD.js`, answered 200 `text/html` | 404, `cache-control: no-store` |
| `/kaskoto/daike-icon-192.png` | the picture, without the one-year rule |
| `/kaskoto/` with `Cookie` and `If-None-Match` | `If-None-Match` is passed on, `Cookie` is not; a 304 comes back as 304 |
| `POST /kaskoto/` | 405 |
| `fetcher` throws, or answers 500 | 503, `retry-after: 30`, „В момента калкулаторът не може да се зареди. Моля, опитайте отново след малко.“ |
| `/kaskoto-info`, `/toString` | the original request goes on unchanged to Laravel |

- [x] **Step 2:** `npm test`. Expected: all fail, `handle` is missing.
- [x] **Step 3:** Implement `handle`. Look names up with `Object.hasOwn`. Pass on only `accept`, `if-none-match`, `if-modified-since` and `user-agent`.
- [x] **Step 4:** `npm test`. Expected: all pass.
- [x] **Step 5:** `git init`, commit: `Serve the calculators under daike.eu`.

### Task 2: Каското works from a folder

**Files:** Modify `vite.config.js`, `public/manifest.webmanifest`, `deploy.sh`, `tests/look.spec.js`.

- [x] **Step 1:** Write the failing test `the app on the phone opens the calculator's own folder`: in `manifest.webmanifest`, `start_url` and `scope` are `./`, there is no `id`, and no icon address begins with `/`.
- [x] **Step 2:** `npx playwright test look -g "own folder"`. Expected: fails.
- [x] **Step 3:** Change the manifest as tested. In `vite.config.js` add `base: './'`.
- [x] **Step 4:** In `deploy.sh`, after the build, stop unless `dist/index.html` contains `src="./assets/`: `the build would not work at daike.eu/kaskoto/`.
- [x] **Step 5:** `./deploy.sh --dry-run` after committing `Let the calculator run from any folder`. Expected: all tests pass, `nothing was published`.
- [x] **Step 6: [ASK]** `./deploy.sh`. Then check that kaskoto.zastrahovaite.com still opens and shows prices. Nothing changes for clients.

### Task 3: Publish the messenger on a test address

**Files:** Create `wrangler.jsonc`, `deploy.sh`, `README.md` in `daike-router`.

- [x] **Step 1:** `wrangler.jsonc`: name `daike-router`, main `src/index.js`, `workers_dev: false`, and one route: `daike.eu/kaskoto-test*`, zone `daike.eu`.
- [x] **Step 2:** `deploy.sh`, in the style of Каското's: refuse uncommitted changes, `npm test`, `--dry-run` stops there, ask, `npx --yes wrangler@4 deploy`, then check that every published address answers 200 and that `https://daike.eu/` and `https://daike.eu/api/kaskoto` still do.
- [x] **Step 3:** `README.md`: what it does, and **how to add a calculator**: publish it as a Pages project with `base: './'` and a relative manifest; check that its API accepts `https://daike.eu`; add a line in `calculators` and a route; `./deploy.sh`. Also: names in use by Laravel (`c`, `api`, `public`, `star-admin`), a setting saved in the browser needs the calculator's name in its key because all share daike.eu, and how to go back (`npx wrangler@4 rollback`).
- [x] **Step 4:** Commit. **[ASK]** `./deploy.sh`. Clients do not know this address.
- [x] **Step 5:** Playwright, by a script outside the project, on `https://daike.eu/kaskoto-test/` at 375 and 1200px: 19 amounts, both „Избери“ buttons, page 2 opens, no console errors, every file from daike.eu, address bar unchanged. No lookup and no order.
- [x] **Step 6:** Speed: load the page and its script 20 times each from `kaskoto.pages.dev` and `daike.eu/kaskoto-test/`, compare the medians. Expected: at most 50 ms more. Otherwise stop and discuss.
- [x] **Step 7:** Plamen, on a phone: vehicle lookup, contract preview, one test order with both emails.

### Task 4: Switch daike.eu/kaskoto

- [x] **Step 1: [ASK]** Add the route `daike.eu/kaskoto*` and publish. The redirect still wins, so clients notice nothing.
- [x] **Step 2: [ASK]** In Cloudflare → daike.eu → Redirect Rules, change „Каското: short link“ so that it catches only capital letters, and leads to `https://daike.eu/kaskoto/` (302, query string kept):
  `(lower(http.request.uri.path) in {"/kaskoto" "/kaskoto/"} and http.request.uri.path ne "/kaskoto" and http.request.uri.path ne "/kaskoto/")`
- [x] **Step 3:** Check with `curl`: `/kaskoto/` 200; `/kaskoto?fbclid=x` → `/kaskoto/?fbclid=x`; `/Kaskoto` → `/kaskoto/`; `/`, `/api/kaskoto` and `/c/kaskoto-assets/index.js` still 200. Repeat Task 3 step 5 on `/kaskoto/`.
- [x] **Step 4: [ASK]** Change the target of „Каското: new address“ (`/c/kaskoto`) to `https://daike.eu/kaskoto/`.

**To go back:** set „Каското: short link“ to its old filter and target, `https://kaskoto.zastrahovaite.com/`. It works at once, without publishing anything.

### Task 5: The main address, and tidying up

**Files:** Каското: `index.html`, `deploy.sh`, `tests/look.spec.js`, `CLAUDE.md`, `AGENTS.md`, `docs/cloudflare-and-look-plan.md`.

- [x] **Step 1:** Write the failing test `Google and Facebook get the main address`: canonical and `og:url` are `https://daike.eu/kaskoto/`, `og:image` and `twitter:image` are `https://daike.eu/kaskoto/og-casco.jpg`.
- [x] **Step 2:** Change `index.html`; `npm test`. Expected: all pass.
- [x] **Step 3:** At its end, `deploy.sh` also checks that `https://daike.eu/kaskoto/` serves the new commit, and reports an error if not. It waits up to half a minute: a new version reached daike.eu a few seconds later than pages.dev.
- [x] **Step 4:** Update the notes. In `cloudflare-and-look-plan.md`, Task 7: the button on the WordPress page leads to `https://daike.eu/kaskoto/`.
- [x] **Step 5:** Commit. **[ASK]** `./deploy.sh`.
- [x] **Step 6: [ASK]** Remove `kaskoto-test` from the messenger's list and routes, and publish it.
- [x] **Step 7: [ASK]** Remove the unfinished `imushtestvo.zastrahovaite.com` from the Pages project `propcalc`.

## Not in this plan

- Home insurance at `daike.eu/imushtestvo`: its own short plan, following the README.
- Making the redirects permanent (301), a week after the switch.
- Redirecting kaskoto.zastrahovaite.com to daike.eu.
