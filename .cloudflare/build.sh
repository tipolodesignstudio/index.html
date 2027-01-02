#!/bin/sh
# Cloudflare Pages build for www.tipolo.ca.
#
# The site is plain HTML with nothing to compile. This only copies the
# public files into _site/ so that repo-only files (.github/ with the
# Supabase keepalive, this folder, CNAME) are never published.
#
# Cloudflare Pages settings: build command "sh .cloudflare/build.sh",
# output directory "_site". See .cloudflare/README.md.
set -eu

rm -rf _site
mkdir _site

tar -cf - \
  --exclude=./.git \
  --exclude=./.github \
  --exclude=./.cloudflare \
  --exclude=./functions \
  --exclude=./.claude \
  --exclude=./_site \
  --exclude=./CNAME \
  --exclude=./.gitignore \
  --exclude='.DS_Store' \
  . | tar -xf - -C _site

# Fail the deploy rather than publish an empty or broken site.
test -f _site/index.html
for page in services store about contact; do test -f "_site/$page/index.html"; done
test -f _site/assets/site.css
test ! -e _site/.github
test ! -e _site/functions

echo "Published files:"
find _site -type f | sort
