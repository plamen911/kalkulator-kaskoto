# Каското on Cloudflare, with the look of the home insurance calculator

Design, approved 2026-12-21. Plan: `cloudflare-and-look-plan.md`.

## Change, 2026-12-21: the look is 1:1

Plamen asked for the UI to match home insurance 1:1. This replaces what the rest of this document says
about styles:

- **Tailwind instead of Bootstrap.** The same config and the class strings copied from `propcalc-client`
  give the same result; imitating them in Bootstrap CSS does not. Bootstrap, reactstrap, Font Awesome and
  react-tooltip go. The order-flow tests are written first, against the old form.
- **Page 1 is a card like the others**, with the heading, the badge and the steps.
  The offers are rows like the packages in home insurance, and the explanations open in the same window.
- **Included after all:** the „Добави на телефона“ button, with its manifest, and the card that grows
  slightly when pointed at.
- Material UI is not added: its dialog, arrows and headings are matched with a native `<dialog>`, inline SVG
  and classes.

## Goal

Каското and home insurance (`propcalc-client`, https://propcalc-dy7.pages.dev/) look like one
product and are hosted the same way. Каското gets its own address, `kaskoto.zastrahovaite.com`,
and uses the new API at `api.zastrahovaite.com`.

**Why its own address:** today it is embedded in two sites. Each one adds its own header, and the
WordPress theme changes the fonts, the dropdown and the icons.

**Not included:** changes to the prices, the questions, the texts of the order or the API's answers;
a rewrite in Tailwind; the ГО and older casco calculators.

## Approaches

| Approach | For | Against |
|---|---|---|
| **Own address on Cloudflare Pages (chosen)** | One look, one deploy, React owns the whole page | A DNS record, and the old pages must point to it |
| Stay embedded, header in React with a switch | No new hosting | The theme still changes the look, two deploys, a header that behaves differently per site |
| Stay embedded, align only the card | Smallest change | The two calculators never match |

For the styles: keep Bootstrap and match the look in CSS (chosen). Moving to Tailwind would mean
rewriting a working order form, and clients would see no difference.

## The look

Taken from `propcalc-client`: `src/index.css`, `App.jsx`, `MultiStepForm.jsx`, `ProceedButton.jsx`,
`BackButton.jsx` and `EstateDataForm.jsx`.

    [logo]  |  КАСКОТО                    <- all five pages, grey page behind it
            |  БЕЗ ЗАВИШЕНИЕ
    +----------------------------------------------+
    | ЗАСТРАХОВКА КАСКОТО        (Стъпка 2 от 5)   |  <- pages 2 to 5
    |   (v)------(2)------(3)------(4)------(5)    |
    |                                              |
    | Рег. номер на МПС *                          |
    | [                                          ] |
    | Десен волан? *                               |
    | [      ДА       ] [       НЕ       ]         |
    |                                              |
    | (<- НАЗАД)                    (ПРОДЪЛЖИ ->)  |
    +----------------------------------------------+

- **Header:** logo, line and „КАСКОТО / без завишение“, stacked on phones and side by side from
  768px. A new `components/layout/BrandHeader.jsx`, shown by `Layout`.
- **Page:** light grey background (`#f9fafb`), content up to 48rem wide.
- **Page 1:** the header, the card heading with the steps, then the dropdown.
  The offers table and the features keep their content; „Избери“ becomes a pill in the brand red,
  because it is on a light background.
- **Pages 2 to 5:** the heading and the step badge on one line, the numbered steps under it. The
  count stays 5, with „Оферта“ ticked.
- **Yes/no questions:** two outlined buttons, the chosen one white. They stay real radio inputs, so
  the keyboard and screen readers work as before.
- **Fields:** white, rounded, at least 44px high. A required field has an asterisk.
- **Buttons:** white pill to go on, darker red pill to go back.
- **Page 5 and the help window:** same content, same rounded style.

Left out on purpose: the „Добави на телефона“ button and the card that grows when pointed at.

## Shared parts

Each calculator keeps its own copy of the logo and the header. Office name, email, phones, documents
and the contract come from the API. The logo is `src/assets/brand/daike-logo.jpg` until there is one
with a transparent background: the JPG shows as a white box on the grey page.

## Hosting

- A new Cloudflare Pages project, `kaskoto`, uploaded with Wrangler as `propcalc` is. The new
  `deploy.sh` builds, checks that the build uses `api.zastrahovaite.com`, and uploads. It always
  names the production branch, because Wrangler makes only a preview from any other git branch.
- `Requester.js` and the defaults in `vite.config.js` change to the new API. No setting is needed
  for `npm run dev` any more.
- The API's CORS list (`app.cors_allowed_origins`) gets `https://kaskoto.zastrahovaite.com` and the
  project's `pages.dev` address. That needs an API deploy before the first test there.
- DNS is at the hosting company (cPanel): first add the domain in the Pages project, then a CNAME
  `kaskoto` pointing to the project's `pages.dev` address.
- `index.html` gets a canonical link and a full address for the preview image, which today is
  relative. Facebook needs a full one.
- The old FTP `deploy.sh` is in the commit `3794563`, for urgent fixes to the live WordPress page.
  `main` has the new calculator since 2026-12-23.

## Old pages, at the switch

- **daike.eu/c/kaskoto** redirects to the new address and keeps the query string, so ads and shared
  links still work. Temporary (302) for the first week, then permanent (301).
- **zastrahovaite.com/service/kaskoto/** keeps its address, title and menu entry. A button to the
  calculator replaces the embedded one. It needs a short text, or Google has little to show.
- Neither page has visitor tracking in its HTML today (checked 2026-12-21), so none has to move.
- To go back: undo the redirect and the button. The old API stays until stage 5 of the migration.

## Order of work

1. Header, look and the new API address, checked on localhost. **You approve the look.**
2. Pages project, `deploy.sh`, CORS. Full test order on the `pages.dev` address.
3. DNS record, one more test order on `kaskoto.zastrahovaite.com`.
4. Compare the tariffs with daike.eu once more, then the redirect and the WordPress button.
5. Separately: home insurance gets its own logo file instead of loading it from daike.eu.

Every deploy and every change to a live page is confirmed first.

## Done when

- All five pages match home insurance at 375px, 768px and 1200px, with no sideways scrolling.
- An order can be completed with the keyboard only, and field errors show under their fields.
- An order from the new address arrives, with its email and a working contract link.
- Both old pages lead to the new address.

## This changes earlier decisions

- `order-confirmation-decisions.md`, plan: the update goes live with the new API, not first on daike.eu.
- `calc-api/specs/kaskoto-migration-plan.md`: stage 4.1 becomes this work, and open questions 1 and 3
  are answered.

## Waiting for the client

- A logo with a transparent background (SVG or PNG). Work starts without it.
- The text for the WordPress page.

## Change, 2026-12-21: the client's own design where he made one

The client's ZIP redesigns the end of page 4 (documents, consent, buttons) and the confirmation
card on page 5. The client has approved that look, so these parts follow it. Everything else,
the header and the steps included, follows the home insurance calculator.

## Change, 2026-12-23: all pages follow the client's ZIP

Teodor wants the look of his ZIP on every page. This replaces the home insurance look. The ZIP is
commit 3794563 with his changes to the end of page 4, page 5 and the help window, so pages 1 to 4 go
back to the earlier look, rebuilt in Tailwind. Bootstrap does not come back.

Different from the ZIP on purpose:

- The logo header is on every page: the ZIP was made to be embedded in a site that has one.
- The documents section on page 4 stays as it was, with the contract filled in with the client's details.
- No delivery address, and the approved sentence with art. 325.
- The explanation of an offer opens in a window on click: pointing at an icon does not work on phones.
- „Предназначение“ is required on page 2, and API errors, the retry button and the loading text stay.
- The consent text stays white when it is not ticked: the ZIP's red on red cannot be read.
- „Избери“ stays on one line, and on tablets the content is a little wider, so that the table fits.
- „Добави на телефона“ stays.

## Change, 2026-12-24: the dropdowns follow the home insurance calculator

The two dropdowns (amount, „Предназначение“) look and open like „Обект и допълнения“ on
https://daike.eu/imushtestvo/, not like the ZIP. The numbers in `src/index.css` are measured there.
The text fields are as high as the dropdowns (47px).
The yes/no questions on page 2 have its two big buttons as well. Page 4 keeps the plain radio buttons.
