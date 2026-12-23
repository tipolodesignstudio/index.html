# Hosting on Cloudflare Pages

www.tipolo.ca is served by Cloudflare Pages from this repository's `main`
branch. Every push to `main` deploys; other branches get preview URLs.

Project settings (Workers & Pages -> this project -> Settings -> Build):

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | `sh .cloudflare/build.sh` |
| Build output directory | `_site` |
| Build watch paths, exclude | `.github/*` |

The watch-path exclusion stops the daily Supabase keepalive commit (it only
touches `.github/keepalive/last-run.txt`) from triggering a deploy.

`_headers` sets security and cache headers. Unknown URLs get `404.html`.

`CNAME` is only used by GitHub Pages. The build leaves it out, and it can be
deleted once GitHub Pages is turned off.

## The site

Hand-written pages (`index.html`, `services/`, `store/`, `about/`,
`contact/`) share `assets/site.css`. The header and footer are repeated in
each file, so change them everywhere, `store/product/` and `404.html` included. The contact form
posts to Web3Forms with hCaptcha (`assets/contact.js`).

## The store

`store/products.json` holds the products. `assets/store.js` draws the grid, the
product page (`/store/product/?id=...`) and the cart from it.

- `"status": "draft"` products show on previews only, never on tipolo.ca.
  `"active"` products show everywhere. The current six are samples.
- With no active products, `/store/` shows the opening-soon page.
- `checkoutUrl` is empty, so the checkout button is off. No payment service
  is connected yet.

Earlier versions stay in git history: the holding page at `222b8f0` and the
first studio site at `aed98ad`.
