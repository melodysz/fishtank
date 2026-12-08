// Settlyfe case study: a copy of creatify/main.js (cursor, nav, tab bar, title fit),
// with the section landing spots pointed at this page.
document.addEventListener('DOMContentLoaded', () => {
  
  
  
// ===============================
// PILL NAV — EXPAND / COLLAPSE + SPIN
// ===============================

const navWrap = document.getElementById('navWrap');
const navPill = document.getElementById('navPill');
const navAsterisk = document.getElementById('navAsterisk');
const navAsteriskImg = navAsterisk.querySelector('img');

gsap.set(navAsteriskImg, { rotation: 0 });

// NAV INTRO ANIMATION
gsap.set(navPill, { opacity: 0 });
gsap.set(navAsteriskImg, { rotation: -720 });

window.addEventListener('load', () => {
  gsap.timeline({ delay: 0.8 })
    .to(navPill, {
      opacity: 1,
      duration: 0.4,
      ease: "power2.out",
      clearProps: "opacity"
    })
    .to(navAsteriskImg, {
      rotation: 0,
      duration: 2.5,
      ease: "power2.out"
    }, "<0.1");
});
  
let leaveTimer = null;

let navIsAnimating = false;

function onNavEnter() {
  clearTimeout(leaveTimer);
  if (navPill.classList.contains('expanded')) return;
  navPill.classList.add('expanded');
  navIsAnimating = true;
  setTimeout(() => {
    navIsAnimating = false;
    positionBubble();
  }, 560);

  gsap.killTweensOf(navAsteriskImg);
  gsap.to(navAsteriskImg, {
    rotation: -378,
    duration: 1.2,
    ease: "back.out(1.4)"
  });
}
 

// AFTER
navAsterisk.addEventListener('mouseenter', onNavEnter);
navWrap.addEventListener('mouseleave', onNavLeave);
  
navAsterisk.addEventListener('mouseenter', () => {
  if (!navPill.classList.contains('expanded')) return;
  gsap.killTweensOf(navAsteriskImg); // kill any previous before starting fresh
  gsap.to(navAsteriskImg, {
    rotation: '-=720',
    duration: 1.8,      // faster
    ease: "power2.out"
  });
});

navAsterisk.addEventListener('mouseleave', () => {
  // do nothing — let the spin complete naturally
});
  
// ===============================
// LENIS SMOOTH SCROLL (GLOBAL)
// ===============================

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const lenis = new Lenis({
  lerp: 0.24,   // (was 0.15: less glide, settles faster)
  smoothWheel: true,
  wheelMultiplier: 0.7,
  touchMultiplier: 1.5,
  infinite: false,
  syncTouch: true
});
window.cfLenis = lenis;   // (research.js scrolls the page with it)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

lenis.on('scroll', (e) => {
  ScrollTrigger.update();
});
  
  
  // ===================================
// SCROLL PROGRESS BAR  ← put it here, right after lenis is set up
// ===================================

const scrollProgress = document.getElementById('scroll-progress');

lenis.on('scroll', () => {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = (scrollTop / docHeight) * 100;
  scrollProgress.style.width = pct + '%';

  // shrink height when near bottom
  const nearBottom = pct > 99;
  scrollProgress.style.height = nearBottom ? '0px' : '3px';
});
  

ScrollTrigger.defaults({ markers: false });

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    ScrollTrigger.refresh();
  }, 250);
});

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// ===============================
// HERO ANIMATIONS
// ===============================

function initHeroAnimations() {
  // (entry splash is handled by ../js/page-wipe.js; the hero's own intro
  // plays from agent-hero.js)
}

window.addEventListener('load', () => {
  window.scrollTo(0, 0);
  lenis.scrollTo(0, { immediate: true });
  ScrollTrigger.refresh();
  initHeroAnimations();
});

// ===============================
// CUSTOM CURSOR
// ===============================

const cursorMain = document.getElementById('cursor');

let mouseX = 0, mouseY = 0;

// At rest the dot sits just past the tail end of the arrow pointer (below and to the
// right of its tip), so it trails the cursor instead of covering the tip.
const CURSOR_TAIL_X = 14, CURSOR_TAIL_Y = 22;   // px from the pointer's tip
let curX = 0, curY = 0;
let isBlobMode = false;
let cursorBig = false;   // (grown over big clickable things: updateCursorSize)

const LERP_NORMAL = 0.12;
const LERP_BLOB = 0.10; // slightly slower when blob for smoothness
const LERP_PILL = 0.25; // top tabs: settles onto the tab quickly so it lines up with it exactly

// Cursor dot follows the mouse with a little lag. The further behind it is
// (i.e. the faster the mouse moves), the bigger it swells — up to ~1.7x —
// then it eases back to normal size as it catches up. Stays normal size while
// it's a hover blob over links. Moves with transform (cheap) instead of left/top.
let cursorScale = 1;
// While hovering a link, the cursor bubble locks onto it: centred on the link's
// text and sized to that text plus even padding (it also follows the text if it
// changes width, e.g. "work" → "work!"). Otherwise it follows the mouse.
let blobTarget = null;
const BLOB_PAD_X = 14;   // px of bubble either side of the text
const BLOB_PAD_Y = 5;    // px of bubble above and below the text
let blobTargetX = 0, blobTargetY = 0, blobW = 0, blobH = 0;
function blobTextBox(el) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const b = r.getBoundingClientRect();
  return b.width ? b : el.getBoundingClientRect();
}
let blobR = '';
function followBlobTarget() {
  // bottom-nav pills and the top section tabs: the bubble takes the pill's own box +
  // corner rounding (following it as it springs wider), like the homepage work-nav pills
  if (blobTarget.closest('.sidebar-nav, .tb-tabs, .tb-right, .tb-home')) {
    const p = blobTarget.getBoundingClientRect();
    blobTargetX = p.left + p.width / 2;
    blobTargetY = p.top + p.height / 2;
    const pw = +p.width.toFixed(2), ph = +p.height.toFixed(2);   // (exact, not rounded: fills the pill edge to edge)
    if (pw !== blobW) { blobW = pw; cursorMain.style.setProperty('--blob-w', pw + 'px'); }
    if (ph !== blobH) { blobH = ph; cursorMain.style.setProperty('--blob-h', ph + 'px'); }
    const r = getComputedStyle(blobTarget).borderRadius;
    if (r !== blobR) { blobR = r; cursorMain.style.setProperty('--blob-r', r); }
    return;
  }
  const b = blobTextBox(blobTarget);
  blobTargetX = b.left + b.width / 2;
  blobTargetY = b.top + b.height / 2;
  const w = Math.round(b.width + BLOB_PAD_X * 2);
  if (w !== blobW) { blobW = w; cursorMain.style.setProperty('--blob-w', w + 'px'); }
  const h = Math.round(b.height + BLOB_PAD_Y * 2);
  if (h !== blobH) { blobH = h; cursorMain.style.setProperty('--blob-h', h + 'px'); }
}

function animateCursor() {
  if (blobTarget) followBlobTarget();
  const tx = blobTarget ? blobTargetX : mouseX + CURSOR_TAIL_X, ty = blobTarget ? blobTargetY : mouseY + CURSOR_TAIL_Y;
  const dx = tx - curX, dy = ty - curY;
  const lag = Math.hypot(dx, dy);
  const targetScale = isBlobMode || cursorBig ? 1 : 1 + Math.min(lag / 160, 1) * 0.7;
  const scaleChanging = Math.abs(targetScale - cursorScale) > 0.002;
  if (lag > 0.05 || scaleChanging) {
    const onTab = isBlobMode && blobTarget?.closest('.tb-tabs, .tb-right, .tb-home');
    const lerp = onTab ? LERP_PILL : isBlobMode ? LERP_BLOB : LERP_NORMAL;
    curX += dx * lerp;
    curY += dy * lerp;
    cursorScale += (targetScale - cursorScale) * (onTab ? 0.4 : 0.18);   // (back to true size fast, so it doesn't overhang the tab)
    cursorMain.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%) scale(${cursorScale})`;
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();
  
  

window.addEventListener('mouseenter', () => cursorMain.classList.add('active'));
window.addEventListener('mouseleave', () => cursorMain.classList.remove('active'));

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorMain.classList.add('active');
  updateCursorSize(e.target);
});

// Cursor rule: buttons and text links → the dot turns into a bubble the shape of
// the button (expandToBlob below). Bigger clickable things (a folded research card,
// a screenshot) → it just grows; if clicking opens the image full size, it also
// shows the eye icon.
const CURSOR_ZOOM = 'img[data-full], video[data-full], .rs-shot.is-top';
const CURSOR_BIG = CURSOR_ZOOM + ', .rs-card:not(.is-open) .rs-tab, .rs-shot';
function updateCursorSize(el) {
  const zoom = !!(el && el.closest && !document.querySelector('.lightbox.is-open') && el.closest(CURSOR_ZOOM));
  const big = zoom || !!(el && el.closest && !document.querySelector('.lightbox.is-open') && el.closest(CURSOR_BIG));
  if (big !== cursorBig) { cursorBig = big; cursorMain.classList.toggle('is-big', big); }
  if (zoom !== cursorMain.classList.contains('is-zoom')) cursorMain.classList.toggle('is-zoom', zoom);
  // the research file tabs (folded cards): a rounded square, like the files, not a circle
  const square = big && !zoom && !!el.closest('.rs-card:not(.is-open) .rs-tab');
  if (square !== cursorMain.classList.contains('is-square')) cursorMain.classList.toggle('is-square', square);
}
// a click can change what's under the mouse without it moving (a card opens, a
// screenshot comes to the front, the lightbox opens/closes): check again
document.addEventListener('click', () => setTimeout(() => updateCursorSize(document.elementFromPoint(mouseX, mouseY)), 30));
document.addEventListener('keydown', () => setTimeout(() => updateCursorSize(document.elementFromPoint(mouseX, mouseY)), 30));
// scrolling also moves things out from under a still mouse: re-check once per frame
let cursorScrollCheck = 0;
window.addEventListener('scroll', () => {
  if (cursorScrollCheck || !cursorMain.classList.contains('active')) return;
  cursorScrollCheck = requestAnimationFrame(() => {
    cursorScrollCheck = 0;
    if (Number.isFinite(mouseX) && Number.isFinite(mouseY)) updateCursorSize(document.elementFromPoint(mouseX, mouseY));
  });
}, { passive: true });

// consistent blob height across all nav items
const BLOB_HEIGHT = 40;

const navWordmark = document.querySelector('.nav-wordmark');

// Is this link sitting on a dark background? (first solid-ish background found going
// up from it). The bubble blends with "screen" on dark, "multiply" on light, so it
// keeps its colour either way.
function onDarkBackground(el) {
  const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
  for (let n = el; n; n = n.parentElement) {
    const cs = getComputedStyle(n);
    // a gradient background (like the case-study footer's): average its colours
    if (cs.backgroundImage.includes('gradient')) {
      const cols = [...cs.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map((c) => c[1].split(',').map(Number));
      if (cols.length) return cols.reduce((a, c) => a + lum(c[0], c[1], c[2]), 0) / cols.length < 110;
    }
    const m = cs.backgroundColor.match(/[\d.]+/g);
    if (m && (m[3] === undefined || +m[3] > 0.5)) {
      const [r, g, b] = m.map(Number);
      return lum(r, g, b) < 110;
    }
  }
  return false;
}

function expandToBlob(el) {
  clearTimeout(tabShrinkTimer);
  isBlobMode = true;
  gsap.set(cursorMain, { clearProps: 'width,height' });   // size comes from --blob-w/--blob-h only
  blobTarget = el;                 // lock onto this link (see followBlobTarget)
  cursorMain.classList.toggle('on-dark', onDarkBackground(el));
  cursorMain.classList.toggle('on-pill', !!el.closest('.sidebar-nav, .tb-tabs, .tb-right, .tb-home'));
  blobW = 0; blobH = 0; blobR = '';
  followBlobTarget();
  cursorMain.classList.add('is-blob');
}

// tab bar: leaving a tab doesn't shrink the bubble straight away. It waits TAB_GRACE ms,
// so crossing the gap to the next tab slides it across instead of flashing back to a dot
const TAB_GRACE = 140;
let tabShrinkTimer = 0;
function shrinkBlobSoon() {
  clearTimeout(tabShrinkTimer);
  const from = blobTarget;
  tabShrinkTimer = setTimeout(() => { if (blobTarget === from) shrinkBlob(); }, TAB_GRACE);
}

function shrinkBlob() {
  blobTarget = null;
  isBlobMode = false;
  cursorMain.classList.remove('is-blob', 'on-pill');
}
  
  document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    isBlobMode = false;
    cursorMain.classList.remove('is-blob');
    gsap.set(cursorMain, { clearProps: 'width,height' });
    // DELETE: navPill.classList.remove('expanded');
    clearTimeout(leaveTimer);
    gsap.killTweensOf(navAsteriskImg);
  }
});

  // Grow cursor on other clickable elements (non-nav)
const clickableEls = document.querySelectorAll(
  '.case-footer a, .case-footer-right a, .case-footer-links a, .cf-fin-links a, .sidebar-nav a, .nav-link'
);
  
// top section tabs (01 overview…, built by nav-tabs.js): the bubble morphs into the
// hovered tab's pill and slides to the next one as you move along
const tbTabs = document.querySelector('.tb-tabs');
if (tbTabs) {
  tbTabs.addEventListener('mouseover', (e) => {
    const tab = e.target.closest('.tb-tab');
    if (tab) { clearTimeout(tabShrinkTimer); if (blobTarget !== tab) expandToBlob(tab); }   // (back on a tab: keep the bubble)
    else if (blobTarget?.closest('.tb-tabs')) shrinkBlobSoon();   // (the gaps between tabs)
  });
  tbTabs.addEventListener('mouseleave', () => { if (blobTarget?.closest('.tb-tabs')) shrinkBlobSoon(); });
}
// works / who / play at the right end of the tab bar, and the home asterisk at the left:
// same morph, filling each one's box
document.querySelectorAll('.tb-right .tb-link, .cf-tabbar .tb-home').forEach(link => {
  link.addEventListener('mouseenter', () => expandToBlob(link));
  link.addEventListener('mouseleave', () => { if (blobTarget === link) shrinkBlobSoon(); });
});

const navWordmarkEl = document.querySelector('.nav-wordmark');
navWordmarkEl.addEventListener('mouseenter', () => expandToBlob(navWordmarkEl));
navWordmarkEl.addEventListener('mouseleave', () => shrinkBlob());
navWordmarkEl.addEventListener('click', (e) => {
  e.preventDefault();
  window.location.href = '../';
});

clickableEls.forEach(el => {
  // footer + sidebar text links: the bubble locks onto the text, like the nav
  el.addEventListener('mouseenter', () => expandToBlob(el));
  el.addEventListener('mouseleave', () => { if (blobTarget === el) shrinkBlob(); });
});
  
document.querySelectorAll('.nav-link-item').forEach(link => {
  const defaultText = link.getAttribute('data-default');
  const hoverText = link.getAttribute('data-hover');

  link.innerHTML = `<span class="nav-link-inner" style="display:inline-block;will-change:transform,opacity;">${defaultText}</span>`;
  const inner = link.querySelector('.nav-link-inner');
  inner.style.setProperty('cursor', 'pointer', 'important');

  link.addEventListener('mouseenter', () => {
    expandToBlob(link);
    gsap.to(inner, {
      y: -10, opacity: 0, duration: 0.1,
      ease: "power2.in",
      onComplete: () => {
        inner.textContent = hoverText;
        inner.style.color = '#000000';
        inner.classList.add('nav-hover-italic');
inner.style.textShadow = 'none';
        inner.style.setProperty('cursor', 'pointer', 'important');
        gsap.fromTo(inner,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" }
        );
      }
    });
  });

  link.addEventListener('mouseleave', () => {
    shrinkBlob();
    gsap.to(inner, {
      y: 10, opacity: 0, duration: 0.1,
      ease: "power2.in",
      onComplete: () => {
        inner.textContent = defaultText;
        inner.style.color = '#181812';
        inner.classList.remove('nav-hover-italic');
        inner.style.setProperty('cursor', 'pointer', 'important');
        gsap.fromTo(inner,
          { y: -10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.14, ease: "power2.out" }
        );
      }
    });
  });
});
  
// ===================================
// WORK DROPDOWN THOUGHT BUBBLE
// ===================================

const workWrap = document.getElementById('navWorkWrap');
const workBubble = document.getElementById('workBubble');
const dotSm = document.getElementById('bubbleDotsWrap').querySelector('.bubble-dot-sm');
const dotMd = document.getElementById('bubbleDotsWrap').querySelector('.bubble-dot-md');
const dotLg = document.getElementById('bubbleDotsWrap').querySelector('.bubble-dot-lg');
const bubbleMenu = workBubble.querySelector('.bubble-menu');

let bubbleLeaveTimer = null;
let bubbleOpen = false;

function onNavLeave(e) {
  if (workBubble.contains(e.relatedTarget)) return;
  leaveTimer = setTimeout(() => {
    if (bubbleOpen) return;
    navPill.classList.remove('expanded');
    navIsAnimating = true;
    setTimeout(() => { navIsAnimating = false; }, 560);
    gsap.killTweensOf(navAsteriskImg);
    gsap.to(navAsteriskImg, {
      rotation: 0,
      duration: 1.2,
      ease: "back.out(1.4)"
    });
  }, 400);
}

function positionBubble() {
  const rect = workWrap.getBoundingClientRect();
  const menuWidth = bubbleMenu.offsetWidth;
  workBubble.style.left = (rect.left + rect.width / 2 - menuWidth / 2) + 'px';
workBubble.style.top = (rect.bottom + 16) + 'px';
  // the bridge covers the gap from the bottom of "work" to the top of the menu
  const bridge = workBubble.querySelector('.bubble-bridge');
  // (the bubble itself is 0 wide — the menu sits in it absolutely — so the bridge gets the menu's width)
  if (bridge) { bridge.style.top = '-16px'; bridge.style.width = menuWidth + 'px'; bridge.style.height = (16 + bubbleMenu.offsetTop + 4) + 'px'; }
  dotsWrap.style.left = workBubble.style.left;
  dotsWrap.style.top = workBubble.style.top;
}
  
  const dotsWrap = document.getElementById('bubbleDotsWrap');

function openBubble() {
  if (bubbleOpen) return;
  bubbleOpen = true;
  positionBubble();
  workBubble.style.pointerEvents = 'auto';
  workBubble.setAttribute('aria-hidden', 'false');

  gsap.killTweensOf([dotSm, dotMd, dotLg, bubbleMenu]);
gsap.fromTo(dotSm,
  { opacity: 0, scale: 0.3 },
  { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.5)', delay: 0, zIndex: 2 }
);
gsap.fromTo(dotMd,
  { opacity: 0, scale: 0.3 },
  { opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(2.5)', delay: 0.09, zIndex: 2 }
);
gsap.fromTo(dotLg,
  { opacity: 0, scale: 0.3 },
  { opacity: 1, scale: 1, duration: 0.40, ease: 'back.out(2.5)', delay: 0.18, zIndex: 2 }
);
  gsap.fromTo(bubbleMenu,
    { opacity: 0, scale: 0.88, y: -6 },
    { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.8)', delay: 0.28 }
  );
}

function closeBubble() {
  bubbleOpen = false;
  workBubble.style.pointerEvents = 'none';
  workBubble.setAttribute('aria-hidden', 'true');

  gsap.killTweensOf([dotSm, dotMd, dotLg, bubbleMenu]);
  gsap.to(bubbleMenu, { opacity: 0, scale: 0.88, y: -6, duration: 0.20, ease: 'power2.in' });
gsap.to(dotLg, { opacity: 0, scale: 0.3, duration: 0.16, ease: 'power2.in', delay: 0.04, zIndex: 2 });
gsap.to(dotMd, { opacity: 0, scale: 0.3, duration: 0.14, ease: 'power2.in', delay: 0.08, zIndex: 2 });
gsap.to(dotSm, { opacity: 0, scale: 0.3, duration: 0.12, ease: 'power2.in', delay: 0.12, zIndex: 2 });
}

workWrap.addEventListener('mouseenter', () => {
  clearTimeout(bubbleLeaveTimer);
  if (navPill.classList.contains('expanded') && !navIsAnimating) openBubble();
});
  
  document.querySelectorAll('.bubble-item').forEach(item => {
  item.addEventListener('mouseenter', () => expandToBlob(item));
  item.addEventListener('mouseleave', () => shrinkBlob());
});

workWrap.addEventListener('mouseleave', () => {
  bubbleLeaveTimer = setTimeout(closeBubble, 120);
});

workBubble.addEventListener('mouseenter', () => {
  clearTimeout(bubbleLeaveTimer);
  clearTimeout(leaveTimer);
});
workBubble.addEventListener('mouseleave', (e) => {
  bubbleLeaveTimer = setTimeout(closeBubble, 120);
  if (!navWrap.contains(e.relatedTarget)) {
    leaveTimer = setTimeout(() => {
      navPill.classList.remove('expanded');
      navIsAnimating = true;
      setTimeout(() => { navIsAnimating = false; }, 560);
      gsap.killTweensOf(navAsteriskImg);
      gsap.to(navAsteriskImg, { rotation: 0, duration: 1.2, ease: "back.out(1.4)" });
    }, 200);
  }
});

navWrap.addEventListener('mouseleave', (e) => {
  if (!workBubble.contains(e.relatedTarget)) closeBubble();
});

// ===================================
// SIDEBAR NAV SCROLL SPY
// ===================================

const navItems = document.querySelectorAll('.nav-item');
// (Settlyfe: the sections come from the side nav's own links, so every one of them works;
// this used to be Creatify's hard-coded list, which left out problem, structure and setty)
const NAV_SECTIONS = [...document.querySelectorAll('.sidebar-nav .nav-link')].map((a) => a.getAttribute('href').slice(1));

function updateActiveNav() {
  // A section counts as "current" once its top passes 40% down the screen.
  // (Measured on screen: offsetTop was relative to .main-content, not the page,
  // so it ran a hero's height ahead and highlighted the next section early.)
  const line = window.innerHeight * 0.4;
  const mainSections = NAV_SECTIONS;
  let currentSection = '';

  // Where each section starts for highlighting. Section 03 starts at the Skills intro
  // (the full-screen "Designing (and redesigning) Skills." beat), but clicking 03 still
  // goes to #design itself, skipping the intro — it's a cosmetic lead-in.
  const highlightFrom = {};   // (Creatify's intro lead-ins; Settlyfe has none)
  mainSections.forEach(sectionId => {
    const section = document.getElementById(highlightFrom[sectionId]) || document.getElementById(sectionId);
    if (section && section.getBoundingClientRect().top <= line) {
      currentSection = sectionId;
    }
  });

  navItems.forEach(item => {
    item.classList.remove('active');
    const link = item.querySelector('.nav-link');
    if (link && link.getAttribute('href') === `#${currentSection}`) {
      item.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateActiveNav);
updateActiveNav();

document.querySelectorAll('.sidebar-nav a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const href = this.getAttribute('href');
    const targetId = href.substring(1);
    const validSections = NAV_SECTIONS;
    if (!validSections.includes(targetId)) return;
    const target = document.getElementById(targetId);
    if (!target) return;

    // Where a click lands, if not the section's top: Overview skips the highlights
    // carousel and goes to the "Designing discoverability" card; 03 and 04 go to their
    // full-screen intro blocks (lined up exactly with the top of the screen).
    const landOn = {
      overview: document.querySelector('.st-overview'),   // (Settlyfe: skip the highlights, land on the overview card)
    };
    // (Overview: its own scroll-margin-top, so in tabs mode it lands the same gap under
    // the tab bar as at its sides; 20px otherwise)
    const offsets = { overview: -(parseFloat(getComputedStyle(landOn.overview).scrollMarginTop) || 20) };
    lenis.scrollTo(landOn[targetId] || `#${targetId}`, { offset: offsets[targetId] ?? -20, immediate: true });

    navItems.forEach(item => {
      item.classList.remove('active');
      const link = item.querySelector('.nav-link');
      if (link && link.getAttribute('href') === href) item.classList.add('active');
    });
  });
});

// Show the section nav the moment you start scrolling away from the hero
// (it was: once the overview card was halfway onto the screen)
ScrollTrigger.create({
  start: 1,          // px scrolled
  end: 'max',
  onEnter: () => {
    document.querySelector('.sidebar-nav').classList.add('visible');
    window.replaySideNavIntro?.();     // rises in, then the current section's pill springs open
  },
  onLeaveBack: () => document.querySelector('.sidebar-nav').classList.remove('visible')
});

// ===================================
// IMAGE MODAL
// ===================================

const modal = document.getElementById('imageModal');
const modalImg = document.getElementById('modalImage');
const closeModal = document.querySelector('.modal-close');

document.querySelectorAll('.persona-image').forEach(img => {
  img.addEventListener('click', function() {
    modal.classList.add('active');
    modalImg.src = this.src;
    document.body.style.overflow = 'hidden';
  });
});

closeModal.addEventListener('click', () => {
  modal.classList.remove('active');
  document.body.style.overflow = '';
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('active')) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
});

// ===================================
// IMAGE LOADING — SKELETON TO FADE
// ===================================

function handleImageLoad(img) {
  img.classList.add('loaded');
  const container = img.closest('.dilemma-image, .unsent-project-image, .sidechat-image, .persona-card, .market-audit-image, .large-image-section, .ideation-image-section, .prototype-image, .hero-section');
  if (container) container.classList.add('image-loaded');
}

document.querySelectorAll('img').forEach(img => {
  if (img.complete && img.naturalHeight !== 0) {
    handleImageLoad(img);
  } else {
    img.addEventListener('load', () => handleImageLoad(img));
    img.addEventListener('error', () => handleImageLoad(img));
  }
});

// REPLACE the entire SCROLL FADE-IN ANIMATIONS block with:
document.querySelectorAll(
  '.overview-block, .stamp-card, .results-circle, .conclusion-circle, .market-audit-image, .unsent-project-image, .sidechat-image, .unsent-analysis, .sidechat-analysis, .dilemma-row, .market-audit-text, .dilemma-text, .personas-intro, .ideation-section, .ideation-image-section, .ideation-quote, .user-flow-section, .lofi-section, .midfi-section, .wireframe-grid img, .mascot-exploration-section, .mascot-image, .feedback-section, .feedback-grid, .prototype-block'
).forEach(el => {
  el.style.opacity = '1';
  el.style.transform = 'none';
});

// ===================================
// ANIMATED HIGHLIGHTS ON SCROLL
// ===================================

const highlights = document.querySelectorAll('.highlight');
const paragraphGroups = new Map();

highlights.forEach(highlight => {
  const parent = highlight.closest('p, h3, h4, .meta-text, .stamp-text');
  if (!paragraphGroups.has(parent)) paragraphGroups.set(parent, []);
  paragraphGroups.get(parent).push(highlight);
});

paragraphGroups.forEach(group => {
  group.forEach((highlight, index) => {
    highlight.style.transitionDelay = `${index * 0.15}s`;
  });
});

lenis.on('scroll', () => {
  highlights.forEach(highlight => {
    const rect = highlight.getBoundingClientRect();
    const viewH = window.innerHeight;
    if (rect.top < viewH && rect.bottom > 0) highlight.classList.add('animate-in');
    if (rect.bottom < -1000 || rect.top > viewH + 1000) highlight.classList.remove('animate-in');
  });
});

// ===================================
// FOOTER STAR ANIMATION
// ===================================

gsap.to("#case-footer-star-icon", {
  rotation: 360,
  duration: 25,
  ease: "none",
  repeat: -1
});

const footerState = { sidebarHidden: false, navHidden: false, footerStarShown: false, navFaded: false };
const SIDEBAR_THRESHOLD = 350;
const NAV_THRESHOLD = 200;
const FOOTSTAR_THRESHOLD = 50;

lenis.on('scroll', (e) => {
  ScrollTrigger.update();

  const footer = document.querySelector('.case-footer');
  if (!footer) return;

  const rect = footer.getBoundingClientRect();
  const viewH = window.innerHeight;
  const distanceFromBottom = viewH - rect.top;

  // Hide sidebar near footer (a class, not an inline opacity: an inline opacity would
  // override the nav's own hidden state, leaving it showing when you jump back up)
  if (distanceFromBottom > SIDEBAR_THRESHOLD && !footerState.sidebarHidden) {
    footerState.sidebarHidden = true;
    document.querySelector('.sidebar-nav').classList.add('near-footer');
  } else if (distanceFromBottom <= SIDEBAR_THRESHOLD && footerState.sidebarHidden) {
    footerState.sidebarHidden = false;
    document.querySelector('.sidebar-nav').classList.remove('near-footer');
  }
  
  // inside your existing lenis.on('scroll') footer block, add:

// Fade nav when footer fills screen
const NAV_FADE_THRESHOLD = 400;

if (distanceFromBottom > NAV_FADE_THRESHOLD && !footerState.navFaded) {
  footerState.navFaded = true;
  navWrap.classList.add('nav-hidden');
} else if (distanceFromBottom <= NAV_FADE_THRESHOLD && footerState.navFaded) {
  footerState.navFaded = false;
  navWrap.classList.remove('nav-hidden');
  isBlobMode = false;
  cursorMain.classList.remove('is-blob');
  cursorMain.style.removeProperty('--blob-w');
  cursorMain.style.removeProperty('--blob-h');
  // ADD THIS LINE — clears any GSAP inline width/height:
  gsap.set(cursorMain, { clearProps: 'width,height' });
  navPill.classList.remove('expanded');
  clearTimeout(leaveTimer);
  gsap.killTweensOf(navAsteriskImg);
}

  // Tint pill nav for footer
  if (distanceFromBottom > NAV_THRESHOLD && !footerState.navHidden) {
    footerState.navHidden = true;
    navPill.classList.add('footer-mode');
  } else if (distanceFromBottom <= NAV_THRESHOLD && footerState.navHidden) {
    footerState.navHidden = false;
    navPill.classList.remove('footer-mode');
  }

  // Footer star entrance
  if (distanceFromBottom > FOOTSTAR_THRESHOLD && !footerState.footerStarShown) {
    footerState.footerStarShown = true;
    gsap.to(".case-footer-star-wrapper", {
      opacity: 1,
      scale: 1,
      rotation: "+=720",
      duration: 1.5,
      ease: "expo.out"
    });
  } else if (distanceFromBottom <= FOOTSTAR_THRESHOLD && footerState.footerStarShown) {
    footerState.footerStarShown = false;
    gsap.to(".case-footer-star-wrapper", {
      opacity: 0,
      scale: 0.6,
      duration: 1,
      ease: "power2.in"
    });
  }
});

// Hero parallax: the live Agent hero drifts down and dims as you scroll away.
// (No blur on it: re-blurring a moving animation every frame would bring back
// the scroll lag. The border's blur-away is at the end of this file.)
gsap.to(".hero-section .agent-hero", {   // (only the page hero, not the look & feel explorer's copy)
  yPercent: 10,
  opacity: 0.35,
  ease: "none",
  scrollTrigger: {
    trigger: ".hero-section",
    start: "top top",
    end: "bottom top",
    scrub: true
  }
});


});

// ===================================
// SECTION BLOCKS RISE IN AS THEY SCROLL INTO VIEW
// ===================================

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    revealObserver.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.cf-reveal').forEach(el => revealObserver.observe(el));

// ===================================
// COUNT-UP ANIMATION
// ===================================

const findingStats = document.querySelectorAll('.finding-stat');

const countUpObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    
    const el = entry.target;
    const finalText = el.textContent.trim(); // e.g. "50%"
    const finalNum = parseFloat(finalText);  // e.g. 50
    const suffix = finalText.replace(finalNum, ''); // e.g. "%"
    
    let start = 0;
    const duration = 1200; // ms
    const startTime = performance.now();

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease out — fast start, slows at end
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * finalNum);
      el.textContent = current + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    countUpObserver.unobserve(el); // only animate once
  });
}, { threshold: 0.5 });

findingStats.forEach(stat => countUpObserver.observe(stat));


// ===================================
// NAV OVER THE BLACK HERO: MORE FROST
// ===================================
// While the middle of the nav pill is over the hero, body gets .nav-over-dark,
// which makes the pill (and the work dropdown) whiter and blurrier.

const pageMain = document.querySelector('.main-content');
function updateNavOverDark() {
  const pill = document.getElementById('navPill').getBoundingClientRect();
  const navMiddle = pill.top + pill.height / 2;
  const mainTop = pageMain.getBoundingClientRect().top;
  document.body.classList.toggle('nav-over-dark', mainTop > navMiddle);
  // Once the page fully covers the (fixed) hero, switch the hero's layers off so
  // the graphics card isn't holding the image, its blurred copy and the borders
  // for nothing (the same trick that fixed lag on the homepage).
  document.body.classList.toggle('hero-covered', mainTop <= 0);
}
window.addEventListener('scroll', updateNavOverDark, { passive: true });
window.addEventListener('resize', updateNavOverDark);
updateNavOverDark();

// ===================================
// HERO HEIGHT: KEEP THE TITLE BLOCK ON SCREEN
// ===================================
// The hero is normally 761/1470 of the page width (the Figma proportion). If that
// would push the title, summary or tags below the fold, the hero gets shorter
// (the image crops to fit), so all of them are visible at the top of the page.

// ===================================
// TITLE FILLS THE SUMMARY BLOCK'S HEIGHT
// ===================================
// "Creatify" is sized so its letters (top of the tallest letter → bottom of the "y")
// run exactly from the top of the summary text to the bottom of the tags beside it,
// and nudged so they line up. Measured from the actual letter shapes, not the font's
// padded line box. Re-fitted whenever the text re-wraps (resize, fonts loading).
// ("Fin." at the end matches the title's size: --cf-title-size follows it.)
(() => {
  const title = document.querySelector('.cf-summary .cf-title');
  if (!title) return;
  const copy = () => document.documentElement.style.setProperty('--cf-title-size', getComputedStyle(title).fontSize);
  if ('ResizeObserver' in window) new ResizeObserver(copy).observe(title);
  window.addEventListener('load', copy);
  copy();
})();
function fitTitle() {
  const title = document.querySelector('.cf-summary .cf-title');
  const text = document.querySelector('.cf-summary-text'), tags = document.querySelector('.cf-tags');
  if (!title || !text || !tags) return;
  if (window.matchMedia('(max-width: 1100px)').matches) { title.style.fontSize = ''; title.style.transform = ''; text.style.marginTop = ''; return; }
  const cs = getComputedStyle(title);
  const font = (px) => `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
  const c = fitTitle.ctx || (fitTitle.ctx = document.createElement('canvas').getContext('2d'));
  // Start small every time: a big title narrows the text column, which can wrap the tags
  // onto a second row, which makes the block taller, which grows the title… Starting small
  // settles on the compact version (tags on one row) whenever that fits.
  title.style.fontSize = '72px';
  title.style.transform = '';
  // On wide screens the summary fits on one line and the tags on one row, so that block is
  // short, and a title fitted to it would be small (83px). The title never goes below
  // --cf-title-min (dev slider: summary-width.js): when it's taller than the block, the block
  // drops down so its bottom (the tags) lines up with the bottom of the "y" instead.
  // (Once the floor wins, it's the title's exact size: a bigger title can push the pills onto a
  // second row, and re-fitting to that taller block would jump straight to ~156px.)
  const min = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cf-title-min')) || 0;
  let floored = false;
  for (let pass = 0; pass < 4; pass++) {               // the title's width changes the text's wrapping: settle in a few passes
    text.style.marginTop = '';
    const top = text.getBoundingClientRect().top, bottom = tags.getBoundingClientRect().bottom;
    c.font = font(100);
    const m = c.measureText(title.textContent);
    const ink = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100;   // letter height per 1px of font size
    let size = (bottom - top) / ink;
    if (size < min || floored) { floored = true; size = min; text.style.marginTop = Math.max(0, size * ink - (bottom - top)) + 'px'; }
    title.style.fontSize = size + 'px';
    // with line-height 1 the baseline sits at: box top + (size − (ascent+descent)) / 2 + ascent
    c.font = font(size);
    const mm = c.measureText(title.textContent);
    const box = title.getBoundingClientRect();
    const baseline = box.top + (size - (mm.fontBoundingBoxAscent + mm.fontBoundingBoxDescent)) / 2 + mm.fontBoundingBoxAscent;
    const inkTop = baseline - mm.actualBoundingBoxAscent - (parseFloat(title.style.transform.replace(/[^\d.-]/g, '')) || 0);
    title.style.transform = `translateY(${top - inkTop}px)`;
  }
}
fitTitle();
window.addEventListener('resize', fitTitle);
document.fonts.ready.then(fitTitle);

const HERO_MIN = 240;        // never shorter than this
const TITLE_BREATHING = 36;  // space left under the tags
function sizeHero() {
  const summary = document.querySelector('.cf-summary');
  const needed = parseFloat(getComputedStyle(pageMain).paddingTop) + summary.offsetHeight + TITLE_BREATHING;
  const natural = window.innerWidth * 1316 / 2940;   // (Settlyfe: the compass artwork's own shape)
  // (tabs mode: the hero grows upward by --hero-pad, the tab bar's height, so its own
  // h still shows in full below the bar; that space comes out of the screen too)
  const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hero-pad')) || 0;
  const h = Math.max(HERO_MIN, Math.min(natural, window.innerHeight - pad - needed));
  document.documentElement.style.setProperty('--hero-h', h + 'px');
}
sizeHero();
window.addEventListener('resize', sizeHero);
document.fonts.ready.then(() => {
  sizeHero();
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});

// ===================================
// OVERVIEW PILLS: CIRCLES THAT STRETCH OPEN
// ===================================
// Each pill pops in as a circle around its icon, then one by one they stretch
// out (a little bouncy) to show their label. Replays every time the overview
// comes back on screen (scrolling down to it or back up to it).

(() => {
  const pills = gsap.utils.toArray('.cf-glass-pills .cf-pill');
  if (!pills.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const labels = pills.map(p => p.querySelector('.cf-pill-label'));
  let tl = null;

  // back to the start: circles (as wide as they are tall), hidden, label hidden
  const reset = () => {
    if (tl) { tl.kill(); tl = null; }
    gsap.set(pills, { width: (i) => pills[i].offsetHeight, scale: 0, opacity: 0 });
    gsap.set(labels, { opacity: 0 });
  };

  const play = () => {
    reset();
    // full width = everything inside the pill (measured now, after the fonts have loaded) + any border
    const widths = pills.map(p => p.scrollWidth + p.offsetWidth - p.clientWidth);
    tl = gsap.timeline({ onComplete: () => gsap.set(pills, { clearProps: 'width' }) })
      .to(pills, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.4)', stagger: 0.07 })
      .to(pills, { width: (i) => widths[i], duration: 0.7, ease: 'back.out(1.7)', stagger: 0.11 }, '-=0.2')   // (starts as the last circles land; was a 0.15s pause after)
      .to(labels, { opacity: 1, duration: 0.35, ease: 'power1.out', stagger: 0.11 }, '<0.05');
  };

  reset();
  ScrollTrigger.create({
    trigger: '.cf-overview',   // (the overview card itself)
    start: 'top 70%',      // plays when the overview's top is 70% down the screen (scrolling down)…
    end: 'bottom 30%',     // …or its bottom is 30% down (scrolling back up)
    onEnter: play,
    onEnterBack: play,
    onLeave: reset,        // fully scrolled past: reset, ready to play again
    onLeaveBack: reset,
  });
})();

// ===================================
// SIDE NAV PILLS: NUMBER ONLY, SPRING OPEN
// ===================================
// Like the homepage work-nav pills: each shows just its number, and springs
// wider to show its name while hovered or while it's the section you're in.
// (The spring is a CSS easing curve on the width, see .sidebar-nav .nav-link.)

const sideLinks = [...document.querySelectorAll('.sidebar-nav .nav-link')];

function setSideOpen(link, force) {
  const open = link._hover || link.parentElement.classList.contains('active');
  if (link._open === open && !force) return;
  link._open = open;
  link.classList.toggle('is-open', open);
  if (link._wOpen) link.style.width = (open ? link._wOpen : link._wClosed) + 'px';
}

// measure each pill's two widths: number only, and number + name
function sizeSideLinks() {
  sideLinks.forEach((link) => {
    const num = link.querySelector('.nav-num');
    const name = link.querySelector('.nav-name');
    const cs = getComputedStyle(link);
    const edges = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    const numW = num.getBoundingClientRect().width;
    if (!numW) return;                               // side nav hidden (narrow screen)
    const nameW = name.getBoundingClientRect().width + parseFloat(getComputedStyle(name).marginLeft);
    link._wClosed = Math.ceil(edges + numW);
    link._wOpen = Math.ceil(edges + numW + nameW);
    link.style.transition = 'none';                  // jump straight to the right size
    setSideOpen(link, true);
    void link.offsetWidth;
    link.style.transition = '';
  });
}

sideLinks.forEach((link) => {
  link._hover = false;
  link.addEventListener('mouseenter', () => { link._hover = true; setSideOpen(link); });
  link.addEventListener('mouseleave', () => { link._hover = false; setSideOpen(link); });
});

// the scroll spy moves .active between items; open/close the pills to follow it
new MutationObserver(() => sideLinks.forEach((l) => setSideOpen(l)))
  .observe(document.querySelector('.nav-sections'), { subtree: true, attributes: true, attributeFilter: ['class'] });

// Intro each time the nav appears: every pill starts closed (number only), then the
// current section's pill springs open as the nav finishes rising in.
window.replaySideNavIntro = () => {
  sideLinks.forEach((l) => {
    if (!l._wClosed) return;
    l.style.transition = 'none';
    l._open = false;
    l.classList.remove('is-open');
    l.style.width = l._wClosed + 'px';
  });
  void document.body.offsetWidth;
  sideLinks.forEach((l) => { l.style.transition = ''; });
  setTimeout(() => sideLinks.forEach((l) => setSideOpen(l)), 220);
};

sizeSideLinks();
document.fonts.ready.then(sizeSideLinks);
document.fonts.load("300 16px 'HafferXH'").then(sizeSideLinks);
window.addEventListener('resize', sizeSideLinks);

// ===================================
// HERO BORDER BLURS AWAY AS YOU SCROLL
// ===================================
// Animating a blur recomputes it every frame and made scrolling past the hero
// stutter. Instead the border has a copy that is blurred once (a fixed CSS
// blur), and scrolling just fades from the sharp one to it, which is nearly free.

const heroBlurScroll = { trigger: '.hero-section', start: 'top top', end: 'bottom top', scrub: true };
gsap.fromTo('.hero-border-blur', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: heroBlurScroll });
gsap.fromTo('.hero-border:not(.hero-border-blur)', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: heroBlurScroll });
