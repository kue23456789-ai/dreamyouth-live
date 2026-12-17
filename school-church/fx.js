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

  // 3-1) 왼쪽 세로줄: 첫 바에서 마지막 바까지 이어지고, 스크롤하면 채워져요
  const rules = [...document.querySelectorAll(".rule, .dk-rule")];
  if (rules.length >= 2) {
    const spine = document.createElement("div");
    spine.className = "fx-spine";
    spine.setAttribute("aria-hidden", "true");
    spine.innerHTML = '<div class="fx-spine-fill"></div><div class="fx-spine-head"></div>';
    document.body.append(spine);
    const fillEl = spine.firstChild, head = spine.lastChild;
    const nodes = rules.map(() => { const n = document.createElement("div"); n.className = "fx-node"; n.setAttribute("aria-hidden", "true"); document.body.append(n); return n; });
    let top = 0, height = 1, ys = [];
    const layout = () => {
      const pos = rules.map((r) => { const b = r.getBoundingClientRect(); return { x: b.left + scrollX, y: b.top + scrollY + 1 }; });
      const x0 = Math.min(...pos.map((p) => p.x));
      const x = Math.max(6, x0 - Math.min(30, x0 * 0.55));
      top = pos[0].y;
      const footer = document.querySelector(".press, .connect, .ft, footer");
      const end = footer ? footer.getBoundingClientRect().top + scrollY - 40 : pos[pos.length - 1].y;
      height = Math.max(1, Math.max(end, pos[pos.length - 1].y) - top);
      Object.assign(spine.style, { left: `${x - 1}px`, top: `${top}px`, height: `${height}px` });
      ys = pos.map((p) => p.y - top);
      nodes.forEach((n, i) => Object.assign(n.style, { left: `${x}px`, top: `${pos[i].y}px`, width: `${Math.max(0, pos[i].x - x)}px` }));
      draw();
    };
    const draw = () => {
      const p = Math.min(height, Math.max(0, scrollY + innerHeight * 0.55 - top));
      fillEl.style.transform = `scaleY(${(p / height).toFixed(4)})`;
      head.style.top = `${p}px`;
      head.style.opacity = p > 0 && p < height ? "1" : "0";
      nodes.forEach((n, i) => n.classList.toggle("lit", p >= ys[i]));
    };
    addEventListener("scroll", () => requestAnimationFrame(draw), { passive: true });
    addEventListener("resize", layout);
    addEventListener("load", layout);
    if ("ResizeObserver" in window) new ResizeObserver(() => requestAnimationFrame(layout)).observe(document.body);
    layout();
  }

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
