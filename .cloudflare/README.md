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

`_headers` sets security and cache headers. `404.html` is the not-found page;
without it Pages would answer every unknown URL with the homepage.

`CNAME` is only used by GitHub Pages. The build leaves it out, and it can be
deleted once GitHub Pages is turned off.

## Password lock

`functions/_middleware.js` puts the whole site behind a password while the
`SITE_PASSWORD` variable is set (Settings -> Variables and Secrets, type
**Secret**, Production and Preview). Browsers show their own sign-in box; any
user name works, only the password is checked. Locked pages are sent with
`noindex` so search engines skip them.

To open the site to the public: delete `SITE_PASSWORD`, then redeploy the
latest deployment (Deployments -> ... -> Retry deployment).
