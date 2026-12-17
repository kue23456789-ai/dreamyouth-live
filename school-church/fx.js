/* ==========================================================
   fx.js — 홈과 스쿨처치가 함께 쓰는 작은 움직임 (fx.css와 짝)
   ========================================================== */
(() => {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  root.classList.add("fx");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 1) 맨 위 스크롤 진행 바
  const bar = document.createElement("div");
  bar.className = "fx-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);

  // 2) 첫 화면 글자가 스크롤에 따라 천천히 올라가며 흐려져요
  const para = [...document.querySelectorAll("[data-parallax]")];

  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    for (const el of para) {
      const y = Math.min(scrollY, innerHeight);
      el.style.transform = `translate3d(0, ${(y * 0.28).toFixed(1)}px, 0)`;
      el.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.75)));
    }
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  // 3) 바·알약 띠가 화면에 들어오면 움직여요
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("fx-on"); io.unobserve(e.target); }
  }, { threshold: 0.3 });
  document.querySelectorAll(".rule, .dk-rule, .strip").forEach((el) => {
    if (el.classList.contains("strip")) [...el.children].forEach((c, i) => c.style.setProperty("--i", String(i)));
    io.observe(el);
  });

  if (!fine) return; // 아래는 마우스가 있는 컴퓨터에서만

  // 4) 카드 위 은은한 빛
  document.querySelectorAll(".card, .goal, .prog, .sermon, .panel, .vpanel, .sc-card, .sc-cal-card, .sc-apply-card").forEach((el) => {
    el.classList.add("fx-spot");
    const g = document.createElement("span");
    g.className = "fx-glow";
    g.setAttribute("aria-hidden", "true");
    el.append(g);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // 5) 버튼이 마우스를 살짝 따라와요
  document.querySelectorAll(".btn, .sc-btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.3;
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
})();
