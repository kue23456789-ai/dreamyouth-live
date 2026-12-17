/* ==========================================================
   dreamyouth.pages.dev — 짧은 주소
   GitHub Pages(kue23456789-ai.github.io/dreamyouth-live)의 내용을
   그대로 가져와 보여줍니다. 사이트를 고치면 여기도 자동으로 바뀌어요.

   짧은 주소
     /school 등 스쿨처치 주소 → https://schoolchurch.pages.dev 로 이동
   ========================================================== */

const ORIGIN = "https://kue23456789-ai.github.io";
const BASE = "/dreamyouth-live";

// 스쿨처치는 따로 떨어진 주소(schoolchurch.pages.dev)로 옮겼어요. 예전 주소로 오면 그쪽으로 보내요.
const SCHOOL = "https://schoolchurch.pages.dev";
const MOVED = {
  "/school": "/",
  "/schoolchurch": "/",
  "/school-church": "/",
  "/school-church.html": "/",
  "/school-church-admin.html": "/admin",
};
const ALIASES = {};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const clean = url.pathname.replace(/\/+$/, "") || "/";
    if (MOVED[clean]) return Response.redirect(SCHOOL + MOVED[clean] + url.search, 301);
    const path = ALIASES[clean] || url.pathname;
    const upstream = new URL(BASE + path + url.search, ORIGIN);

    const res = await fetch(upstream.toString(), {
      method: request.method,
      headers: { "User-Agent": request.headers.get("User-Agent") || "dreamyouth-pages" },
      redirect: "manual",
      cf: { cacheTtl: 60, cacheEverything: true },
    });

    const headers = new Headers(res.headers);
    // GitHub Pages가 보내는 이동 주소를 이 도메인으로 바꿈
    const loc = headers.get("Location");
    if (loc) {
      const l = new URL(loc, upstream);
      if (l.origin === ORIGIN && l.pathname.startsWith(BASE)) {
        headers.set("Location", url.origin + (l.pathname.slice(BASE.length) || "/") + l.search);
      }
    }
    headers.delete("x-github-request-id");
    headers.set("Cache-Control", res.ok && /\.(woff2|jpg|jpeg|png|webp|svg|pdf)$/i.test(path) ? "public, max-age=86400" : "public, max-age=60");

    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  },
};
