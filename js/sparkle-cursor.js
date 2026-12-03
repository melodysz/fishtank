// SPARKLE CURSOR — shared by every page. (Was: the resting cursor dot as a four-point sparkle,
// html.cursor-sparkle. Now a plain circle, see the style below.) It still turns into the link / tab bubbles, the big circle and the
// eye as usual; only the plain dot changes shape. 16px (an 8px sparkle is too small to
// read). It spins as you move, faster the faster you go. (Hidden for now:
// only the hover shapes show, see the rule below.)
(() => {
  const root = document.documentElement;
  const SPARKLE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 0C12.6 6.4 17.6 11.4 24 12C17.6 12.6 12.6 17.6 12 24C11.4 17.6 6.4 12.6 0 12C6.4 11.4 11.4 6.4 12 0Z'/%3E%3C/svg%3E\")";
  const style = document.createElement('style');
  style.textContent = `
    /* (2026-12-02: the resting shape is a plain circle again, not the sparkle: un-hovering a
       nav item flashed the sparkle while the bubble shrank away. The sparkle rules, for if it
       comes back: the dot 16px with padding 8px + background-clip content-box, and a ::before
       masked with SPARKLE above, rotate: var(--spin).) */
    /* FOR NOW (2026-11-18): no resting cursor at all. The companion only shows when it's doing
       a job: turning into a link / button / tab bubble (.is-blob), the eye (.is-zoom) or a label
       (.has-label). The plain sparkle, and the plain "grows bigger" over cards and screenshots
       (.is-big without the eye), stay hidden. To bring the sparkle back: delete this rule. */
    html.cursor-sparkle .cursor-dot:not(.is-blob):not(.is-zoom):not(.has-label) { opacity: 0 !important; }`;
  document.head.appendChild(style);
  root.classList.add('cursor-sparkle');


  // the spin: every px the pointer travels turns the sparkle SPIN_PER_PX degrees, clockwise
  // moving right, anticlockwise moving left (like rolling), so the faster you move the
  // faster it spins. The shown angle eases after the target, so it glides and settles.
  const SPIN_PER_PX = 0.6, SPIN_EASE = 0.2;
  let spinTarget = 0, spinShown = 0, spinLast = null, spinRaf = 0;
  const spinStep = () => {
    spinShown += (spinTarget - spinShown) * SPIN_EASE;
    if (Math.abs(spinTarget - spinShown) < 0.05) spinShown = spinTarget;
    document.getElementById('cursor')?.style.setProperty('--spin', spinShown.toFixed(2) + 'deg');
    spinRaf = spinShown === spinTarget ? 0 : requestAnimationFrame(spinStep);
  };
  document.addEventListener('pointermove', (e) => {
    if (spinLast) {
      const dx = e.clientX - spinLast[0], dy = e.clientY - spinLast[1];
      spinTarget += Math.hypot(dx, dy) * SPIN_PER_PX * (dx < 0 ? -1 : 1);
      if (!spinRaf) spinRaf = requestAnimationFrame(spinStep);
    }
    spinLast = [e.clientX, e.clientY];
  }, { passive: true });
})();
