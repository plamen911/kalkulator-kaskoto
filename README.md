# Каското calculator

The page where clients price and order the „Каското без завишение“ car insurance.
React 18, Redux Toolkit, Tailwind 3 and Vite.

It looks like the home insurance calculator (`propcalc-client`). The end of page 4 and the
confirmation follow the client's own design. See `docs/cloudflare-and-look-design.md`.

## Work on it

```bash
npm install
npm run dev -- --port 5181
```

**The local page talks to the live API** through the Vite proxy (`vite.config.js`), so an order
sent from it is a real order and the office gets the e-mail.

## Test

```bash
npx playwright install chromium   # once
npm test
```

The tests use a made-up API (`tests/mock-api.js`) and never send a real order.

## Publish

```bash
./deploy.sh --dry-run   # test and build only
./deploy.sh             # test, build, ask, publish
```

It goes to the Cloudflare Pages project `kaskoto`. A git push publishes nothing. Log in once with
`npx wrangler@4 login`. To go back, choose an earlier deployment in the Cloudflare dashboard.

The API is in the `calc-api` project. It answers only the sites in `app.cors_allowed_origins`,
so a new address of this page has to be added and deployed there first.

The old pages on zastrahovaite.com and daike.eu are published over FTP from the commit `3794563`, the last one before the new calculator
(`git switch -c old-form 3794563`).
