/* Blister: a Hairline figure made with the hairline-create skill (github.com/lucasmarkes/hairline, MIT). Runs on kernel.js, mounted by host.js. */
/**
 * Blister: a foil card of ten capsule tablets in two rows of five, the first
 * two doses already pressed out. The pointer presses the card: the domes near
 * it sink, falling off with distance, each on its own spring, and the dome
 * under it takes the bright edge and its day dot. The slider is the reach of
 * the press, in world units.
 *
 * The pattern: a continuous field over discrete items. Springs for where the
 * pointer is, a hit test on the domes' rest top plane, and a rest that already
 * tells a story: a course of medicine in progress, the next dose marked.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS, seg,
  flatDot, mk, place, pointer, put, reflect, register, disposer, solid,
} = HL;

const COLS = 5, ROWS = 2, PX = 20, PY = 32, X0 = 14, Y0 = 18;
const HW = 6.5, HL2 = 11, H0 = 9.5, FLAT = 1.4, PB = 1.2;
const CX0 = 0, CY0 = -2, CX1 = X0 + (COLS - 1) * PX + 14, CY1 = Y0 + (ROWS - 1) * PY + 17;
const TAKEN = new Set([0, 1]), NEXT = 2;

/** The share of a full press at u reaches from the pointer: 1 → .31 at 42% → .09 beyond. */
const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let R = value, over = null, pick = -1;

  // Fitted to the card with every dome at full height, the tallest pose.
  const C = Cam(45, 0.5, 2.02);
  fit(C, [[CX0, CY0, -PB], [CX1, CY1, -PB], [CX1, CY0, -PB], [CX0, CY1, -PB], [CX0, CY0, H0], [CX1, CY0, H0]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [cr, ci] = rings(CX0, CY0, CX1, CY1, 6, 0.9);
  reflect(svg, g, P, front, cr, -PB, 10);
  put(solid(g), prism(P, front, cr, ci, -PB, 0));
  // the perforation between the rows, painted before the domes that stand over it
  const py = Y0 + PY / 2;
  mk("path", { d: seg(P(CX0 + 4, py, 0), P(CX1 - 4, py, 0)), class: "nf dash" }, g);

  // Domes and their day dots, in paint order: ascending x + y, far corner first.
  const doses = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, cx = X0 + c * PX, cy = Y0 + r * PY;
    const [ring, inner] = rings(cx - HW, cy - HL2, cx + HW, cy + HL2, HW, 1.1);
    const dy = r === 0 ? CY0 + 4.5 : CY1 - 4.5, taken = TAKEN.has(i);
    const h = taken ? FLAT : H0;
    doses.push({ i, cx, cy, dy, ring, inner, taken, sp: spring(h, { eps: 0.03 }), drawn: NaN });
  }
  const items = [];
  for (const d of doses) {
    items.push({ key: d.cx + d.dy, make: () => { d.dot = flatDot(g, C, 0.9, d.taken ? "dot off" : "dot m"); place(d.dot, P(d.cx, d.dy, 0)); } });
    items.push({ key: d.cx + d.cy, make: () => { d.el = solid(g); d.score = mk("path", { class: "nf lo" }, d.el.g); } });
  }
  items.sort((a, b) => a.key - b.key).forEach((it) => it.make());

  function drawDose(d) {
    const h = Math.max(FLAT, d.sp.x);
    if (h === d.drawn) return;
    d.drawn = h;
    put(d.el, prism(P, front, d.ring, d.inner, 0, h));
    // the tablet's score line, across its short side; a pressed-out dose has none
    d.score.setAttribute("d", d.taken ? "" : seg(P(d.cx - HW + 2.2, d.cy, h), P(d.cx + HW - 2.2, d.cy, h)));
  }

  /** One bright place: the dose under the pointer, or the next dose at rest. */
  function mark(a) {
    const on = a >= 0 ? a : NEXT;
    doses.forEach((d) => {
      d.el.sil.classList.toggle("hi", d.i === on);
      d.dot.setAttribute("class", "dot" + (d.i === on ? "" : d.taken ? " off" : " m"));
    });
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const d of doses) { if (stepS(d.sp, dt)) m = true; drawDose(d); }
    return m;
  });
  bag.add(B.unregister);

  /** The dose whose rest footprint holds the point, with a little margin; -1 between and outside. */
  function hit(w) {
    let best = -1, bd = Infinity;
    for (const d of doses) {
      const u = Math.abs(w[0] - d.cx) / (HW + 3), v = Math.abs(w[1] - d.cy) / (HL2 + 4);
      const q = Math.max(u, v);
      if (q < 1 && q < bd) { bd = q; best = d.i; }
    }
    return best;
  }

  function retarget() {
    for (const d of doses) {
      if (d.taken) { d.sp.t = FLAT; continue; }
      if (!over) { d.sp.t = H0; continue; }
      const dist = Math.hypot(d.cx - over[0], (d.cy - over[1]) * 0.6);
      d.sp.t = clamp(H0 - (H0 - FLAT) * falloff(dist / R), FLAT, H0);
    }
    pick = over ? hit(over) : -1;
    mark(pick);
    read.textContent = pick < 0 ? "rest" : "dose " + String(pick + 1).padStart(2, "0") + (doses[pick].taken ? " · 0" : "");
    B.wake();
  }

  bag.add(pointer(stage, {
    // picked on the plane of the domes' rest tops, which never moves
    move: (p) => { over = unproj(C, p[0], p[1], H0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  mark(-1);
  return {
    set: (v) => { R = v; retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "blister",
  means: "A blister card mid-course: the domes near the pointer press in, falling off with distance, and the next dose is marked.",
  rules: [1, 3, 4, 5],
  range: [14, 24, 36],
  tour: [[146, 155], [278, 175], [204, 183], null],
  mount,
});
