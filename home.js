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

    // 핵심 방향 (탭 설명)
    const values = (about.values || []).filter((v) => v && (v.title || v.desc));
    if (values.length) VALUES.splice(0, VALUES.length, ...values);
    renderValue(current, false);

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

  // 핵심 방향 — 예배·제자훈련·공동체·삶의 예배를 누르면 설명이 바뀌어요
  const VALUES = [
    { title: "예배", titleEn: "Worship", quote: "내 삶의 첫 자리를 하나님께 드리는 것", desc: "단순히 보는 예배가 아니라 하나님께 반응하는 살아있는 예배를 지향합니다." },
    { title: "제자훈련", titleEn: "Discipleship", quote: "아는 신앙 → 살아내는 신앙", desc: "말씀을 배우는 데서 끝나지 않고 삶에서 살아내는 제자로 세웁니다." },
    { title: "공동체", titleEn: "Community", quote: "서로의 이름을 알고, 서로의 삶을 나누는 공동체", desc: "소그룹과 관계를 통해 혼자가 아닌 함께 믿음으로 성장하는 공동체를 만듭니다." },
    { title: "삶의 예배", titleEn: "Lifestyle Worship", quote: "주일 크리스천이 아닌, 매일 크리스천", desc: "교회 안에서만이 아니라 학교, 가정, 일상 속에서 예배자로 살아가는 삶을 목표로 합니다." },
  ];
  let current = 0;
  let auto = null;
  const tabs = [...document.querySelectorAll("#valueTabs [data-v]")];
  const panel = $("valuePanel");
  function renderValue(i, animate = true) {
    const v = VALUES[i];
    if (!v || !panel) return;
    current = i;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.textContent = VALUES[k]?.title || t.textContent; });
    const fill = () => {
      $("vNum").textContent = String(i + 1).padStart(2, "0");
      $("vEn").textContent = (v.titleEn || "").toUpperCase();
      $("vTitle").textContent = v.title || "";
      $("vQuote").textContent = (v.quote || "").replace(/^["“]|["”]$/g, "");
      $("vDesc").textContent = v.desc || "";
    };
    if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { fill(); return; }
    panel.classList.add("swap");
    setTimeout(() => { fill(); panel.classList.remove("swap"); }, 220);
  }
  function startAuto() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    panel?.classList.add("auto");
    auto = setInterval(() => renderValue((current + 1) % VALUES.length), 6000);
  }
  tabs.forEach((t) => t.addEventListener("click", () => {
    clearInterval(auto); panel.classList.remove("auto");
    renderValue(Number(t.dataset.v));
  }));
  if (panel && "IntersectionObserver" in window) {
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { once.disconnect(); startAuto(); } }, { threshold: 0.4 });
    once.observe(panel);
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
