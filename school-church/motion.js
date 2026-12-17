/* ==========================================================
   DREAMYOUTH motion — Framer 시안의 모션을 그대로 옮긴 작은 스크립트
   [data-words]  : 단어가 하나씩 흐릿하게 떠오름 (data-words="load"는 페이지 열릴 때)
   [data-rise]   : 블록이 아래에서 떠오름 (data-rise="2" → 순서만큼 지연)
   문구가 나중에 바뀌면 DYMotion.refresh()를 다시 부르면 돼요.
   움직임 줄이기 설정을 켠 사람에게는 모션 없이 바로 보여요.
   ========================================================== */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (!reduce) root.classList.add("dy-motion");

  // 글자 노드를 단어 단위 <span>으로 나눔 (<br>, <b> 등 태그는 그대로)
  function split(el) {
    if (el.querySelector(":scope .dy-w")) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    let i = 0;
    for (const t of texts) {
      if (!t.textContent.trim()) continue;
      const frag = document.createDocumentFragment();
      for (const part of t.textContent.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) { frag.append(part); continue; }
        const s = document.createElement("span");
        s.className = "dy-w";
        s.style.setProperty("--i", String(i++));
        s.textContent = part;
        frag.append(s);
      }
      t.replaceWith(frag);
    }
  }

  // 처음 모습이 한 번 그려진 뒤에 움직이도록 두 프레임 뒤에 실행
  const later = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

  let io = null;
  function observe(el) {
    if (!io) {
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
    }
    io.observe(el);
  }

  function refresh(scope = document) {
    if (reduce) return;
    scope.querySelectorAll("[data-words]").forEach((el) => {
      split(el);
      if (el.dataset.words === "load") later(() => el.classList.add("is-in"));
      else if (!el.classList.contains("is-in")) observe(el);
    });
    scope.querySelectorAll("[data-rise]").forEach((el) => {
      if (/^\d+$/.test(el.dataset.rise)) el.style.setProperty("--d", `${Number(el.dataset.rise) * 0.12}s`);
      if (el.dataset.rise === "load") later(() => el.classList.add("is-in"));
      else if (!el.classList.contains("is-in")) observe(el);
    });
  }

  window.DYMotion = { refresh, split };
  // data-motion-defer가 있으면 페이지 스크립트가 문구를 채운 뒤 직접 refresh()를 불러요
  if (root.hasAttribute("data-motion-defer")) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => refresh());
  else refresh();
})();
