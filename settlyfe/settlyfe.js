// Settlyfe: fixed-size Figma stages (the annotated original screens, 1220×700; the overview
// art, 700 wide) scaled down to fit their box, so everything stays where it sits in Figma.
// data-stage-ref="parent" measures the parent's inner width instead of the box's own.
(() => {
  const stages = [...document.querySelectorAll('[data-stage-w]')];
  if (!stages.length) return;
  const inner = (el) => {
    const cs = getComputedStyle(el);
    return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  };
  const fit = () => stages.forEach((box) => {
    const w = +box.dataset.stageW;
    const ref = box.dataset.stageRef === 'parent' ? box.parentElement : box;
    box.style.setProperty('--s', Math.min(1, inner(ref) / w));
  });
  fit();
  new ResizeObserver(fit).observe(document.documentElement);
})();

// ---------- HERO: fit the 1470 × 658 Figma stage into the hero, sat on its bottom edge ----------
(() => {
  const hero = document.querySelector('.st-hero');
  const stage = hero?.querySelector('.st-hero-stage');
  if (!stage) return;
  const fit = () => stage.style.setProperty('--hs', Math.min(hero.clientWidth / 1470, hero.clientHeight / 658));
  fit();
  new ResizeObserver(fit).observe(hero);
})();

// ---------- HERO INTRO (Melody, 2026-12-08) ----------
// 1. the inner circle unfolds like a fan, sweeping clockwise from the left (a bezier ease);
// 2. a quarter of the way in, the big circle starts unfolding the same way;
// 3. then the rest (Setty, the needle, the constellation, the line) fade + bounce in, snappily.
// Starts once the page's entry splash has lifted away (page-wipe.js removes it), like Creatify's hero.
(() => {
  const stage = document.querySelector('.st-hero-stage');
  if (!stage || !window.gsap) return;
  const inner = stage.querySelector('.st-hc--inner');
  const big = stage.querySelector('.st-hc--big');
  const pops = ['.st-hero-setty', '.st-hero-needle', '.st-hero-stars', '.st-hero-line'].map((s) => stage.querySelector(s));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    [inner, big].forEach((c) => c.classList.add('is-open'));
    gsap.set(pops, { opacity: 1 });
    return;
  }

  // a CSS-style cubic-bezier(x1, y1, x2, y2) as a GSAP ease
  const bezier = (x1, y1, x2, y2) => {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t;
    const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      let t = x;
      for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
      return Y(Math.min(1, Math.max(0, t)));
    };
  };
  const FAN_EASE = bezier(0.7, 0, 0.2, 1);   // slow to start, sweeps, settles gently
  const FAN_S = 1.1;                          // each circle's unfold, seconds

  let started = false;
  function startIntro() {
    if (started) return;
    started = true;
    const tl = gsap.timeline();
    const unfold = (el) => gsap.to(el, { '--fan': 200, duration: FAN_S, ease: FAN_EASE, onComplete: () => el.classList.add('is-open') });
    tl.add(unfold(inner), 0);
    tl.add(unfold(big), FAN_S * 0.25);                 // big circle kicks off a quarter of the way into the inner one (was halfway)
    tl.fromTo(pops, { opacity: 0, scale: 0.6, y: 14 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.6)', stagger: 0.08 },
      FAN_S * 1.1);                                     // (as the big circle is finishing)
  }

  const splash = document.getElementById('page-entry-overlay');
  if (!splash) startIntro();
  else {
    new MutationObserver((_, obs) => { if (!document.body.contains(splash)) { obs.disconnect(); startIntro(); } })
      .observe(document.body, { childList: true });
    // (backup, as on Creatify: if the splash never reports in, start anyway)
    window.addEventListener('load', () => setTimeout(() => {
      if (!document.documentElement.classList.contains('embed-waiting')) startIntro();
    }, 2500));
  }
})();
