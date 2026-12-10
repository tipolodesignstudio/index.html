// Password lock for the whole site (Cloudflare Pages Function).
//
// While the SITE_PASSWORD environment variable is set in Cloudflare
// (Pages project -> Settings -> Variables and Secrets, type "Secret"),
// every page asks for a password. Any user name works; only the password
// is checked. To open the site to the public, delete the variable and
// redeploy. GitHub Pages ignores this folder.

const REALM = "Tipolo Design Studio";

function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    diff |= (x[i % (x.length || 1)] || 0) ^ (y[i % (y.length || 1)] || 0);
  }
  return diff === 0;
}

function passwordFrom(request) {
  const header = request.headers.get("Authorization") || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) return null;
  try {
    const decoded = atob(encoded);
    const colon = decoded.indexOf(":");
    return colon === -1 ? null : decoded.slice(colon + 1);
  } catch {
    return null;
  }
}

export async function onRequest(context) {
  const expected = context.env.SITE_PASSWORD;
  if (!expected) return context.next();

  const given = passwordFrom(context.request);
  if (given !== null && timingSafeEqual(given, expected)) {
    const response = await context.next();
    const locked = new Response(response.body, response);
    // Keep search engines out and stop shared caches holding private pages.
    locked.headers.set("X-Robots-Tag", "noindex, nofollow");
    locked.headers.set("Cache-Control", "private, no-store");
    return locked;
  }

  return new Response("This site is not open yet.", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}
