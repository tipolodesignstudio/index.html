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

Five hand-written pages (`index.html`, `services/`, `store/`, `about/`,
`contact/`) share `assets/site.css`. The header and footer are repeated in
each file, so change them in all five and in `404.html`. The contact form
posts to Web3Forms with hCaptcha (`assets/contact.js`).

Earlier versions stay in git history: the holding page at `222b8f0` and the
first studio site at `aed98ad`.
