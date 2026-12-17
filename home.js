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
    if (w.title) $("worshipNow").textContent = `NOW / ${w.title}`;
    $("worshipMeta").textContent = [w.verse, w.preacher].filter(Boolean).join(" · ");
    if (w.message) $("worshipMessage").textContent = w.message;

    // 핵심 방향
    const values = (about.values || []).filter((v) => v && (v.title || v.desc));
    if (values.length) {
      $("valueGrid").replaceChildren(...values.map((v, i) => {
        const card = el("article", "card");
        card.dataset.rise = String(i % 4);
        card.append(el("span", "label", String(i + 1).padStart(2, "0")));
        card.append(el("strong", "", [v.title, v.titleEn].filter(Boolean).join(" · ")));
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
        if (l.phone) a.href = `tel:${l.phone.replace(/[^0-9]/g, "")}`;
        else if (l.instagram && safeUrl(l.instagram)) { a.href = l.instagram; a.target = "_blank"; a.rel = "noopener"; }
        a.append(el("strong", "", [l.name, l.phone].filter(Boolean).join(" · ")));
        if (l.role) a.append(el("span", "label", l.role));
        li.append(a);
        return li;
      }));
    }
  }

  load().finally(() => window.DYMotion?.refresh());
})();
