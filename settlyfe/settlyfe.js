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
