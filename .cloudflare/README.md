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

`_headers` sets security and cache headers. There is no `404.html` while the
holding page is live, so Pages answers any unknown URL with the contact page.

`CNAME` is only used by GitHub Pages. The build leaves it out, and it can be
deleted once GitHub Pages is turned off.

## Holding page and the studio site

`main` currently serves the temporary "under construction" contact page
(`index.html`, Web3Forms + hCaptcha). It is public: the password lock
(`functions/_middleware.js`) was removed with the studio site, so the
`SITE_PASSWORD` secret does nothing on `main` and can be deleted.

The full studio site (pages, `assets/`, `404.html` and the password lock) is
kept in git history at commit `aed98ad`. To relaunch it, revert the pull
request that put the holding page back (GitHub -> the merged PR -> Revert),
or restore those files from `aed98ad`. If the site should still be locked
when it comes back, keep `SITE_PASSWORD` set before merging.
