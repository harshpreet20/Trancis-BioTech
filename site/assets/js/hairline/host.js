/* Hairline host for the Trancis site.
 *
 * Plays the part of the hairline-create bench (github.com/lucasmarkes/hairline,
 * MIT): a figure file calls hairline({ name, means, range, tour, mount }) and
 * this mounts it into the page element marked data-hairline-host="<name>",
 * with the same contract the bench gives it. kernel.js and the figure files
 * are copied unchanged; colours come from --hairline-* custom properties set
 * in main.css, so neither file is edited.
 */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.hairline = (figure) => {
    const host = document.querySelector(`[data-hairline-host="${figure.name}"]`);
    if (!host || !window.HL) return;
    const stage = host.querySelector('[data-hairline-stage]');
    const out = host.querySelector('[data-hairline-read]');
    const slider = host.querySelector('[data-hairline-intensity]');

    // intensity (0..1) to the figure's own number: two lines meeting at 0.5, as the package does
    const [lo, mid, hi] = figure.range;
    const at = (i) => Math.round((i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid)) * 1000) / 1000;

    HL.inject(document);
    stage.setAttribute('data-hairline', figure.name);
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', figure.means);
    const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);

    let text = null;
    const read = {
      get textContent() { return text; },
      set textContent(v) { text = v == null ? '' : String(v); if (out) out.textContent = text; },
    };

    const handle = figure.mount({ stage, svg, read }, at(slider ? Number(slider.value) : 0.5));
    if (text === null) read.textContent = 'rest';
    slider?.addEventListener('input', () => handle.set(at(Number(slider.value))));

    // The figure never plays itself: the page walks its tour once it is on screen,
    // and HL.tour gives way the moment a real pointer arrives.
    if (reduce || !figure.tour) return;
    let playing = null;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !playing) playing = HL.tour(stage, figure.tour, () => {});
      else if (!e.isIntersecting && playing) { playing.stop(); playing = null; }
    }, { threshold: 0.6 }).observe(host); // the host, not the stage: a cropped stage is never 60% visible
  };
})();
