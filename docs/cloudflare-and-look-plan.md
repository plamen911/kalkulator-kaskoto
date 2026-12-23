# Каското on Cloudflare, with the home insurance look: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Каското looks like the home insurance calculator and runs at `kaskoto.zastrahovaite.com` on the new API.

**Architecture:** The React app takes over the whole page: header, background and card. Bootstrap stays and the look is matched in `src/index.css`. The build is uploaded to a Cloudflare Pages project; the two old pages then point to it.

**Tech Stack:** React 18, Vite 6, reactstrap, Bootstrap 5.2.3 (CDN), Playwright (new, tests only), Wrangler 4.

**Spec:** `docs/cloudflare-and-look-design.md`. Reference look: `/Applications/MAMP/htdocs/reactjs/propcalc-client/src`.

## Global Constraints

- Branch: `client-order-confirmation`. Commit messages have no attribution lines.
- UI texts are in Bulgarian. The order texts, questions, prices and API payload do not change.
- Colours: brand `#8b2131`, dark `#6b1021`, darker `#5a0d1c`, title grey `#4b4f54`, page `#f9fafb`.
- Content is at most 48rem wide. Checked widths: 375, 768 and 1200px, never scrolling sideways.
- All five pages have the card heading, the step badge and the steps.
- No new runtime dependency.
- Tests answer the API themselves: they never reach a real API, Лев Инс or the mail.
- **[ASK]** marks a step that changes something live. Get a yes for that step first.

## Review Focus

1. „Предназначение“ left empty: today the client gets through to page 4, where the API refuses the
   order. Expected: an error under the field on page 2. (Task 3)
2. Going back from page 4 and on again: every typed value and yes/no answer is still there. (Task 3)
3. A long email, name or document title on a 375px phone: it wraps, the page does not scroll sideways. (Task 4)
4. The API is down when the page opens: header, message and „Опитай отново“, not an empty page. (Task 2)
5. An API error for a field that is not on page 4: the help window opens and the typed data stays. (Task 3)

## Files

| File | Change |
|---|---|
| `playwright.config.js`, `tests/mock-api.js`, `tests/order.spec.js`, `tests/look.spec.js` | new: tests in a browser, with a fake API |
| `src/utils/Requester.js`, `vite.config.js` | new API address |
| `src/components/layout/BrandHeader.jsx` | new: logo, line, „Каското / без завишение“ |
| `src/components/layout/Layout.jsx`, `CascoCard.jsx` | page frame; card with heading and steps |
| `src/components/ui/YesNoChoice.jsx`, `NavButtons.jsx` | new: used by pages 2, 3 and 4 |
| `src/components/ui/StepProgress.jsx`, `src/pages/*.jsx`, `src/index.css`, `index.html` | the look |
| `deploy.sh`, `README.md` | Cloudflare instead of FTP |

> **Change, 2026-12-21:** the look is 1:1 with home insurance, see the top of the design. In Tasks 2 to 4 the
> styles come from Tailwind classes copied from `propcalc-client/src`, not from Bootstrap CSS. The tests,
> behaviour, file names and Tasks 5 to 7 stay. `YesNoChoice` matches `QuoteChoices` on red and the
> „За сградата“ answers on white. Build-time packages added: tailwindcss 3, @tailwindcss/forms, autoprefixer.

---

### Task 1: Tests for the order flow, and the new API address

**Files:** Create `playwright.config.js`, `tests/mock-api.js`, `tests/order.spec.js`. Modify `package.json`, `.gitignore`, `src/utils/Requester.js:3-5`, `vite.config.js:7-11`.

**Interfaces:**
- Produces: `mockApi(page, { vehicle, order, offersFail } = {})` in `tests/mock-api.js`. It answers `**/api/kaskoto**`, aborts every other request to `daike.eu` and `api.zastrahovaite.com`, and returns `{ orders, lookups }`, the arrays of received payloads. `vehicle` and `order` may be `{ status, body }`.
- Produces: `goToStep(page, n)` in the same file, which fills in valid data up to page `n`.

- [ ] **Step 1:** `npm i -D @playwright/test`; script `"test": "playwright test"`; ignore `test-results` and `playwright-report`. The config starts `npx vite --port 5183 --strictPort` and uses Chromium only.
- [ ] **Step 2:** Write `mock-api.js`. The answers have the shape of `KaskotoController` in calc-api: `offers()` with two amounts, `vehicle()` with id `123456`, `order()` with `order_num` `0001261221`.
- [ ] **Step 3:** Write `order.spec.js` against the page as it is now, finding fields by label or id:

```js
test('sends the order with what the client chose', async ({ page }) => {
  const api = await mockApi(page)
  await goToStep(page, 5)
  expect(api.lookups).toEqual([{ reg_no: 'EH1234AB', reg_cert_no: '123456789' }])
  expect(api.orders).toHaveLength(1)
  expect(api.orders[0]).toMatchObject({
    insurance_id: 1, insurance_type: 'trusted_service', vehicle_id: 123456, usage_id: 1,
    wheel_position: 2, cabriolet: 2, taxi_training: 2, has_lost_keys: '0', past_theft: 0,
    future_pledge: 0, personal_data_consent: true, broker_mandate_confirmed: true,
    broker_info_acknowledged: true,
  })
  await expect(page.getByText('0001261221')).toBeVisible()
})
test('does not send an order without the consent')       // orders is empty, the error is visible
test('a right-hand drive car opens the help window')     // no lookup is sent
```

- [ ] **Step 4:** Run `npm test`. Expected: 3 passed. They record today's behaviour, so a failure here means a wrong test.
- [ ] **Step 5:** In `Requester.js` the build's address becomes `https://api.zastrahovaite.com/api/v1/kaskoto`. In `vite.config.js` the defaults become `https://api.zastrahovaite.com` and `/api/v1/kaskoto`. Update both comments; the overrides stay.
- [ ] **Step 6:** Run `npm test && npm run build && ! grep -rq 'daike.eu/api' dist && grep -rlq 'api.zastrahovaite.com/api/v1/kaskoto' dist && echo OK`. Expected: 3 passed, `OK`.
- [ ] **Step 7:** Commit: `Use the new API, and test the order flow in a browser`.

### Task 2: Header and page frame

**Files:** Create `src/components/layout/BrandHeader.jsx`, `tests/look.spec.js`. Modify `Layout.jsx`, `src/index.css`, `index.html`, `src/pages/Page01.jsx`.

**Interfaces:**
- Produces: `<BrandHeader/>`, no props. `<Layout>{children}</Layout>` keeps its signature and renders the header first.

- [ ] **Step 1:** Write the failing tests in `look.spec.js`:

```js
for (const step of [1, 2, 3, 4, 5]) for (const width of [375, 768, 1200])
  test(`page ${step} at ${width}px has the header and does not scroll sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await mockApi(page); await goToStep(page, step)
    await expect(page.locator('.brand-header img')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Каското\s*без завишение/i)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
test('page 1 shows the header and a retry button when the API is down')   // offersFail: true
```

- [ ] **Step 2:** Run `npx playwright test look`. Expected: the header tests fail.
- [ ] **Step 3:** Build `BrandHeader`: the markup of `propcalc-client/src/App.jsx:19-30`, with the badge as an `h1` and the title „Каското“. Logo: `src/assets/brand/daike-logo.jpg`, alt „ДЖЕНЕРАЛ БРОКЕР КЛУБ ООД, ЗАСТРАХОВАЙТЕ С ДАЙКЕ“. Copy the `.brand-*` and `.calc-badge*` rules from its `src/index.css`, and reset the `h1` margin.
- [ ] **Step 4:** `Layout`: `#f9fafb` on the whole page, one centred column of at most 48rem with 1rem side padding (1.5rem from 576px), instead of the Bootstrap `row`/`col-md-8`. In `Page01` drop the `row`/`col-12` wrappers that cause negative margins.
- [ ] **Step 5:** `index.html`: `<link rel="canonical" href="https://kaskoto.zastrahovaite.com/">`, `og:url` with the same address, and `https://kaskoto.zastrahovaite.com/og-casco.jpg` in `og:image` and `twitter:image`. Remove the comment about the WordPress embed.
- [ ] **Step 6:** Run `npm test`. Expected: all pass.
- [ ] **Step 7:** Commit: `Add the brand header and the page frame of the home insurance calculator`.

### Task 3: Card, steps, choices and buttons on pages 2 to 4

**Files:** Create `src/components/ui/YesNoChoice.jsx`, `NavButtons.jsx`. Modify `CascoCard.jsx`, `StepProgress.jsx`, `Page02.jsx` to `Page05.jsx`, `src/index.css`, both spec files.

**Interfaces:**
- Produces: `<CascoCard step={2}>`: heading „ЗАСТРАХОВКА КАСКОТО“ (`h2`), the badge „Стъпка 2 от 5“ and `<StepProgress current={2}/>`. Pages stop rendering `StepProgress` themselves.
- Produces: `<YesNoChoice name label value onChange yes="1" no="2"/>`: a `fieldset` with a `legend` and two radio inputs with ids `${name}-yes` and `${name}-no`. `onChange` gets the value. On page 4, `no="0"`.
- Produces: `<NavButtons onBack onNext nextLabel="ПРОДЪЛЖИ" nextType="button"/>`: back on the left, next on the right.

- [ ] **Step 1:** Write the failing tests:

```js
test('pages 2 to 5 show the heading and the step')   // 'ЗАСТРАХОВКА КАСКОТО', `Стъпка ${n} от 5`
test('page 2 asks for the usage')                    // empty usage: 'Моля, изберете предназначение на автомобила.', no lookup
test('answers survive going back')                   // page 4: names, keys = 2, "изгубвани ключове" = ДА; back, forward; all kept
test('choices work with the keyboard')               // focus #cabriolet-no, ArrowLeft: #cabriolet-yes is checked
test('an API error for a hidden field opens the help window')
// order: { status: 422, body: { errors: { vehicle_id: ['Данните са изтекли.'] } } }: text visible, names still filled in
```

- [ ] **Step 2:** Run `npm test`. Expected: the heading, usage and choice tests fail.
- [ ] **Step 3:** Build the three components and use them on pages 2 to 5. Values to match: card radius .5rem with a shadow, padding 1/1.5/2rem; the badge is a white pill; step circles 2rem, 2.5rem from 640px, coming steps white at 30%; choices at least 44px high with a white 1px border, the chosen one white with brand text and a visible focus ring; next is a white pill, back a `#6b1021` pill, both 56px high on phones.
- [ ] **Step 4:** Fields: white, radius .375rem, at least 44px high, 16px text so that iPhones do not zoom in. A light red asterisk after the label of each required field. Labels in sentence case, same words: „Рег. номер на МПС“, „Номер на талон“, „Предназначение“, „Десен волан?“, „Кабриолет?“, „Такси/учебен?“, „Имена“, „ЕГН“, „Адрес по лична карта“, „Телефон за връзка“, „E-mail“.
- [ ] **Step 5:** Page 2 checks the usage together with the other fields, with the message from Step 1. This is the only change in behaviour.
- [ ] **Step 6:** Run `npm test`. Expected: all pass, including the unchanged payload test from Task 1.
- [ ] **Step 7:** Commit: `Match the card, steps, choices and buttons of the home insurance calculator`.

### Task 4: Page 1, page 5, the help window, and your review

**Files:** Modify `Page01.jsx`, `Page05.jsx`, `MessageModal.jsx`, `OrderDocuments.jsx`, `src/index.css`, `tests/look.spec.js`.

- [ ] **Step 1:** Write the failing test `long texts wrap on a phone`: 375px, an office email and a document title of 80 characters with no spaces, pages 1, 4 and 5; the sideways check from Task 2.
- [ ] **Step 2:** Page 1: the dropdown card with the new radius and shadow, white rounded offer cards, „Избери“ as a brand red pill. Page 5 and the help window: radius .75rem, pill buttons. Same content.
- [ ] **Step 3:** Remove the CSS rules nothing uses any more. Run `npm test && npm run build`. Expected: all pass.
- [ ] **Step 4:** Take screenshots of all five pages at 375 and 1200px and compare them with https://propcalc-dy7.pages.dev/.
- [ ] **Step 5:** Commit: `Match the first page, the confirmation and the help window`.
- [ ] **Step 6: Stop.** Plamen approves the look on http://localhost:5181 before Task 5.

### Task 5: Cloudflare Pages project and CORS

**Files:** Replace `deploy.sh`; modify `README.md`. In calc-api (branch `api-subdomain`): `config/services.yaml:17-23`, `tests/Api/CorsTest.php`, `specs/kaskoto-migration-plan.md`.

- [ ] **Step 1:** New `deploy.sh`, modelled on `propcalc-client/deploy.sh`: refuse uncommitted changes, run `npm test` and the build, stop unless `dist` has the new API address and not `daike.eu/api`, then `npx wrangler@4 pages deploy dist --project-name=kaskoto --branch=main`. `--dry-run` stops before the upload. The FTP version stays on `main`.
- [ ] **Step 2:** Run `./deploy.sh --dry-run`. Expected: tests pass, nothing is uploaded.
- [ ] **Step 3: [ASK]** `npx wrangler@4 pages project create kaskoto --production-branch=main`. Note the `pages.dev` address it prints; it may have a suffix.
- [ ] **Step 4:** In calc-api add that address and `https://kaskoto.zastrahovaite.com` to `ourSites()` in `CorsTest`. Run `vendor/bin/phpunit --filter CorsTest`: expected 2 failures. Add both to `app.cors_allowed_origins`; expected: pass. Then `composer test`.
- [ ] **Step 5:** In `specs/kaskoto-migration-plan.md` point stage 4.1 to this plan and answer open questions 1 and 3. Commit in both projects.
- [ ] **Step 6: [ASK]** Deploy the API (`./deploy.sh -n`, then `./deploy.sh --yes`), then Каското (`./deploy.sh`).
- [ ] **Step 7:** Plamen places a test order on the `pages.dev` address: real vehicle, contract preview, both emails, contract link.

### Task 6: `kaskoto.zastrahovaite.com`

- [ ] **Step 1: [ASK]** Add the custom domain to the Pages project in the Cloudflare dashboard. Only then, in cPanel's Zone Editor: CNAME `kaskoto` to the `pages.dev` address.
- [ ] **Step 2:** `curl -sI https://kaskoto.zastrahovaite.com/`: expected `200` with a valid certificate. The preview image also answers `200`.
- [ ] **Step 3:** Plamen places one more test order there, on a phone.

### Task 7: The old pages

- [x] **Step 1** (2026-12-21, no difference; repeat right before step 2)**:** Compare the 95 tariff values of `https://daike.eu/api/kaskoto` and `https://api.zastrahovaite.com/api/v1/kaskoto`. Expected: no difference.
- [x] **Step 2** (live since 2026-12-21)**:** A Redirect Rule in Cloudflare for daike.eu (decided 2026-12-21; no Laravel deploy): URI Path is in `/c/kaskoto`, `/c/kaskoto/`, `/public/c/kaskoto` → static `https://kaskoto.zastrahovaite.com/`, 302, preserve query string. Check: `curl -sI 'https://daike.eu/c/kaskoto?fbclid=x'` gives `302` and a `location` ending in `?fbclid=x`; `/c/kaskoto-assets/index.js` and `/api/kaskoto` still answer 200, because the WordPress page needs the API. Backup: the branch `kaskoto-redirect` in `daike_eu2`.
- [ ] **Step 3: [ASK]** On the WordPress page: the text from `docs/wordpress-page.html` and a button to `https://daike.eu/kaskoto/` instead of `#insurance-kaskoto`. Also stop loading the calculator's JS and CSS there: without that element the script fails.
- [ ] **Step 4:** After a week: 302 becomes 301, in the same rule.

## Not in this plan

Home insurance's own logo file and its move to the new API: separate, small changes in `propcalc-client`.
