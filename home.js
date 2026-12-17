/* ==========================================================
   DREAMYOUTH HOME — home.js
   data.json(관리자 화면 admin.html에서 수정)의 내용으로
   사진·비전·소개·이번 주 말씀·핵심 방향·섬기는 이를 채웁니다.
   불러오지 못하면 HTML에 적힌 기본 문구가 그대로 보여요.
   ========================================================== */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const safeUrl = (u) => (/^(https?:|tel:|mailto:)/i.test(u || "") || /^[\w./-]+$/.test(u || "") ? u : "");
  function setText(node, str) {
    if (!node || !str) return;
    node.replaceChildren();
    String(str).split("\n").forEach((line, i) => { if (i) node.append(document.createElement("br")); node.append(line); });
  }

  // 휴대폰 메뉴
  const toggle = document.querySelector(".nv-toggle");
  const links = $("nvLinks");
  toggle?.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links?.addEventListener("click", (e) => { if (e.target.closest("a")) { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });

  async function load() {
    let data;
    try {
      const res = await fetch(`data.json?v=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) return;
      data = await res.json();
    } catch (err) {
      console.warn("data.json을 불러오지 못했어요. 기본 문구로 보여요.", err);
      return;
    }
    const about = data.about || {};
    if (about.photo && safeUrl(about.photo)) document.documentElement.style.setProperty("--hero-img", `url("${about.photo}")`);
    if (about.vision) setText($("visionText"), about.vision.replace(/\n/g, " "));
    setText($("aboutLead"), about.lead);
    setText($("aboutBody"), about.body);

    // 이번 주 말씀
    const w = data.worship || {};
    if (!sermonLoaded) {
      if (w.title) $("worshipNow").textContent = w.title;
      $("worshipMeta").textContent = [w.verse, w.preacher].filter(Boolean).join(" · ");
      if (w.message) $("worshipMessage").textContent = w.message;
    }

    // 핵심 방향
    const values = (about.values || []).filter((v) => v && (v.title || v.desc));
    if (values.length) {
      $("valueGrid").replaceChildren(...values.map((v, i) => {
        const card = el("article", "card");
        card.dataset.rise = String(i % 4);
        card.append(el("span", "label", String(i + 1).padStart(2, "0")));
        card.append(el("strong", "", v.title || v.titleEn));
        const desc = [v.quote ? v.quote.replace(/^["“]|["”]$/g, "") : "", v.desc].filter(Boolean).join(" ");
        if (desc) card.append(el("span", "", desc));
        return card;
      }));
    }

    // 섬기는 이 (연락처)
    if (Array.isArray(data.leaders) && data.leaders.length) {
      $("leaderList").replaceChildren(...data.leaders.map((l) => {
        const li = el("li");
        const a = el("a");
        // 홈에는 전화번호를 싣지 않아요. 인스타그램으로 연결해요.
        const ig = l.instagram && safeUrl(l.instagram) ? l.instagram : "https://www.instagram.com/dreamyou_th";
        a.href = ig; a.target = "_blank"; a.rel = "noopener";
        a.append(el("strong", "", l.name || ""));
        a.append(el("span", "label", [l.role, "인스타그램 메시지"].filter(Boolean).join(" · ")));
        li.append(a);
        return li;
      }));
    }
  }

  // 이번 주 말씀 — 드림유스 유튜브에 올라온 최신 영상(썸네일·제목·본문)을 따라 자동으로 바뀌어요.
  let sermonLoaded = false;
  const API = "https://dreamyouth-schoolchurch.kue23456789.workers.dev/api/youtube/latest";
  async function loadSermon() {
    try {
      const res = await fetch(API, { cache: "no-store" });
      const body = await res.json();
      const v = body && body.ok && body.video;
      if (!v || !/^[\w-]{6,20}$/.test(v.id || "")) return;
      sermonLoaded = true;
      const url = `https://www.youtube.com/watch?v=${v.id}`;
      const sm = v.sermon || {};
      const img = $("sermonThumb");
      img.onerror = () => { img.onerror = null; img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; };
      img.src = `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`;
      img.alt = v.title || "";
      $("sermonLink").href = url;
      $("sermonBtn").href = url;
      $("worshipNow").textContent = sm.title || v.title || "이번 주 말씀";
      $("worshipMeta").textContent = sm.passage || "";
      $("worshipMessage").textContent = sm.text || (v.description || "").slice(0, 300);
      $("sermonVideo").textContent = sm.title ? v.title || "" : "";
      // 제목의 예배 날짜(예: 2026/12/13)를 먼저 쓰고, 없으면 올린 날짜를 써요.
      const m = (v.title || "").match(/20\d\d[./-](\d{1,2})[./-](\d{1,2})/);
      const d = v.published ? new Date(v.published) : null;
      $("sermonDate").textContent = m ? `${+m[1]}월 ${+m[2]}일 주일 말씀` : d && !isNaN(d) ? `${d.getMonth() + 1}월 ${d.getDate()}일 말씀` : "이번 주 말씀";
    } catch (err) {
      console.warn("유튜브 최신 영상을 불러오지 못했어요. 기본 말씀으로 보여요.", err);
    }
  }

  // 여름수련회 — 스크롤에 따라 사진이 아래에서 위로 흘러가요 (애플 스타일)
  function drift() {
    const box = document.querySelector(".drift");
    if (!box) return;
    const items = [...box.querySelectorAll(".drift-ph")].map((n) => ({ n, start: +n.dataset.start || 0, speed: +n.dataset.speed || 1 }));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ticking = false;
    function frame() {
      ticking = false;
      const r = box.getBoundingClientRect();
      const H = window.innerHeight;
      const total = Math.max(1, r.height - H);
      const p = still ? 0.55 : Math.min(1, Math.max(0, -r.top / total));
      if (!still && (r.bottom < -50 || r.top > H + 50)) return;
      for (const it of items) {
        const h = it.n.offsetHeight || 200;
        const t = p * it.speed * 2.3 - it.start;
        const y = H + 20 - t * (H + h + 40);
        it.n.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }
    }
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    items.forEach((it) => it.n.addEventListener("load", req));
    frame();
  }

  // 첫 화면 영상 — 움직임 줄이기 설정이면 멈춰요
  const hv = document.querySelector(".hero-video");
  if (hv && matchMedia("(prefers-reduced-motion: reduce)").matches) { hv.pause(); hv.removeAttribute("autoplay"); }

  drift();
  Promise.allSettled([load(), loadSermon()]).finally(() => window.DYMotion?.refresh());
})();
