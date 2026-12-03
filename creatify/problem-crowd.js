// PROBLEM CROWD ("But users were skipping right past it."): Agent getting overshadowed by
// Creatify's other tools. Plays when the box comes on screen (and again each time it comes
// back after leaving the screen):
//   1. Agent's icon slides in from the left and its name from the right, speeding up, and they
//      smack together, closing the gap between them completely: the pair squashes (skinnier and
//      taller) on impact, holds there pressing in for a beat, then springs back apart
//   2. the Tools page's main tools (Creatify's own icons) pop up around it like bouncy stickers,
//      in three waves, smallest first and biggest last, some landing partly on top of Agent
//   3. Agent shrinks back after the first wave, and again after the second, as if cowering
// The resting look (the end of all this) and the spots: style.css "Problem crowd".
(() => {
  const box = document.getElementById('pbCrowd');
  if (!box) return;

  // FIT: the picture is laid out for an 1100-wide box; narrower boxes shrink it (its icons span
  // ~620px, so it only starts shrinking below that)
  const fit = () => box.style.setProperty('--k', Math.min(1, box.clientWidth / 620).toFixed(4));
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box);

  if (!window.gsap || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const agent = box.querySelector('.pb-crowd-agent');
  const icon = box.querySelector('.pb-crowd-icon');
  const word = box.querySelector('.pb-crowd-word');
  const pair = box.querySelector('.pb-crowd-pair');   // what squashes (Agent's size lives on .pb-crowd-agent)
  const bubs = [...box.querySelectorAll('.pb-bub')];
  // the waves: the bubbles pop in roughly smallest to biggest (sorted by size --s, then split
  // into three waves of 5 / 5 / 4), so the crowd grows more imposing as it goes. The small ones
  // happen to be the ones that overlap Agent, so they land early.
  const bySize = [...bubs].sort((a, b) => parseFloat(a.style.getPropertyValue('--s')) - parseFloat(b.style.getPropertyValue('--s')));
  const WAVE_SIZES = [5, 5, 4];
  let at0 = 0;
  const WAVES = WAVE_SIZES.map((n) => bySize.slice(at0, (at0 += n)));
  const SIZES = [1, 0.82, 0.645];   // Agent's size: start, after wave 1, after wave 2 (= Figma's end)

  // TIMING (seconds)
  const SLIDE = { from: 240, duration: 0.6, ease: 'power3.in' };              // icon + name rushing together (no overshoot)
  // TOUCH: how far each moves in past its resting spot on impact. They start ~17.4px apart to
  // the eye (the blank space round the icon's drawing, 10.2px, + the 6.2px gap + the "A"'s 1px
  // edge); 8.7 each closes it fully, 6.2 each leaves a little ~5px gap (~3.5px once squashed)
  const TOUCH = 6.2;
  const SQUASH = {
    hit: { x: 0.72, y: 1.26, duration: 0.06 },     // the smack
    hold: { x: 0.68, y: 1.3, duration: 0.38 },     // lingers, still pressing in a little more
    back: { duration: 0.85, ease: 'elastic.out(1, 0.35)' },   // springs back (and apart)
  };
  const POP = { duration: 0.6, ease: 'back.out(2.4)', stagger: 0.09 };          // each bubble popping up
  const SHRINK = { duration: 0.5, ease: 'back.out(2.2)' };                     // Agent cowering
  const AT = { wave1: 1.5, shrink1: 2.05, wave2: 2.4, shrink2: 3.1, wave3: 3.45 };

  function reset() {
    gsap.set(agent, { '--as': SIZES[0] });
    gsap.set(pair, { scaleX: 1, scaleY: 1 });
    gsap.set(icon, { x: -SLIDE.from, opacity: 0 });
    gsap.set(word, { x: SLIDE.from, opacity: 0 });
    gsap.set(bubs, { scale: 0, opacity: 0 });
    gsap.set(bubs.map((b) => b.querySelector('img')), { '--spin': '-50deg' });
  }

  function pop(tl, els, at) {
    tl.to(els, { scale: 1, duration: POP.duration, ease: POP.ease, stagger: POP.stagger }, at);
    // fade to each bubble's own opacity (one is a little see-through)
    els.forEach((b, i) => tl.to(b, { opacity: parseFloat(getComputedStyle(b).getPropertyValue('--o')) || 1, duration: 0.15 }, at + i * POP.stagger));
    tl.to(els.map((b) => b.querySelector('img')), { '--spin': '0deg', duration: POP.duration + 0.2, ease: 'back.out(3)', stagger: POP.stagger }, at);
  }

  let tl = null;
  function play() {
    if (tl) tl.kill();
    reset();
    tl = gsap.timeline();
    const hit = SLIDE.duration, held = hit + SQUASH.hit.duration, release = held + SQUASH.hold.duration;
    tl.to(icon, { x: TOUCH, duration: SLIDE.duration, ease: SLIDE.ease }, 0)
      .to(word, { x: -TOUCH, duration: SLIDE.duration, ease: SLIDE.ease }, 0)
      .to([icon, word], { opacity: 1, duration: 0.2 }, 0)
      .to(pair, { scaleX: SQUASH.hit.x, scaleY: SQUASH.hit.y, duration: SQUASH.hit.duration, ease: 'power2.out' }, hit)
      .to(pair, { scaleX: SQUASH.hold.x, scaleY: SQUASH.hold.y, duration: SQUASH.hold.duration, ease: 'sine.inOut' }, held)
      .to(pair, { scaleX: 1, scaleY: 1, duration: SQUASH.back.duration, ease: SQUASH.back.ease }, release)
      .to([icon, word], { x: 0, duration: SQUASH.back.duration, ease: 'elastic.out(1, 0.5)' }, release);
    pop(tl, WAVES[0], AT.wave1);
    tl.to(agent, { '--as': SIZES[1], duration: SHRINK.duration, ease: SHRINK.ease }, AT.shrink1);
    pop(tl, WAVES[1], AT.wave2);
    tl.to(agent, { '--as': SIZES[2], duration: SHRINK.duration, ease: SHRINK.ease }, AT.shrink2);
    pop(tl, WAVES[2], AT.wave3);
  }

  // hidden + ready before it's seen; plays once it's well on screen, re-arms once fully off screen
  reset();
  let armed = true;
  new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.intersectionRatio >= 0.6 && armed) { armed = false; play(); }
    else if (!en.isIntersecting && !armed) { armed = true; if (tl) tl.kill(); reset(); }
  }), { threshold: [0, 0.6] }).observe(box);
})();
