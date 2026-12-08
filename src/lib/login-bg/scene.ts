const C = Math.cos(Math.PI / 6);
const S = Math.sin(Math.PI / 6);
const H = Math.PI / 2;
type V3 = [number, number, number];

/** The view is centred on the tower at this height. The viewBox is larger than
 *  the drawing so the island has water around its shore. */
const CX = 194;
const CY = 96;
const VIEW_Z = 75;
const HW = 400;
const HH = 330;
const VIEWBOX = `-295 -142 1200 1020`;

const FLOOR = 7;
/** How high the parts hover over the floor: their bottoms sit at BZ. */
const BZ = FLOOR + 22;

const f = (n: number) => n.toFixed(2);
const D = (x: number, y: number, z: number) => [(x - y) * C, (x + y) * S - z];
const P = (x: number, y: number, z: number) => {
  const [u, v] = D(x - CX, y - CY, z);
  return [u + HW, v + HH + VIEW_Z];
};
const plane = (o: V3, u: V3, v: V3) => {
  const [ox, oy] = P(...o);
  const [ux, uy] = D(...u);
  const [vx, vy] = D(...v);
  return `transform="matrix(${[ux, uy, vx, vy, ox, oy].map(f).join(" ")})"`;
};
/* Face planes, each given its top-left corner; local x runs rightward
   across the face, local y down it. */
const TOP = (x: number, y: number, z: number) =>
  plane([x, y, z], [1, 0, 0], [0, 1, 0]);
/** The +y wall (lower left), from its min-x top corner. */
const FRONT = (x: number, y: number, z: number) =>
  plane([x, y, z], [1, 0, 0], [0, 0, -1]);
/** The +x wall (lower right), from its max-y top corner. */
const SIDE = (x: number, y: number, z: number) =>
  plane([x, y, z], [0, -1, 0], [0, 0, -1]);
const line = (pts: number[][]) =>
  "M" + pts.map(([x, y, z]) => P(x, y, z).map(f).join(" ")).join("L");
const path = (pts: number[][]) => `d="${line(pts)}"`;

/** Outline points of a rounded rectangle whose outward normals run from a0 to
 *  a1 (radians, a1 > a0), straight edges included. */
function outline(
  x: number,
  y: number,
  w: number,
  d: number,
  r: number,
  a0: number,
  a1: number
) {
  const pt = (a: number, q: number) => [
    (Math.cos(q) > 0 ? x + w - r : x + r) + r * Math.cos(a),
    (Math.sin(q) > 0 ? y + d - r : y + r) + r * Math.sin(a),
  ];
  const n = 24;
  const out: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push(pt(a, a));
    // A quadrant boundary before the next sample: the straight edge's ends
    const b = (Math.floor(a / H) + 1) * H;
    if (i < n && b < a0 + ((a1 - a0) * (i + 1)) / n)
      out.push(pt(b, b - 1e-6), pt(b, b + 1e-6));
  }
  return out;
}

/** A box as one rounded top plus one continuous wall along the outline's
 *  visible (front) half, so corners line up. With r = w / 2 it is a cylinder. */
function box(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  r = 3,
  tone = ""
) {
  r = Math.min(r, w / 2, d / 2);
  const z1 = z + h;
  const vis = outline(x, y, w, d, r, -H / 2, (3 * H) / 2);
  const ring = outline(x, y, w, d, r, -Math.PI, Math.PI);
  const wall = [
    ...vis.map(([a, b]) => [a, b, z]),
    ...[...vis].reverse().map(([a, b]) => [a, b, z1]),
  ];
  const wallCls = tone ? `face ${tone}` : "face";
  const topCls = tone ? `face top ${tone}` : "face top";
  return (
    `<path class="${wallCls}" d="${line(wall)}Z"/>` +
    `<path class="${topCls}" d="${line(ring.map(([a, b]) => [a, b, z1]))}Z"/>`
  );
}

/** Convex hull of screen points (monotone chain), counter-clockwise. */
function hull(points: number[][]) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: number[][]) => {
    const out: number[][] = [];
    for (const p of list) {
      while (
        out.length >= 2 &&
        cross(out[out.length - 2], out[out.length - 1], p) <= 0
      )
        out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(pts), ...half([...pts].reverse())];
}

/** A barrel roof running along x from x0 to x1, spanning y0..y1 and rising
 *  rz above z, with ribs across its visible side. */
function vault(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  rz: number,
  ribs = 4
) {
  const yc = (y0 + y1) / 2;
  const ry = (y1 - y0) / 2;
  const arc = (x: number, a1 = Math.PI): number[][] =>
    Array.from({ length: 25 }, (_, i) => {
      const t = (a1 * i) / 24;
      return [x, yc + ry * Math.cos(t), z + rz * Math.sin(t)];
    });
  const outlinePts = hull(
    [...arc(x0), ...arc(x1)].map(([x, y, h]) => P(x, y, h))
  );
  // The roof faces the viewer while its normal has a positive (1, 1, 1) part
  const visible = Math.PI - Math.atan(rz / ry);
  let ribLines = "";
  for (let k = 1; k <= ribs; k++) {
    const x = x0 + ((x1 - x0) * k) / (ribs + 1);
    ribLines += `<path class="detail" ${path(arc(x, visible))}/>`;
  }
  return (
    `<path class="face top" d="M${outlinePts.map((p) => p.map(f).join(" ")).join("L")}Z"/>` +
    ribLines +
    `<path class="face" ${path(arc(x1))}/>`
  );
}

/** A gable roof whose ridge runs along x, overhanging the walls by o, with
 *  its triangular end facing +x. */
function gable(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  rise: number,
  o = 3,
  tone = ""
) {
  const ym = (y0 + y1) / 2;
  const ridge = z + rise;
  const poly = (pts: number[][], cls: string) =>
    `<path class="${cls}" d="${line(pts)}Z"/>`;
  return (
    poly(
      [
        [x0 - o, y0 - o, z],
        [x1 + o, y0 - o, z],
        [x1 + o, ym, ridge],
        [x0 - o, ym, ridge],
      ],
      tone ? `face top ${tone}` : "face top"
    ) +
    poly(
      [
        [x1, y0, z],
        [x1, y1, z],
        [x1, ym, ridge],
      ],
      tone ? `face ${tone}` : "face"
    ) +
    poly(
      [
        [x0 - o, ym, ridge],
        [x1 + o, ym, ridge],
        [x1 + o, y1 + o, z],
        [x0 - o, y1 + o, z],
      ],
      tone ? `face roof ${tone}` : "face roof"
    )
  );
}

/** A readable sign above a roof, in screen space so the letters stay upright. */
const nameplate = (x: number, y: number, z: number, label: string) => {
  const [sx, sy] = P(x, y, z);
  const w = Math.max(36, label.length * 7.4 + 14);
  return `<g class="nameplate" transform="translate(${f(sx)} ${f(sy)})">
    <rect x="${f(-w / 2)}" y="-13" width="${f(w)}" height="17" rx="4"/>
    <text x="0" y="0" text-anchor="middle" font-size="11">${label}</text>
  </g>`;
};

/** Parallel hairlines in face-local units. */
const slits = (
  a0: number,
  a1: number,
  step: number,
  b0: number,
  b1: number
) => {
  let s = "";
  for (let a = a0; a <= a1 + 1e-6; a += step)
    s += `<line class="detail" x1="${a}" y1="${b0}" x2="${a}" y2="${b1}"/>`;
  return s;
};

/* ---------- timing ----------
 * One order every T seconds. Lit parts are overlays that fade in at their
 * moment (their animation-delay) and out again on shared keyframes; parcels
 * ride their roads with SMIL motion on the same clock. The three stops take
 * turns, so theirs repeat every 3T.
 *
 *   0.0  the store's door lights
 *   0.3  a parcel leaves the store for the tower, arriving at 1.7
 *   1.7  the tower flashes and pings
 *   1.85 the tower's antenna signals the courier
 *   2.0  a parcel leaves the tower for stop i (+4s per stop), arriving 1.8s on
 *   2.64 a vendor truck backs up to the store's dock (every 3T)
 */
const T = 4;
const at = (s: number) => `style="animation-delay:${s.toFixed(2)}s"`;
const TOWER_AT = 1.7;
const OUT_AT = 2;
const OUT_TRAVEL = 1.8;
const TRUCK_PERIOD = 3 * T;
const TRUCK_ARRIVE = 0.22;
const TRUCK_AT = TRUCK_ARRIVE * TRUCK_PERIOD;

/*  Layout, so the flow reads from the store in the back left to the stops on
    the right and in front; every part hovers with its bottom at BZ:
    part            x    y      w    d    h
    fleet          16   20     66   46    2
    store          16   66     66   56   24
    tower (round) 158   60     72   72   60+   centred on (CX, CY)
    stop 1 house  286   14     40   36   22
    stop 2 lockers 292   96     30   34   34
    stop 3 pin    178  178     32   32   38 */

/** Each part's footprint, for its shadow on the floor. */
const FOOTPRINTS = [
  [16, 20, 66, 46],
  [16, 66, 66, 70],
  [158, 60, 72, 72],
  [286, 14, 40, 45],
  [292, 96, 30, 34],
  [178, 178, 32, 32],
];

/** City blocks on the floor, between the streets of the grid. */
const BLOCKS = [
  [-70, -60, 70, 54],
  [240, -70, 70, 40],
  [30, 196, 70, 50],
  [250, 190, 60, 44],
  [400, 150, 60, 54],
  [50, -180, 64, 50],
  [-40, -200, 60, 44],
];

/** Round parks [x, y, r] and a long park [x, y, w, d], each with trees. */
const PARKS = [
  [150, -150, 24],
  [115, -60, 28],
  [345, 215, 22],
];
const LONG_PARK = [-60, 150, 80, 56];
const TREES = [
  [104, -70, 1],
  [128, -74, 0.8],
  [124, -54, 1.2],
  [110, -46, 0.9],
  [-44, 166, 1.1],
  [-4, 166, 1],
  [-24, 180, 0.9],
  [-34, 192, 0.8],
  [338, 208, 1],
  [354, 222, 0.8],
  [142, -160, 1],
  [160, -146, 0.9],
  [146, -138, 1.1],
].sort((a, b) => a[0] + a[1] - (b[0] + b[1]));

/** A plaza with a round fountain. */
const PLAZA = [312, 162, 22];

const GRID = 40;

/** Low buildings filling the city blocks [x, y, w, d, h], kept faint so they
 *  stay in the background. */
const TOWN = [
  [-64, -54, 26, 22, 22],
  [-34, -54, 28, 18, 14],
  [-64, -28, 20, 16, 10],
  [-40, -30, 34, 18, 18],
  [246, -64, 22, 28, 16],
  [272, -64, 32, 14, 24],
  [272, -46, 32, 10, 10],
  [120, 248, 24, 20, 12],
  [148, 246, 30, 18, 16],
  [116, 272, 58, 14, 8],
  [256, 196, 22, 32, 10],
  [282, 196, 22, 18, 14],
  [282, 218, 22, 10, 6],
  [406, 156, 22, 22, 18],
  [432, 156, 22, 40, 12],
  [406, 182, 22, 16, 8],
  [56, -174, 24, 22, 20],
  [84, -174, 24, 16, 12],
  [84, -154, 24, 18, 16],
  [56, -148, 24, 12, 8],
  [-34, -194, 22, 20, 14],
  [-8, -194, 22, 32, 22],
  [-34, -170, 22, 10, 8],
];

/** Rows of windows across a face span wide and tall, in face-local units. */
const windows = (span: number, tall: number) => {
  let s = "";
  for (let r = 3; r + 2.4 <= tall - 2; r += 5)
    for (let c = 3; c + 2.6 <= span - 2; c += 5)
      s += `<rect class="pane" x="${c}" y="${r}" width="2.6" height="2.4"/>`;
  return s;
};

/** A flat-roofed building with windows on its two visible walls, and a water
 *  tank or a vent box on the roof. */
const building = ([x, y, w, d, h]: number[]) => {
  const top = BZ + h;
  return `<g class="town">${box(x, y, BZ, w, d, h, 1.5, "wood")}
    <g ${FRONT(x, y + d, top)}>${windows(w, h)}</g>
    <g ${SIDE(x + w, y + d, top)}>${windows(d, h)}</g>
    ${gable(x, x + w, y, y + d, top, Math.min(10, h * 0.55), 1.2, "thatch")}</g>`;
};

/** A round tree: a short trunk, a ball of leaves and its shadow. */
const tree = ([x, y, s]: number[]) => {
  const trunk = 9 * s;
  const crown = 7 * s;
  const [cx, cy] = P(x, y, FLOOR + trunk + crown * 0.8);
  return (
    `<g ${TOP(0, 0, FLOOR)}><circle class="tree-shadow" cx="${x + 4 * s}" cy="${y + 4 * s}" r="${6 * s}"/></g>` +
    box(x - 1.2 * s, y - 1.2 * s, FLOOR, 2.4 * s, 2.4 * s, trunk, 1.2 * s) +
    `<circle class="canopy" cx="${f(cx)}" cy="${f(cy)}" r="${f(crown)}"/>` +
    `<circle class="canopy-hi" cx="${f(cx - 2.2 * s)}" cy="${f(cy - 2.6 * s)}" r="${f(2.4 * s)}"/>`
  );
};

/** A bench behind the fountain, facing it, with someone sitting on it. */
const bench = () => {
  const [x, y] = PLAZA;
  const bx = x - 8;
  const by = y - 18;
  const [hx, hy] = P(bx + 10.5, by + 2.6, FLOOR + 10.4);
  const [k0x, k0y] = P(bx + 10.5, by + 7.6, FLOOR + 3.2);
  const [k1x, k1y] = P(bx + 10.5, by + 8, FLOOR);
  return (
    `<g class="bench">${box(bx, by, FLOOR, 16, 1.4, 7, 0.5)}${box(bx, by + 1.4, FLOOR, 16, 4, 3, 0.8)}</g>` +
    `<g class="sitter">${box(bx + 8.6, by + 1.2, FLOOR + 3, 3.8, 2.8, 5.2, 1.2)}${box(bx + 8.9, by + 4, FLOOR + 3, 3.2, 3.6, 1.4, 0.6)}</g>` +
    `<line class="limb" x1="${f(k0x)}" y1="${f(k0y)}" x2="${f(k1x)}" y2="${f(k1y)}"/>` +
    `<circle class="head" cx="${f(hx)}" cy="${f(hy)}" r="1.9"/>`
  );
};

const fountain = () => {
  const [x, y] = PLAZA;
  return (
    box(x - 9, y - 9, FLOOR, 18, 18, 4, 9) +
    `<g ${TOP(0, 0, FLOOR + 4)}><circle class="water" cx="${x}" cy="${y}" r="7"/></g>` +
    box(x - 1.5, y - 1.5, FLOOR + 4, 3, 3, 6, 1.5)
  );
};

/** A wobbly oval in viewBox space: the village shore, water outside it. */
const ISLAND = { cx: 305, cy: 368, rx: 430, ry: 350 };
const coastPoint = (angle: number, scale = 1) => {
  const wobble =
    1 +
    0.06 * Math.sin(angle * 3 + 0.4) +
    0.038 * Math.sin(angle * 5 + 1.7) +
    0.022 * Math.cos(angle * 2.2);
  return [
    ISLAND.cx + Math.cos(angle) * ISLAND.rx * wobble * scale,
    ISLAND.cy + Math.sin(angle) * ISLAND.ry * wobble * scale,
  ];
};
const coastPath = (scale = 1) => {
  const n = 64;
  const pts = Array.from({ length: n }, (_, i) => coastPoint((i / n) * Math.PI * 2, scale));
  let d = `M${pts[0].map((v) => v.toFixed(1)).join(" ")}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${[...c1, ...c2, ...p2].map((v) => v.toFixed(1)).join(" ")}`;
  }
  return `${d}Z`;
};

/** The still floor: water, the island shore, then the street grid, blocks,
 *  parks, a plaza and trees. The grid stops at the coast. */
const floorBase = () => {
  let grid = "";
  for (let k = -440; k <= 640; k += GRID)
    grid +=
      `<line class="grid" x1="${k}" y1="-440" x2="${k}" y2="640"/>` +
      `<line class="grid" x1="-440" y1="${k}" x2="640" y2="${k}"/>`;
  const [lx, ly, lw, ld] = LONG_PARK;
  const [px, py, pr] = PLAZA;
  const shore = coastPath();
  let waves = "";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const [x, y] = coastPoint(a, 1.16);
    const [mx, my] = coastPoint(a + 0.12, 1.24);
    const [x2, y2] = coastPoint(a + 0.26, 1.15);
    waves += `<path class="sea-wave" d="M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
  }
  let pines = "";
  for (const a of [0.35, 1.05, 1.7, 2.35, 3.05, 3.7, 4.45, 5.15, 5.75]) {
    const [x, y] = coastPoint(a, 0.9);
    pines += `<circle class="shore-tree" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/><circle class="shore-tree hi" cx="${(x - 2.4).toFixed(1)}" cy="${(y - 3.2).toFixed(1)}" r="3.4"/>`;
  }
  return (
    `<rect class="sea" x="-295" y="-142" width="1200" height="1020"/>` +
    waves +
    `<path class="shore" d="${shore}" transform="translate(0 16)"/>` +
    `<path class="land" d="${shore}"/>` +
    pines +
    boat() +
    `<defs><clipPath id="desa-grid"><path d="${shore}"/></clipPath></defs>` +
    `<g clip-path="url(#desa-grid)"><g ${TOP(0, 0, FLOOR)}>${grid}</g></g>` +
    `<g ${TOP(0, 0, FLOOR)}>
      ${BLOCKS.map(([x, y, w, d]) => `<rect class="block" x="${x}" y="${y}" width="${w}" height="${d}" rx="12"/>`).join("")}
      ${PARKS.map(([x, y, r]) => `<circle class="park" cx="${x}" cy="${y}" r="${r}"/>`).join("")}
      <rect class="park" x="${lx}" y="${ly}" width="${lw}" height="${ld}" rx="18"/>
      <circle class="block" cx="${px}" cy="${py}" r="${pr}"/>
      <circle class="detail" cx="${px}" cy="${py}" r="${pr - 5}"/>
      <circle class="wire" cx="${CX}" cy="${CY}" r="58"/>
    </g>` +
    [
      { depth: PLAZA[0] + PLAZA[1], svg: bench() + fountain() },
      ...TREES.map((t) => ({ depth: t[0] + t[1], svg: tree(t) })),
    ]
      .sort((a, b) => a.depth - b.depth)
      .map((item) => item.svg)
      .join("")
  );
};

/** What moves on the floor: the pings under the tower and the shadows the
 *  floating parts cast. Kept apart so redrawing them never touches the grid. */
const floorFx = () =>
  `<g ${TOP(0, 0, FLOOR)}>
      <circle class="ping" cx="${CX}" cy="${CY}" r="44" ${at(TOWER_AT)}/>
      <circle class="ping" cx="${CX}" cy="${CY}" r="44" style="animation-delay:${(TOWER_AT + T / 2).toFixed(2)}s"/>
      ${FOOTPRINTS.map(
        ([x, y, w, d]) =>
          `<rect class="shadow" x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${d + 16}" rx="14"/>`
      ).join("")}
    </g>`;

/** People strolling along the streets: each walks its route once per `dur`
 *  seconds, fading in and out at the ends. */
const WALKS: { route: V3[]; dur: number; begin: number; tone: string }[] = [
  {
    route: [
      [110, 40, BZ],
      [110, 190, BZ],
      [155, 190, BZ],
      [155, 40, BZ],
      [110, 40, BZ],
    ],
    dur: 42,
    begin: 0,
    tone: "a",
  },
  {
    route: [
      [250, 150, BZ],
      [80, 150, BZ],
      [80, 190, BZ],
      [250, 190, BZ],
      [250, 150, BZ],
    ],
    dur: 48,
    begin: -12,
    tone: "b",
  },
  {
    route: [
      [340, 20, BZ],
      [340, 150, BZ],
      [300, 150, BZ],
      [300, 20, BZ],
      [340, 20, BZ],
    ],
    dur: 40,
    begin: -6,
    tone: "c",
  },
  {
    route: [
      [40, 80, BZ],
      [200, 80, BZ],
      [200, 120, BZ],
      [40, 120, BZ],
      [40, 80, BZ],
    ],
    dur: 44,
    begin: -18,
    tone: "d",
  },
];

/** A person drawn with their feet at the origin: swinging legs, a shirt and
 *  a head, over a small shadow. */
const walker = (tone: string) => {
  const leg = (dx: number, cls: string) => {
    const [ax, ay] = P(CX + dx, CY, FLOOR + 4.6);
    const [bx, by] = P(CX + dx, CY, FLOOR);
    return `<line class="limb stride${cls}" x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`;
  };
  const [hx, hy] = P(CX, CY, FLOOR + 11.4);
  return `<g transform="translate(${-HW} ${f(-(HH + VIEW_Z - FLOOR))})">
    <circle class="walker-hit" cx="${f(hx)}" cy="${f(hy + 5)}" r="11"/>
    <g ${TOP(0, 0, FLOOR)}><circle class="tree-shadow" cx="${CX + 1}" cy="${CY + 1}" r="3"/></g>
    ${leg(-0.9, "")}${leg(0.9, " alt")}
    <g class="walker-shirt tone-${tone}">${box(CX - 2, CY - 1.3, FLOOR + 4.6, 4, 2.6, 4.8, 1.3)}</g>
    <circle class="head" cx="${f(hx)}" cy="${f(hy)}" r="2"/>
  </g>`;
};

const walkers = () =>
  WALKS.map(
    ({ route, dur, begin, tone }, i) => `<g class="walker">
      <animateMotion path="${line(route)}" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/>
      <g class="topple" style="--tip:${i % 2 ? 84 : -84}deg;--delay:${(0.1 + i * 0.07).toFixed(2)}s">${walker(tone)}</g>
    </g>`
  ).join("");

/* The roads float with the parts, at their base. */
const IN_ROAD: V3[] = [
  [82, 96, BZ],
  [158, 96, BZ],
];
const OUT_ROADS: V3[][] = [
  [
    [230, 88, BZ],
    [258, 88, BZ],
    [258, 32, BZ],
    [286, 32, BZ],
  ],
  [
    [230, 104, BZ],
    [264, 104, BZ],
    [264, 113, BZ],
    [292, 113, BZ],
  ],
  [
    [194, 132, BZ],
    [194, 178, BZ],
  ],
];

type Dir = "x+" | "x-" | "y+" | "y-";

const dirOf = (a: V3, b: V3): Dir =>
  Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])
    ? b[0] > a[0]
      ? "x+"
      : "x-"
    : b[1] > a[1]
      ? "y+"
      : "y-";

/** Splits a right-angled road into its straight runs, each joined to the next
 *  through half of a rounded corner, so a vehicle can face each run's way. */
function roadRuns(pts: V3[], radius = 12) {
  const toward = (from: V3, to: V3, d: number): V3 => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const k = Math.min(d, len / 2) / len;
    return [
      from[0] + (to[0] - from[0]) * k,
      from[1] + (to[1] - from[1]) * k,
      from[2],
    ];
  };
  const curves: V3[][] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const c = pts[i];
    const a = toward(c, pts[i - 1], radius);
    const b = toward(c, pts[i + 1], radius);
    curves.push(
      Array.from({ length: 9 }, (_, step) => {
        const t = step / 8;
        const u = 1 - t;
        return [
          u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
          u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
          c[2],
        ];
      })
    );
  }
  return pts.slice(0, -1).map((start, k) => ({
    dir: dirOf(start, pts[k + 1]),
    pts: [
      ...(k === 0 ? [start] : curves[k - 1].slice(4)),
      ...(k === pts.length - 2 ? [pts[k + 1]] : curves[k].slice(0, 5)),
    ],
  }));
}

const roadPath = (pts: V3[]) =>
  roadRuns(pts).flatMap((run, i) => (i ? run.pts.slice(1) : run.pts));

const roads = () =>
  [IN_ROAD, ...OUT_ROADS]
    .map((pts) => {
      const d = path(roadPath(pts));
      return `<path class="road-edge" ${d}/><path class="road" ${d}/><path class="lane" ${d}/>`;
    })
    .join("");

/** Street lamps on the road shoulders: where each stands, the middle of the
 *  road it lights, and how it tips when the scene collapses. They light up
 *  while a login is on its way and once it is in. */
type Lamp = { at: [number, number]; pool: [number, number]; crash: Crash };
const LAMPS: Lamp[] = [
  { at: [120, 91], pool: [120, 96], crash: { fall: 6, tilt: -18, delay: 0.2 } },
  { at: [244, 83], pool: [244, 88], crash: { fall: 6, tilt: 22, delay: 0.08 } },
  {
    at: [263, 60],
    pool: [258, 60],
    crash: { fall: 6, tilt: -24, delay: 0.28 },
  },
  {
    at: [189, 155],
    pool: [194, 155],
    crash: { fall: 6, tilt: 20, delay: 0.14 },
  },
];
const LAMP_H = 18;
const lamp = ({ at: [x, y], pool: [px, py], crash }: Lamp) => {
  const top = BZ + LAMP_H;
  const [bx, by] = P(x, y, top + 1.6);
  return `<g class="lift" style="--fall:${crash.fall}px;--tilt:${crash.tilt}deg;--delay:${crash.delay}s">
    <g ${TOP(0, 0, BZ)}><circle class="lamp-pool" cx="${px}" cy="${py}" r="6"/></g>
    ${box(x - 0.7, y - 0.7, BZ, 1.4, 1.4, LAMP_H, 0.7)}
    <circle class="lamp-halo" cx="${f(bx)}" cy="${f(by)}" r="4.5"/>
    <circle class="bulb" cx="${f(bx)}" cy="${f(by)}" r="1.9"/>
    ${box(x - 2.2, y - 2.2, top + 3, 4.4, 4.4, 1, 2.2)}
  </g>`;
};

/** A bicycle facing one way along the road, built around (CX, CY, BZ):
 *  two large wheels, a wooden frame, and a rider when it is moving. */
function motor(dir: Dir, riding = true, kitty = false) {
  const alongX = dir[0] === "x";
  const sgn = dir[1] === "+" ? 1 : -1;
  const at3 = (a: number, across: number, z: number) =>
    alongX ? P(CX + a * sgn, CY + across, z) : P(CX + across, CY + a * sgn, z);
  const block = (
    a0: number,
    a1: number,
    hw: number,
    z: number,
    h: number,
    r: number
  ) => {
    const s0 = Math.min(a0 * sgn, a1 * sgn);
    const s1 = Math.max(a0 * sgn, a1 * sgn);
    return alongX
      ? box(CX + s0, CY + side - hw, z, s1 - s0, 2 * hw, h, r, "wood")
      : box(CX + side - hw, CY + s0, z, 2 * hw, s1 - s0, h, r, "wood");
  };
  const side = 1.2;
  const seg = (a0: number, z0: number, a1: number, z1: number) => {
    const [x0, y0] = at3(a0, side, BZ + z0);
    const [x1, y1] = at3(a1, side, BZ + z1);
    return `<line class="bike-frame" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`;
  };
  const wheel = (a: number) => {
    const [wx, wy] = at3(a, side, BZ + 2.4);
    return `<circle class="bike-tire" cx="${f(wx)}" cy="${f(wy)}" r="2.35"/><circle class="hub" cx="${f(wx)}" cy="${f(wy)}" r=".45"/>`;
  };
  const [sx, sy] = at3(-1.2, side, BZ + 7.6);
  const [h0x, h0y] = at3(4.2, side - 1.5, BZ + 6.6);
  const [h1x, h1y] = at3(4.2, side + 1.5, BZ + 6.6);
  const [hx, hy] = at3(-0.2, side, BZ + 11.2);
  const ears = kitty
    ? [-1, 1]
        .map(
          (side) =>
            `<path class="cat" d="M${f(hx + side * 1.7)} ${f(hy - 0.6)}L${f(hx + side * 1.4)} ${f(hy - 3)}L${f(hx + side * 0.3)} ${f(hy - 1.6)}Z"/>`
        )
        .join("")
    : "";
  const rider = riding
    ? `<circle class="${kitty ? "cat" : "head"}" cx="${f(hx)}" cy="${f(hy)}" r="1.7"/>${ears}`
    : "";
  return (
    wheel(-4.8) +
    wheel(4.8) +
    seg(-4.8, 2.4, -0.6, 4.2) +
    seg(-0.6, 4.2, -1.4, 7.4) +
    seg(-4.8, 2.4, -1.4, 7.4) +
    seg(-0.6, 4.2, 3.6, 6.4) +
    seg(3.6, 6.4, 4.8, 2.4) +
    `<ellipse class="bike-seat" cx="${f(sx)}" cy="${f(sy)}" rx="1.7" ry=".5"/>` +
    `<line class="bike-frame" x1="${f(h0x)}" y1="${f(h0y)}" x2="${f(h1x)}" y2="${f(h1y)}"/>` +
    block(5.5, 7.4, 1.15, BZ + 4.8, 1.7, 0.4) +
    rider
  );
}

/** A bicycle riding a road: one sprite per straight run, each moved along
 *  its run by SMIL and shown only while it is on it, so the bike turns with
 *  the road. The whole trip takes `travel` seconds of every `period`. */
const rider = (pts: V3[], period: number, begin: number, travel: number) => {
  const runs = roadRuns(pts);
  const lengths = runs.map((run) =>
    run.pts
      .slice(1)
      .reduce(
        (sum, p, i) =>
          sum + Math.hypot(p[0] - run.pts[i][0], p[1] - run.pts[i][1]),
        0
      )
  );
  const total = lengths.reduce((a, b) => a + b, 0);
  let done = 0;
  return runs
    .map((run, i) => {
      const start = begin + (travel * done) / total;
      const share = (travel * lengths[i]) / total / period;
      done += lengths[i];
      const keys = `0;${share.toFixed(4)};1`;
      const motion = `<animateMotion path="${line(run.pts)}" dur="${period}s" begin="${start.toFixed(3)}s" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="${keys}"/>`;
      const fade = `<animate attributeName="opacity" dur="${period}s" begin="${start.toFixed(3)}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;${share.toFixed(4)};${(share + 0.003).toFixed(4)};1"/>`;
      return `<g class="parcel" opacity="0">${motion}${fade}<g class="topple" style="--tip:${run.dir[1] === "+" ? 75 : -75}deg;--delay:.05s"><g transform="translate(${-HW} ${-(HH + VIEW_Z - BZ)})">${motor(run.dir)}</g></g></g>`;
    })
    .join("");
};

const parcels = () =>
  rider(IN_ROAD, T, 0.3, 1.4) +
  OUT_ROADS.map((pts, i) => rider(pts, T * 3, OUT_AT + i * T, OUT_TRAVEL)).join(
    ""
  );

/** The cat's delivery runs, one per customer, started by clicking the cat on
 *  the store's roof: it rides from the store to the tower and on to a customer
 *  picked at random, where a heart pops up. Each straight run is its own SMIL
 *  animation chained off that destination's starter animation, which the page
 *  begins with beginElement(). */
const catGo = (to: number) => `atlas-cat-go-${to}`;
const CAT_ARRIVE = 1.9 + OUT_TRAVEL;
const catRide = () =>
  OUT_ROADS.map((outRoad, to) => {
    const legs = [
      { pts: IN_ROAD, start: 0, travel: 1.5 },
      { pts: outRoad, start: 1.9, travel: OUT_TRAVEL },
    ];
    const sprites = legs
      .flatMap(({ pts, start, travel }) => {
        const runs = roadRuns(pts);
        const lengths = runs.map((run) =>
          run.pts
            .slice(1)
            .reduce(
              (sum, q, i) =>
                sum + Math.hypot(q[0] - run.pts[i][0], q[1] - run.pts[i][1]),
              0
            )
        );
        const total = lengths.reduce((a, b) => a + b, 0);
        let done = 0;
        return runs.map((run, i) => {
          const at0 = start + (travel * done) / total;
          const dur = (travel * lengths[i]) / total;
          done += lengths[i];
          return { run, at0, dur };
        });
      })
      .map(({ run, at0, dur }) => {
        const begin = `${catGo(to)}.begin+${at0.toFixed(3)}s`;
        return `<g class="parcel kitty to-${to}" opacity="0">
          <animateMotion path="${line(run.pts)}" begin="${begin}" dur="${dur.toFixed(3)}s" calcMode="linear"/>
          <animate attributeName="opacity" begin="${begin}" dur="${dur.toFixed(3)}s" values="1;1"/>
          <g class="topple" style="--tip:${run.dir[1] === "+" ? 75 : -75}deg;--delay:.05s"><g transform="translate(${-HW} ${-(HH + VIEW_Z - BZ)})">${motor(run.dir, true, true)}</g></g>
        </g>`;
      })
      .join("");
    const [px, py, pz] = CUSTOMER_PINS[to];
    const [x, y] = P(px, py, pz + 8);
    const heart = `<path class="cat-heart to-${to}" style="animation-delay:${CAT_ARRIVE}s" d="M${f(x)} ${f(y + 2.6)}C${f(x - 4.4)} ${f(y - 0.4)} ${f(x - 2.4)} ${f(y - 3.6)} ${f(x)} ${f(y - 1.6)}C${f(x + 2.4)} ${f(y - 3.6)} ${f(x + 4.4)} ${f(y - 0.4)} ${f(x)} ${f(y + 2.6)}Z"/>`;
    return `<g opacity="0"><animate id="${catGo(to)}" attributeName="opacity" begin="indefinite" dur=".01s" values="0;0"/></g>${sprites}${heart}`;
  }).join("");

/* ---------- orders from the app ----------
 * Each delivery starts as an order tapped into the app: a bubble pops over
 * the customer and a packet flies along an arc to the store, landing just
 * before the store releases that order (customer i's goes out at i*T). */
const ORDER_FLIGHT = 1.2;
const CUSTOMER_PINS: V3[] = [
  [306, 32, BZ + 38],
  [307, 113, BZ + 42],
  [194, 194, BZ + 42],
];
const STORE_PIN: V3 = [49, 94, BZ + 28];
const orderArc = (from: V3) => {
  const [x0, y0] = P(...from);
  const [x1, y1] = P(...STORE_PIN);
  const lift = 0.28 * Math.hypot(x1 - x0, y1 - y0) + 10;
  return `M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2)} ${f(Math.min(y0, y1) - lift)} ${f(x1)} ${f(y1)}`;
};
const orders = () =>
  CUSTOMER_PINS.map((pin, i) => {
    const d = orderArc(pin);
    const begin = i * T - ORDER_FLIGHT - 0.05;
    const period = 3 * T;
    const share = ORDER_FLIGHT / period;
    const [bx, by] = P(...pin);
    const bubble = `<g class="order-bubble" style="transform-origin:${f(bx)}px ${f(by)}px;animation-delay:${(begin - 0.5).toFixed(2)}s">
      <rect class="bubble" x="${f(bx - 6)}" y="${f(by - 17)}" width="12" height="10" rx="2.5"/>
      <path class="bubble" d="M${f(bx - 1.5)} ${f(by - 7.2)}L${f(bx)} ${f(by - 4.5)}L${f(bx + 1.5)} ${f(by - 7.2)}"/>
      <rect class="bag" x="${f(bx - 2.6)}" y="${f(by - 13.6)}" width="5.2" height="4.6" rx=".8"/>
      <path class="bag-handle" d="M${f(bx - 1.3)} ${f(by - 13.6)}Q${f(bx)} ${f(by - 16)} ${f(bx + 1.3)} ${f(by - 13.6)}"/>
    </g>`;
    return `<path class="net" d="${d}"/>
      <path class="net-lit" d="${d}" style="animation-delay:${begin.toFixed(2)}s"/>
      ${bubble}
      <g class="packet" opacity="0">
        <animateMotion path="${d}" dur="${period}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1" keyTimes="0;${share.toFixed(4)};1" keySplines=".4 0 .6 1;0 0 1 1"/>
        <animate attributeName="opacity" dur="${period}s" begin="${begin.toFixed(2)}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;${share.toFixed(4)};${(share + 0.003).toFixed(4)};1"/>
        <circle class="packet-halo" r="4.5"/><circle class="packet-dot" r="2"/>
      </g>`;
  }).join("");

/** A paper plane that drifts over the city now and then, rising and dipping
 *  a little as it goes. */
const PLANE_PERIOD = 18;
const PLANE_TRAVEL = 8;
const flyer = () => {
  const route: V3[] = Array.from({ length: 41 }, (_, i) => [
    150 - i * 2,
    330 - i * 12,
    118 + 5 * Math.sin(i / 4),
  ]);
  const share = (PLANE_TRAVEL / PLANE_PERIOD).toFixed(4);
  return `<g class="flyer" opacity="0">
    <animateMotion path="${line(route)}" dur="${PLANE_PERIOD}s" begin="5s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${share};1"/>
    <animate attributeName="opacity" dur="${PLANE_PERIOD}s" begin="5s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.04;${(+share - 0.04).toFixed(4)};${share};1"/>
    <g class="dive">
    <path class="wing under" d="M7 0L-5 3.6L-2.6 .6Z"/>
    <path class="wing" d="M7 0L-5 -4L-2.6 .6Z"/>
    <path class="fold" d="M7 0L-2.6 .6"/>
    </g>
  </g>`;
};

/** Kites drifting above the village, each with a swaying sail and a ribbon tail. */
const kite = (route: V3[], sail: string, tail: string, period: number, begin: number) => {
  const share = (0.78).toFixed(4);
  return `<g class="kite-fly" opacity="0">
    <animateMotion path="${line(route)}" dur="${period}s" begin="${begin}s" repeatCount="indefinite" rotate="auto" calcMode="linear" keyPoints="0;1;1" keyTimes="0;${share};1"/>
    <animate attributeName="opacity" dur="${period}s" begin="${begin}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.05;${share};${(+share + 0.04).toFixed(4)};1"/>
    <g class="kite-sway">
      <path class="kite-sail" style="fill:${sail}" d="M0 -12L8.5 1L0 8L-8.5 1Z"/>
      <path class="kite-spine" d="M0 -12L0 8M-8.5 1L8.5 1"/>
      <path class="kite-tail" style="stroke:${tail}" d="M0 8q5 7-1 12q-6 6 2 13q7 6-1 12"/>
    </g>
  </g>`;
};

const drift = (x0: number, y0: number, x1: number, y1: number, z: number) =>
  Array.from({ length: 28 }, (_, i) => {
    const t = i / 27;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z + 7 * Math.sin(t * Math.PI * 2)] as V3;
  });

const kites = () =>
  kite(drift(20, 30, 340, 10, 155), "#e85d4c", "#f2c14e", 24, 0) +
  kite(drift(360, 70, 10, 150, 172), "#f2c14e", "#e85d4c", 28, -9) +
  kite(drift(60, 210, 320, 40, 148), "#3d9a6a", "#f4f0e6", 21, -15);

/** How a part collapses when a login fails: how far it drops, how far it tips
 *  and how long after the failure it goes. */
type Crash = { fall: number; tilt: number; delay: number };

/** A hoverable part: it lifts on hover and names itself in the tooltip. A
 *  transparent footprint keeps it hovered while it lifts off the floor. */
const part = (
  tip: string,
  [x, y, w, d]: [number, number, number, number],
  crash: Crash,
  body: string,
  stop = "",
  summary = ""
) =>
  `<g class="part" data-tip="${tip}"${summary ? ` data-summary="${summary}"` : ""}${stop ? ` data-stop="${stop}"` : ""}><g ${TOP(0, 0, BZ)} style="--delay:${crash.delay}s"><rect class="hit" x="${x}" y="${y}" width="${w}" height="${d}"/><circle class="dust" cx="${x + w / 2}" cy="${y + d / 2}" r="${Math.max(w, d) / 2 + 4}"/><circle class="dust late" cx="${x + w / 2}" cy="${y + d / 2}" r="${Math.max(w, d) / 2 + 4}"/></g><g class="lift" style="--fall:${crash.fall}px;--tilt:${crash.tilt}deg;--delay:${crash.delay}s">${body}</g></g>`;

// The store: a flat-roofed shop with a striped awning over its windows, a
// door that lights as an order is released and a dock door that lights as
// the vendor truck backs up to it, with pallets and drivers on its apron
const storeBody = () =>
  box(16, 66, BZ, 66, 50, 16, 2, "wood") +
  gable(16, 82, 66, 116, BZ + 16, 14, 3, "thatch") +
  `<g ${FRONT(16, 116, BZ + 16)}>
    <rect class="face recess" x="28" y="3" width="10" height="13" rx="1"/>
    <rect class="glass" x="8" y="5" width="14" height="8" rx="1"/>
    <rect class="glass" x="46" y="5" width="14" height="8" rx="1"/>
    <rect class="door lit" x="28" y="3" width="10" height="13" rx="1" ${at(0)}/>
  </g>
  ` +
  nameplate(49, 91, BZ + 36, "SEDIA") +
  `<g class="cat-g" data-tip="Kucing di warung Sedia">${cat(48, 91, BZ + 28)}</g>` +
  box(16, 116, BZ, 66, 12, 1.2, 1, "wood") +
  pallet(18, 120, [
    [0, 0, 0],
    [6, 0, 0],
  ]) +
  driver(70, 124, BZ + 1.2, "stretch", 2.2);

/** A cat in a purple shirt and helmet sitting at (x, y) on a roof at z,
 *  swishing its tail and blinking now and then. */
function cat(x: number, y: number, z: number) {
  const [cx, cy] = P(x, y, z);
  const hx = cx - 0.6;
  const hy = cy - 7.4;
  const ear = (side: number) =>
    `<path class="cat" d="M${f(hx + side * 1.9)} ${f(hy - 0.6)}L${f(hx + side * 1.5)} ${f(hy - 3.1)}L${f(hx + side * 0.3)} ${f(hy - 1.7)}Z"/>`;
  const eye = (dx: number) =>
    `<ellipse class="cat-eye" cx="${f(hx + dx)}" cy="${f(hy + 0.1)}" rx=".35" ry=".5"/>`;
  return `<ellipse class="tree-shadow" cx="${f(cx + 0.6)}" cy="${f(cy)}" rx="3.8" ry="1.4"/>
    <path class="cat-tail" style="transform-origin:${f(cx + 2.2)}px ${f(cy - 0.8)}px" d="M${f(cx + 2.2)} ${f(cy - 0.8)}q3.4 .2 3.2 -3.6"/>
    <ellipse class="cat" cx="${f(cx)}" cy="${f(cy - 3)}" rx="2.8" ry="3.3"/>
    <path class="cat-shirt" d="M${f(cx - 2.75)} ${f(cy - 3.6)}Q${f(cx)} ${f(cy - 6.6)} ${f(cx + 2.75)} ${f(cy - 3.6)}L${f(cx + 2.6)} ${f(cy - 1.6)}Q${f(cx)} ${f(cy - 0.6)} ${f(cx - 2.6)} ${f(cy - 1.6)}Z"/>
    <circle class="cat" cx="${f(hx)}" cy="${f(hy)}" r="2.1"/>
    ${ear(-1)}${ear(1)}
    <path class="cat-helmet" d="M${f(hx - 2.35)} ${f(hy - 0.1)}A2.35 2.35 0 0 1 ${f(hx + 2.35)} ${f(hy - 0.1)}Z"/>
    <line class="cat-visor" x1="${f(hx - 2.5)}" y1="${f(hy - 0.1)}" x2="${f(hx + 2.5)}" y2="${f(hy - 0.1)}"/>
    ${eye(-0.75)}${eye(0.75)}`;
}

/** A striped awning along x from x0 to x1, hung from the +y wall at height z
 *  and sloping down as it comes out. */
function awning(x0: number, x1: number, y: number, z: number) {
  const w = x1 - x0;
  let stripes = "";
  for (let i = 0; i * 3 < w; i += 2)
    stripes += `<rect class="stripe" x="${i * 3}" y="0" width="${Math.min(3, w - i * 3)}" height="5"/>`;
  return `<g ${plane([x0, y, z], [1, 0, 0], [0, 1, -0.5])}><rect class="face" x="0" y="0" width="${w}" height="5"/>${stripes}<rect class="awning-edge" x="0" y="0" width="${w}" height="5"/></g>`;
}

type Pose = "phone" | "sip" | "chat" | "stretch";

/** A driver in a vest and cap standing at (x, y) on a floor at z, each pose
 *  with its own idle loop: on the phone, sipping a coffee, chatting or
 *  stretching. */
function driver(x: number, y: number, z: number, pose: Pose, delay: number) {
  const [hx, hy] = P(x, y, z + 12.6);
  const [lx, ly] = P(x - 2.6, y, z + 9.4);
  const [rx, ry] = P(x + 2.6, y, z + 9.4);
  const time = `animation-delay:${delay}s`;
  const arm = (sx: number, sy: number, cls: string, extra = "") =>
    `<g class="${cls}" style="transform-origin:${f(sx)}px ${f(sy)}px;${time}">
      <line class="limb" x1="${f(sx)}" y1="${f(sy)}" x2="${f(sx)}" y2="${f(sy + 5.4)}"/>
      ${extra}
      <circle class="head" cx="${f(sx)}" cy="${f(sy + 6.1)}" r=".9"/>
    </g>`;
  const right =
    pose === "phone"
      ? arm(
          rx,
          ry,
          "phone-arm",
          `<rect class="screen" style="${time}" x="${f(rx - 1.1)}" y="${f(ry + 4.6)}" width="2.2" height="3" rx=".4"/>`
        )
      : pose === "sip"
        ? arm(
            rx,
            ry,
            "sip",
            `<rect class="cup" x="${f(rx - 0.9)}" y="${f(ry + 5.4)}" width="1.8" height="2.2" rx=".3"/>`
          )
        : pose === "chat"
          ? arm(rx, ry, "gesture")
          : arm(rx, ry, "stretch-r");
  return (
    box(x - 1.9, y - 0.8, z, 1.5, 1.6, 4.8, 0.7) +
    box(x + 0.4, y - 0.8, z, 1.5, 1.6, 4.8, 0.7) +
    arm(lx, ly, pose === "stretch" ? "stretch-l" : "rest-l") +
    `<g class="vest">${box(x - 2.4, y - 1.6, z + 4.8, 4.8, 3.2, 5.4, 1.6)}</g>` +
    `<g class="${pose === "chat" ? "nod" : ""}" style="${time}">
      <circle class="head" cx="${f(hx)}" cy="${f(hy)}" r="2.3"/>
      <path class="cap" d="M${f(hx - 2.4)} ${f(hy - 0.3)}A2.4 2.4 0 0 1 ${f(hx + 2.4)} ${f(hy - 0.3)}Z"/>
    </g>` +
    right
  );
}

/** The yard behind Sedia: parked bicycles, a hand cart, and people waiting. */
const fleetBody = () => {
  const z = BZ + 1.5;
  const bike = (bx: number, by: number) =>
    `<g transform="translate(${D(bx - CX, by - CY, 1.5)
      .map(f)
      .join(" ")})">${motor("y+", false)}</g>`;
  return (
    box(16, 20, BZ, 66, 47, 1.5, 3) +
    `<g ${TOP(0, 0, z)}>${[45, 55, 65, 75].map((lx) => `<line class="detail" x1="${lx}" y1="22" x2="${lx}" y2="40"/>`).join("")}</g>` +
    van(20, 28, z) +
    bike(50, 30) +
    driver(44, 41, z, "sip", 1.3) +
    bike(60, 30) +
    bike(70, 30) +
    driver(79, 26, z, "phone", 0.4) +
    driver(74, 42, z, "chat", 0.7)
  );
};

/** A wooden hand cart along x from (x, y): a box bed, two wheels, and handles behind. */
const van = (x: number, y: number, z: number) => {
  const bed = z + 2.2;
  const wheel = (wx: number) => {
    const [cx, cy] = P(wx, y + 8, z + 2.1);
    return `<circle class="bike-tire" cx="${f(cx)}" cy="${f(cy)}" r="2.7"/><circle class="hub" cx="${f(cx)}" cy="${f(cy)}" r=".5"/>`;
  };
  return (
    box(x, y, bed, 12, 8, 5, 0.8, "wood") +
    box(x - 5.2, y + 1.5, bed + 2.4, 5.2, 0.7, 0.7, 0.3, "wood") +
    box(x - 5.2, y + 5.6, bed + 2.4, 5.2, 0.7, 0.7, 0.3, "wood") +
    wheel(x + 3) +
    wheel(x + 9)
  );
};

/** The road out of the store, ending at the village gate instead of fading. */
const TRUCK_ROAD: V3[] = [
  [26, 348, BZ],
  [26, 138, BZ],
];
const truckRoad = () => {
  const d = path(TRUCK_ROAD);
  return `<path class="road-edge" ${d}/><path class="road" ${d}/><path class="lane" ${d}/>`;
};

/** A small wooden boat on the open water, clear of the shore. */
const boat = () => {
  const [x, y] = coastPoint(0.7, 1.42);
  return `<g class="boat" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-28)">
    <path class="boat-wake" d="M-20 9Q-6 14 8 9"/>
    <path class="boat-hull" d="M-18 3Q-16 11 0 12Q16 11 18 3Q8 6 0 6Q-8 6 -18 3Z"/>
    <path class="boat-deck" d="M-11 3L11 3L8 0.5L-8 0.5Z"/>
    <path class="boat-mast" d="M0.5 0.5L0.5 -16"/>
    <path class="boat-sail" d="M1 -15L1 -1L13 -3Z"/>
  </g>`;
};

/** A wooden hand cart facing +y around (CX, CY, BZ), handles toward -y. */
const truckSprite = () => {
  const wheel = (wy: number) => {
    const [cx, cy] = P(CX + 4, wy, BZ + 2.1);
    return `<circle class="bike-tire" cx="${f(cx)}" cy="${f(cy)}" r="2.7"/><circle class="hub" cx="${f(cx)}" cy="${f(cy)}" r=".5"/>`;
  };
  return (
    box(CX - 4, CY - 6, BZ + 2.2, 8, 11, 5, 0.8, "wood") +
    box(CX - 3, CY - 11.5, BZ + 4.4, 0.7, 5.5, 0.7, 0.3, "wood") +
    box(CX + 2.2, CY - 11.5, BZ + 4.4, 0.7, 5.5, 0.7, 0.3, "wood") +
    wheel(CY - 2) +
    wheel(CY + 3)
  );
};

/** The vendor truck backs up to the dock, waits while it is unloaded and
 *  drives off again, once every TRUCK_PERIOD. */
const truck = () => {
  const route = line([
    [26, 252, BZ],
    [26, 146, BZ],
  ]);
  const a = TRUCK_ARRIVE;
  return `<g class="truck-run" opacity="0">
    <animateMotion path="${route}" dur="${TRUCK_PERIOD}s" begin="0s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1;1;0;0" keyTimes="0;${a};.55;.8;1" keySplines="0 0 .35 1;0 0 1 1;.65 0 1 1;0 0 1 1"/>
    <animate attributeName="opacity" dur="${TRUCK_PERIOD}s" begin="0s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;.06;.72;.8;1"/>
    <g class="topple" style="--tip:70deg;--delay:.05s"><g transform="translate(${-HW} ${f(-(HH + VIEW_Z - BZ))})">${truckSprite()}</g></g>
  </g>`;
};

/** A pallet at (x, y) on the apron with cartons stacked on it, each given as
 *  [dx, dy, level]. */
function pallet(x: number, y: number, cartons: number[][]) {
  const z = BZ + 1.5;
  const deck = z + 1.2;
  const crate = (dx: number, dy: number, level: number) => {
    const cx = x + 0.5 + dx;
    const cy = y + 0.5 + dy;
    const cz = deck + level * 5;
    const side = (Math.round(cx) + level) % 2 ? 1 : -1;
    const fling = `--tx:${side * (7 + level * 6 + dx)}px;--ty:${10 + level * 4}px;--rot:${side * (55 + level * 50 + dx * 6)}deg`;
    return (
      `<g class="tumble" style="${fling}">` +
      box(cx, cy, cz, 5.5, 7.6, 5, 0.6) +
      `<g ${TOP(cx, cy, cz + 5)}><line class="tape" x1="2.75" y1="0" x2="2.75" y2="7.6"/></g></g>`
    );
  };
  return (
    `<g class="pallet">${box(x, y, z, 12, 8.6, 1.2, 0.6)}</g>` +
    `<g class="carton">${cartons.map(([dx, dy, l]) => crate(dx, dy, l)).join("")}</g>`
  );
}

// The control tower, airport style: a podium, an office with the nameplate,
// a slim shaft, then a flared glass cab with a catwalk, an operator inside and
// the dispatcher outside, under a roof with a turning radar and a beacon mast
const TOWER_C = [194, 96];
const CAB_Z = BZ + 68;
const ROOF_Z = BZ + 90;
const MAST_TOP = ROOF_Z + 15;

/** Screen points around the tower's axis at radius r and height z, for
 *  world angles a0..a1 (degrees). */
const ring = (r: number, z: number, a0: number, a1: number, n = 24) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + (a1 - a0) * (n ? i / n : 0)) * Math.PI) / 180;
    return P(TOWER_C[0] + r * Math.cos(a), TOWER_C[1] + r * Math.sin(a), z);
  });
const pts = (list: number[][]) =>
  list.map(([x, y]) => `${f(x)} ${f(y)}`).join("L");

const cab = () => {
  const z0 = CAB_Z + 2.5;
  const bottom = ring(16, z0, -45, 135);
  const top = ring(22, ROOF_Z, -45, 135);
  const mullions = [-20, 10, 40, 70, 100]
    .map((a) => {
      const [[bx, by]] = ring(16, z0, a, a, 0);
      const [[tx, ty]] = ring(22, ROOF_Z, a, a, 0);
      return `<line class="mullion" x1="${f(bx)}" y1="${f(by)}" x2="${f(tx)}" y2="${f(ty)}"/>`;
    })
    .join("");
  const [ohx, ohy] = P(189, 92, z0 + 12.6);
  const operator =
    `<g class="vest">${box(186.6, 90.4, z0 + 4.8, 4.8, 3.2, 5.4, 1.6)}</g>` +
    `<circle class="head" cx="${f(ohx)}" cy="${f(ohy)}" r="2.3"/>` +
    box(191, 98, z0, 9, 5, 5, 1) +
    `<g ${TOP(191, 98, z0 + 5)}><rect class="console lit" x="1" y="1" width="7" height="3" rx=".6" ${at(TOWER_AT)}/></g>`;
  const rail = ring(25.5, z0 + 3.6, -45, 135);
  const posts = [-30, 0, 30, 60, 90, 120]
    .map((a) => {
      const [[x0, y0]] = ring(25.5, z0, a, a, 0);
      const [[x1, y1]] = ring(25.5, z0 + 3.6, a, a, 0);
      return `<line class="rail" x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}"/>`;
    })
    .join("");
  return {
    inside:
      operator +
      `<path class="cab-glass" d="M${pts(bottom)}L${pts([...top].reverse())}Z"/>` +
      mullions,
    rail: `<path class="rail" d="M${pts(rail)}"/>${posts}`,
  };
};

/** A radar dish on a pedestal on the roof, turning (a flip across its
 *  axis), next to the beacon mast. */
const radar = () => {
  const [dx, dy] = P(208, 86, ROOF_Z + 8.5);
  return (
    box(206, 84, ROOF_Z + 2.5, 4, 4, 4, 2) +
    `<g class="radar" style="transform-origin:${f(dx)}px ${f(dy)}px">
      <path class="radar-dish" d="M${f(dx - 5.5)} ${f(dy - 3)}Q${f(dx)} ${f(dy + 5)} ${f(dx + 5.5)} ${f(dy - 3)}Z"/>
      <line class="rail" x1="${f(dx)}" y1="${f(dy + 1)}" x2="${f(dx)}" y2="${f(dy - 4)}"/>
    </g>`
  );
};

const towerBody = () =>
  box(158, 60, BZ, 72, 72, 3, 2, "wood") +
  [[164, 66], [164, 124], [222, 66], [222, 124]]
    .map(([x, y]) => box(x, y, BZ + 3, 3.2, 3.2, 20, 0.4, "wood"))
    .join("") +
  box(172, 74, BZ + 3, 44, 44, 14, 1.5, "wood") +
  gable(160, 228, 62, 130, BZ + 17, 12, 4, "thatch") +
  gable(176, 212, 76, 116, BZ + 29, 14, 2, "thatch") +
  nameplate(194, 96, BZ + 50, "STUDIO");

/** Arcs that ripple up from the beacon as the tower dispatches a courier. */
const signal = () => {
  const [bx, by] = P(TOWER_C[0], TOWER_C[1], MAST_TOP + 4);
  return [0, 1, 2]
    .map((k) => {
      const r = 4 + k * 3.5;
      return `<path class="signal" d="M${f(bx - r)} ${f(by)}A${r} ${r} 0 0 1 ${f(bx + r)} ${f(by)}" style="transform-origin:${f(bx)}px ${f(by)}px;animation-delay:${(OUT_AT - 0.15 + k * 0.12).toFixed(2)}s"/>`;
    })
    .join("");
};

/** The dispatcher on the cab's catwalk: legs, a vest, a head with a cap, one
 *  arm at the side and one holding a signal paddle. That arm swings toward the
 *  stops as each order goes out. */
const DISPATCHER = [207, 113];
const dispatcher = () => {
  const [x, y] = DISPATCHER;
  const z0 = CAB_Z + 2.5;
  const [hx, hy] = P(x, y, z0 + 12.6);
  const [rx, ry] = P(x + 2.6, y, z0 + 9.4);
  const [lx, ly] = P(x - 2.6, y, z0 + 9.4);
  return (
    box(x - 1.9, y - 0.8, z0, 1.5, 1.6, 4.8, 0.7) +
    box(x + 0.4, y - 0.8, z0, 1.5, 1.6, 4.8, 0.7) +
    `<line class="limb" x1="${f(lx)}" y1="${f(ly)}" x2="${f(lx - 0.6)}" y2="${f(ly + 5.4)}"/>` +
    `<g class="vest">${box(x - 2.4, y - 1.6, z0 + 4.8, 4.8, 3.2, 5.4, 1.6)}</g>` +
    `<circle class="head" cx="${f(hx)}" cy="${f(hy)}" r="2.3"/>` +
    `<path class="cap" d="M${f(hx - 2.4)} ${f(hy - 0.3)}A2.4 2.4 0 0 1 ${f(hx + 2.4)} ${f(hy - 0.3)}Z"/>` +
    `<g class="wave" style="transform-origin:${f(rx)}px ${f(ry)}px;animation-delay:${(TOWER_AT - 0.25).toFixed(2)}s">
      <line class="limb" x1="${f(rx)}" y1="${f(ry)}" x2="${f(rx)}" y2="${f(ry + 5.6)}"/>
      <line class="limb" x1="${f(rx)}" y1="${f(ry + 5.6)}" x2="${f(rx)}" y2="${f(ry + 8)}"/>
      <circle class="paddle" cx="${f(rx)}" cy="${f(ry + 9.6)}" r="2"/>
    </g>`
  );
};

const STOP_AT = (i: number) => OUT_AT + OUT_TRAVEL + i * T;

// Stop 1: a house, whose door lights when its parcel lands
const houseBody = () =>
  [[290, 18], [290, 42], [320, 18], [320, 42]]
    .map(([x, y]) => box(x, y, BZ, 2.4, 2.4, 8, 0.3, "wood"))
    .join("") +
  box(286, 14, BZ + 8, 40, 36, 2, 1, "wood") +
  box(288, 16, BZ + 10, 36, 28, 12, 1, "wood") +
  `<g ${FRONT(288, 44, BZ + 22)}>
    <rect class="face recess" x="6" y="2" width="8" height="10" rx="1"/>
    <rect class="glass" x="20" y="3" width="10" height="7" rx="1"/>
    <g class="lit r3" ${at(STOP_AT(0))}>
      <rect class="glass hot" x="6" y="2" width="8" height="10" rx="1"/>
      <rect class="glass hot" x="20" y="3" width="10" height="7" rx="1"/>
    </g>
  </g>` +
  gable(284, 328, 12, 46, BZ + 22, 16, 3, "thatch") +
  nameplate(306, 29, BZ + 44, "HOMA") +
  receiver();

/** The customer on the porch, who is handed a parcel and waves as the
 *  courier pulls up. */
const RECEIVER = [298, 55];
const receiver = () => {
  const [x, y] = RECEIVER;
  const z0 = BZ + 1.2;
  const [hx, hy] = P(x, y, z0 + 12.6);
  const [rx, ry] = P(x + 2.6, y, z0 + 9.4);
  const [lx, ly] = P(x - 2.6, y, z0 + 9.4);
  return (
    box(286, 50, BZ, 40, 9, 1.2, 2) +
    box(x - 1.9, y - 0.8, z0, 1.5, 1.6, 4.8, 0.7) +
    box(x + 0.4, y - 0.8, z0, 1.5, 1.6, 4.8, 0.7) +
    `<line class="limb" x1="${f(lx)}" y1="${f(ly)}" x2="${f(lx + 0.4)}" y2="${f(ly + 5)}"/>` +
    `<g class="shirt">${box(x - 2.4, y - 1.6, z0 + 4.8, 4.8, 3.2, 5.4, 1.6)}</g>` +
    `<g class="lit r3" ${at(STOP_AT(0))}><g class="carton">${box(x - 1.8, y + 1.6, z0 + 5.2, 3.6, 2.8, 2.8, 0.5)}</g></g>` +
    `<circle class="head" cx="${f(hx)}" cy="${f(hy)}" r="2.3"/>` +
    `<path class="hair" d="M${f(hx - 2.4)} ${f(hy - 0.1)}A2.4 2.4 0 0 1 ${f(hx + 2.4)} ${f(hy - 0.1)}Z"/>` +
    `<g class="greet" style="transform-origin:${f(rx)}px ${f(ry)}px;animation-delay:${STOP_AT(0).toFixed(2)}s">
      <line class="limb" x1="${f(rx)}" y1="${f(ry)}" x2="${f(rx)}" y2="${f(ry + 5.4)}"/>
      <circle class="head" cx="${f(rx)}" cy="${f(ry + 6.2)}" r="1"/>
    </g>`
  );
};

// Stop 2: a locker bank; one door lights when its parcel lands
const lockersBody = () =>
  box(292, 96, BZ, 30, 34, 2, 1, "wood") +
  [[296, 100], [296, 124], [316, 100], [316, 124]]
    .map(([x, y]) => box(x, y, BZ + 2, 2.2, 2.2, 14, 0.3, "wood"))
    .join("") +
  gable(290, 324, 94, 132, BZ + 16, 12, 2.5, "thatch") +
  nameplate(307, 113, BZ + 34, "BLOG");

// Stop 3: a map pin on a base; its head lights when its parcel lands
const pinBody = () =>
  box(180, 188, BZ, 3.5, 3.5, 18, 0.4, "wood") +
  box(204, 188, BZ, 3.5, 3.5, 18, 0.4, "wood") +
  gable(176, 212, 184, 196, BZ + 16, 10, 2, "thatch") +
  nameplate(194, 190, BZ + 32, "UNDANGAN") +
  `<g ${TOP(184, 184, BZ + 16)}>
    <circle class="pin-lit lit r3" cx="10" cy="8" r="2.4" ${at(STOP_AT(2))}/>
  </g>`;

// The tower goes first and the rest follow, each tipping its own way
const fleet = () =>
  part(
    "Fleet · drivers waiting for a trip",
    [16, 20, 66, 46],
    { fall: 12, tilt: -7, delay: 0.18 },
    fleetBody()
  );
const store = () =>
  part(
    "Sedia · warung dan kasir",
    [16, 66, 66, 70],
    { fall: 12, tilt: -7, delay: 0.18 },
    storeBody(),
    "sedia",
    "Kasir dan manajemen warung: stok, pembelian dari supplier, dan untung rugi."
  );
const tower = () =>
  part(
    "helloibe Studio",
    [158, 60, 72, 72],
    { fall: 10, tilt: 16, delay: 0 },
    towerBody(),
    "studio",
    "helloibe membangun dari nol, dan paling betah di ruang hijau di tepi sungai."
  );
const house = () =>
  part(
    "Homa · rumah keluarga",
    [286, 14, 40, 45],
    { fall: 14, tilt: 10, delay: 0.3 },
    houseBody(),
    "homa",
    "Home assistant keluarga: catat keuangan bareng, plus bot Telegram."
  );
const lockers = () =>
  part(
    "Pondok Blog",
    [292, 96, 30, 34],
    { fall: 12, tilt: -13, delay: 0.24 },
    lockersBody(),
    "blog",
    "Catatan dan seri cerita, di pondok tepi sungai."
  );
const pin = () =>
  part(
    "Undangan Digital",
    [178, 178, 32, 32],
    { fall: 8, tilt: 32, delay: 0.12 },
    pinBody(),
    "undangan",
    "Katalog template undangan pernikahan yang bisa dipilih dan dikustomisasi."
  );

const edgeHouse = (
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  rise: number,
  label: string
) =>
  box(x, y, BZ, w, d, h, 1.2, "wood") +
  gable(x, x + w, y, y + d, BZ + h, rise, 2, "thatch") +
  nameplate(x + w / 2, y + d / 2, BZ + h + rise + 5, label);

const mushola = () =>
  part(
    "Mushola",
    [-28, 226, 24, 20],
    { fall: 10, tilt: -8, delay: 0.22 },
    edgeHouse(-28, 226, 24, 20, 13, 11, "MUSHOLA"),
    "mushola",
    "Langgar kecil di tepi jalan masuk desa, tempat singgah sebentar."
  );
const balai = () =>
  part(
    "Balai Desa",
    [48, 214, 44, 34],
    { fall: 12, tilt: 8, delay: 0.16 },
    edgeHouse(48, 214, 44, 34, 14, 12, "BALAI"),
    "balai",
    "Tempat warga berkumpul di pintu masuk desa. Rapat dan pengumuman ada di sini."
  );
const rumahSawah = () =>
  part(
    "Rumah Sawah",
    [52, 292, 30, 22],
    { fall: 11, tilt: -6, delay: 0.28 },
    edgeHouse(52, 292, 30, 22, 11, 9, "SAWAH"),
    "sawah",
    "Rumah paling ujung. Halaman belakangnya sawah, dan jalan di depannya berhenti di gapura."
  );

/* ---------- the Atlas easter egg ----------
 * The whole city shrinks into a disc and rises, and a giant kneels up from
 * below to hold it over his head. The city's layers scale about the tower's
 * foot, the floor is cut to a hard-edged disc there, and the giant (its own
 * layer behind the floor) draws the disc's rim over his palms. */
const EGG_SCALE = 0.5;
const EGG_LIFT = 175;
/** The tower's foot in the viewBox, which the city shrinks toward. */
const DISC_Y = HH + VIEW_Z;
/** The floor disc's radii, as shares of the layer's width and height: an
 *  iso circle, so ry is rx times tan 30°. */
const DISC_RX = 0.38;
const DISC_RY = (DISC_RX * 2 * HW * Math.tan(Math.PI / 6)) / (2 * HH);
/** How far the parts bob, as a share of the window width. */
const BOB = 0.0083;
const pct = (n: number) => `${(n * 100).toFixed(3)}%`;

/** A four-pointed sparkle centred on (x, y). */
const star = (x: number, y: number, r: number) => {
  const k = r * 0.24;
  return `M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z`;
};

const giant = () => {
  const cx = HW;
  const cy = DISC_Y - EGG_LIFT;
  const rx = DISC_RX * 2 * HW * EGG_SCALE;
  const ry = DISC_RY * 2 * HH * EGG_SCALE;
  const rim = 12;
  const limb = (d: string, w: number, cls = "g-skin") =>
    `<path class="g-out" stroke-width="${w + 1.6}" d="${d}"/><path class="${cls}" stroke-width="${w}" d="${d}"/>`;
  const body = `<g transform="translate(${cx} ${f(cy + ry + rim)})">
    ${limb("M22 190L52 262", 30)}
    ${limb("M-22 190L-70 214L-64 280", 28)}
    ${limb("M-58 72L-112 24L-82 -2", 24)}
    ${limb("M58 72L112 24L82 -2", 24)}
    <ellipse class="g-body" cx="-82" cy="-2" rx="13" ry="8"/>
    <ellipse class="g-body" cx="82" cy="-2" rx="13" ry="8"/>
    <rect class="g-body" x="-11" y="38" width="22" height="26" rx="6"/>
    <path class="g-body" d="M-62 66Q-82 92 -56 122Q-38 146 -30 158L30 158Q38 146 56 122Q82 92 62 66Q0 48 -62 66Z"/>
    <circle class="g-body" cx="-60" cy="74" r="15"/>
    <circle class="g-body" cx="60" cy="74" r="15"/>
    <path class="g-line" d="M-48 88Q-24 106 -3 92M3 92Q24 106 48 88M0 102V146M-14 118H14M-12 132H12"/>
    ${limb("M-50 70L32 152", 13, "g-cloth")}
    <path class="g-toga" d="M-38 146L38 146L50 202Q0 218 -50 202Z"/>
    <path class="g-line" d="M-20 152L-26 206M8 152L10 210M30 150L40 204"/>
    <circle class="g-body" cx="0" cy="26" r="20"/>
    <path class="g-hair" d="M-20 24Q-17 3 0 4Q17 3 20 24Q11 13 0 15Q-11 13 -20 24Z"/>
    <path class="g-hair" d="M-17 33Q0 68 17 33Q9 45 0 45Q-9 45 -17 33Z"/>
    <path class="g-face" d="M-13 19L-4 22M13 19L4 22M-7 38Q0 43 7 38"/>
    <ellipse class="g-eye" cx="-8" cy="28" rx="2" ry="2.6"/>
    <ellipse class="g-eye g-wink" cx="8" cy="28" rx="2" ry="2.6"/>
    <path class="g-spark" d="${star(25, 15, 8)}"/>
    <path class="g-spark late" d="${star(34, 4, 4.5)}"/>
    <path class="g-spark later" d="${star(17, 2, 3.5)}"/>
  </g>`;
  const arc = (y: number, sweep: number) =>
    `A${f(rx)} ${f(ry)} 0 0 ${sweep} ${f(cx + (sweep ? -rx : rx))} ${f(y)}`;
  const plate =
    `<path class="g-soil" d="M${f(cx - rx)} ${f(cy)}${arc(cy, 0)}L${f(cx + rx)} ${f(cy + rim)}${arc(cy + rim, 1)}Z"/>` +
    `<path class="g-strata" d="M${f(cx - rx)} ${f(cy + rim / 2)}${arc(cy + rim / 2, 0)}"/>` +
    `<ellipse class="g-plate" cx="${cx}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"/>`;
  return body + plate;
};

/* Light theme from a slate ramp and the app's primary green. There is no
   glow: lit parts are flat brand green. The parts bob as one (see useLayers),
   their shadows easing in step below. */
const CSS = `
.atlas-fig {
  --t: ${T}s;
  --float: 6s;
  --ink-100: #f1f5f9;
  --ink-200: #e2e8f0;
  --ink-300: #cbd5e1;
  --ink-500: #64748b;
  --ink-700: #334155;
  --line: color-mix(in oklab, var(--ink-500) 70%, white);
  --detail: var(--ink-300);
  --body: var(--ink-100);
  --deck: color-mix(in oklab, var(--ink-100) 30%, white);
  --recess: var(--ink-200);
  --glass: color-mix(in oklab, var(--ink-200) 60%, white);
  --ink: color-mix(in oklab, var(--primary) 75%, black);
  --ink-hi: color-mix(in oklab, var(--primary) 75%, black);
  --accent: var(--primary);
  --accent-ink: color-mix(in oklab, var(--primary) 40%, black);
  --accent-soft: color-mix(in oklab, var(--primary) 14%, white);
}
.atlas-fig text { font-family: var(--font-geist-mono), ui-monospace, monospace; font-weight: 600; }
.atlas-fig .face { fill: var(--body); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .face.top { fill: var(--deck); }
.atlas-fig .face.recess { fill: var(--recess); }
.atlas-fig .detail { fill: none; stroke: var(--detail); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .label { fill: var(--ink); }
.atlas-fig .label.hi { fill: var(--ink-hi); }
.atlas-fig .glass { fill: var(--glass); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .glass.hot { fill: var(--accent-soft); stroke: var(--accent); }
.atlas-fig .scr { fill: var(--accent-ink); }
.atlas-fig .door { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .beacon { fill: var(--accent); animation: atlas-blink 2.4s steps(1) infinite; }
.atlas-fig .band { fill: var(--accent); }
.atlas-fig .ring-lit { fill: none; stroke: var(--accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
.atlas-fig .pin-lit { fill: var(--accent); }
.atlas-fig .cab-glass { fill: color-mix(in oklab, var(--accent-soft) 55%, transparent); stroke: var(--accent); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .mullion { stroke: var(--accent); stroke-width: 1; vector-effect: non-scaling-stroke; opacity: .6; }
.atlas-fig .rail { fill: none; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linecap: round; }
.atlas-fig .console { fill: var(--accent); }
.atlas-fig .radar { animation: atlas-radar 3s ease-in-out infinite; }
.atlas-fig .radar-dish { fill: var(--deck); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .sea { fill: #16556c; }
.atlas-fig .shore { fill: #0e3344; }
.atlas-fig .land { fill: #e7f2d4; stroke: #16485c; stroke-width: 2.5; }
.atlas-fig .sea-wave { fill: none; stroke: rgb(255 255 255 / 0.38); stroke-width: 1.4; stroke-linecap: round; }
.atlas-fig .shore-tree { fill: #6f9458; }
.atlas-fig .shore-tree.hi { fill: #a3c484; }
.atlas-fig .kite-sail { stroke: #3f2a1a; stroke-width: .8; stroke-linejoin: round; }
.atlas-fig .kite-spine { fill: none; stroke: #3f2a1a; stroke-width: .8; stroke-linecap: round; }
.atlas-fig .kite-tail { fill: none; stroke-width: 1.15; stroke-linecap: round; }
.atlas-fig .kite-sway { transform-box: fill-box; transform-origin: 50% 40%; animation: atlas-kite 3.2s ease-in-out infinite; }
.atlas-fig .sawah .face { fill: #c5d98a; stroke: #7d9a52; }
.atlas-fig .sawah .face.top { fill: #d7e7a4; }
.atlas-fig .boat { animation: atlas-boat 16s ease-in-out infinite; }
.atlas-fig .boat-hull { fill: #c4894a; stroke: #6b4423; stroke-width: 1; stroke-linejoin: round; }
.atlas-fig .boat-deck { fill: #f3e2c8; stroke: #6b4423; stroke-width: .8; stroke-linejoin: round; }
.atlas-fig .boat-mast { fill: none; stroke: #5c3a22; stroke-width: 1.3; stroke-linecap: round; }
.atlas-fig .boat-sail { fill: #fffaf3; stroke: #6b4423; stroke-width: .8; stroke-linejoin: round; }
.atlas-fig .boat-wake { fill: none; stroke: rgb(255 255 255 / 0.55); stroke-width: 1.2; stroke-linecap: round; }
.atlas-fig .fence-rail { fill: none; stroke: #7a5232; stroke-width: 1.4; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.atlas-fig .nameplate rect { fill: #fffaf3; stroke: #7a5232; stroke-width: 1.25; }
.atlas-fig .nameplate text { fill: #3f2a1a; font-family: Nunito, Quicksand, sans-serif; font-weight: 800; }
.atlas-fig .grid { stroke: var(--detail); stroke-width: 1; opacity: .55; vector-effect: non-scaling-stroke; }
.atlas-fig .block { fill: var(--deck); stroke: var(--detail); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .wire { fill: none; stroke: var(--line); stroke-width: 1; stroke-dasharray: 3 4; vector-effect: non-scaling-stroke; }
.atlas-fig .ping { fill: none; stroke: var(--accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; transform-box: fill-box; transform-origin: center; opacity: 0;
  animation: atlas-ping var(--t) ease-out infinite; }
.atlas-fig .road-edge { fill: none; stroke: var(--line); stroke-width: 12; stroke-linejoin: round; stroke-linecap: round; }
.atlas-fig .road { fill: none; stroke: var(--deck); stroke-width: 10.6; stroke-linejoin: round; stroke-linecap: round; }
.atlas-fig .lane { fill: none; stroke: var(--detail); stroke-width: 1; stroke-dasharray: 4 4; vector-effect: non-scaling-stroke; }
.atlas-fig .face.roof { fill: color-mix(in oklab, var(--deck) 70%, var(--recess)); }
.atlas-fig .parcel .face { fill: var(--deck); stroke: var(--accent); }
.atlas-fig .parcel .face.top { fill: var(--accent-soft); }
.atlas-fig .parcel .cargo .face { fill: var(--accent-soft); stroke: var(--accent); }
.atlas-fig .parcel .cargo .face.top { fill: var(--accent); }
.atlas-fig .rider-body .face { fill: var(--ink-300); stroke: var(--line); }
.atlas-fig .helmet { fill: var(--accent); stroke: var(--accent-ink); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .bar { stroke: var(--ink-700); stroke-width: 1.2; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.atlas-fig .wheel { fill: var(--ink-700); }
.atlas-fig .vest .face { fill: var(--accent-soft); stroke: var(--accent); }
.atlas-fig .vest .face.top { fill: var(--accent); }
.atlas-fig .head { fill: #f5dcc8; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .cap { fill: var(--accent); stroke: var(--accent-ink); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .limb { stroke: var(--ink-500); stroke-width: 1.7; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.atlas-fig .paddle { fill: var(--accent); stroke: var(--accent-ink); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .wave { transform: rotate(-20deg); animation: atlas-wave var(--t) ease-in-out infinite; }
.atlas-fig .hub { fill: var(--ink-300); }
.atlas-fig .par-parts { animation: none; }
.atlas-fig[data-scene="error"] .par-parts { animation-play-state: paused; }
.atlas-fig[data-idle], .atlas-fig[data-idle] * { animation-play-state: paused !important; }
.atlas-fig[data-lite] :is(.walker, .flyer, .kite-fly, .packet, .order-bubble) { display: none; }
.atlas-fig[data-lite] :is(.shadow, .radar, .sip, .gesture, .nod, .stretch-r, .stretch-l, .screen, .cat-tail, .cat-eye, .net-lit) { animation: none; }
.atlas-fig .cat-g { cursor: pointer; transform-box: fill-box; transform-origin: 50% 100%; transition: opacity .2s; }
.atlas-fig .cat-g.hop { animation: atlas-hop .35s ease-out; }
.atlas-fig[data-egg^="cat"] .cat-g { opacity: 0; }
.atlas-fig .kitty { visibility: hidden; }
.atlas-fig[data-egg="cat-0"] .kitty.to-0, .atlas-fig[data-egg="cat-1"] .kitty.to-1, .atlas-fig[data-egg="cat-2"] .kitty.to-2 { visibility: visible; }
.atlas-fig .kitty .rider-body .face { fill: color-mix(in oklab, #a855f7 45%, white); stroke: #7e22ce; }
.atlas-fig .kitty .helmet { fill: #a855f7; stroke: #6b21a8; }
.atlas-fig .cat-heart { fill: #f43f5e; stroke: #be123c; stroke-width: .8; vector-effect: non-scaling-stroke; opacity: 0; transform-box: fill-box; transform-origin: 50% 100%; }
.atlas-fig[data-egg="cat-0"] .cat-heart.to-0, .atlas-fig[data-egg="cat-1"] .cat-heart.to-1, .atlas-fig[data-egg="cat-2"] .cat-heart.to-2 { animation: atlas-heart 1.6s ease-out both; }
.atlas-fig .atlas-giant { opacity: 0; translate: 0 24%; pointer-events: none;
  transition: opacity .4s, translate .9s cubic-bezier(.5, 0, .75, 0); }
.atlas-fig[data-egg="atlas"] .atlas-giant { opacity: 1; translate: 0 0;
  transition: opacity .3s .45s, translate 1s cubic-bezier(.2, 1.2, .35, 1) .45s; }
.atlas-fig :is(.par-floor, .par-parts) > svg:not(.atlas-giant) { transform-origin: 50% ${pct(DISC_Y / (2 * HH))};
  transition: scale 1.1s cubic-bezier(.6, 0, .2, 1) .35s, translate 1.1s cubic-bezier(.6, 0, .2, 1) .35s; }
.atlas-fig[data-egg="atlas"] :is(.par-floor, .par-parts) > svg:not(.atlas-giant) { scale: ${EGG_SCALE}; translate: 0 -${pct(EGG_LIFT / (2 * HH))}; transition-delay: 0s; }
.atlas-fig[data-egg="atlas"] .par-floor > svg:not(.atlas-giant) {
  mask-image: radial-gradient(ellipse ${pct(DISC_RX)} ${pct(DISC_RY)} at 50% ${pct(DISC_Y / (2 * HH))}, #000 99.4%, transparent 100%); }
.atlas-fig .g-out { fill: none; stroke: var(--line); stroke-linecap: round; stroke-linejoin: round; }
.atlas-fig .g-skin { fill: none; stroke: #f5dcc8; stroke-linecap: round; stroke-linejoin: round; }
.atlas-fig .g-cloth { fill: none; stroke: #f8f1e3; stroke-linecap: round; }
.atlas-fig .g-body { fill: #f5dcc8; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .g-toga { fill: #f8f1e3; stroke: #b39a72; stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .g-line { fill: none; stroke: #d9b39a; stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linecap: round; }
.atlas-fig .g-hair { fill: #cbd5e1; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .g-eye { fill: var(--ink-700); stroke: none; transform-box: fill-box; transform-origin: center; }
.atlas-fig[data-egg="atlas"] .g-wink { animation: atlas-wink .45s ease-in-out 2s both; }
.atlas-fig .g-spark { fill: #facc15; stroke: #ca8a04; stroke-width: .8; vector-effect: non-scaling-stroke; stroke-linejoin: round; opacity: 0; transform-box: fill-box; transform-origin: center; }
.atlas-fig[data-egg="atlas"] .g-spark { animation: atlas-cling .8s ease-out 2.15s both; }
.atlas-fig[data-egg="atlas"] .g-spark.late { animation-delay: 2.3s; }
.atlas-fig[data-egg="atlas"] .g-spark.later { animation-delay: 2.42s; }
.atlas-fig .net { fill: none; stroke: var(--detail); stroke-width: 1; stroke-dasharray: 2 4; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.atlas-fig .net-lit { fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-dasharray: 5 4; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0;
  animation: atlas-net calc(var(--t) * 3) linear infinite; }
.atlas-fig .order-bubble { opacity: 0; animation: atlas-order calc(var(--t) * 3) ease-out infinite; }
.atlas-fig .bubble { fill: #fff; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .bag { fill: var(--accent); }
.atlas-fig .bag-handle { fill: none; stroke: var(--accent-ink); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .packet-dot { fill: var(--accent); stroke: #fff; stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .packet-halo { fill: var(--accent); opacity: .25; }
.atlas-fig[data-scene="error"] :is(.net-lit, .order-bubble, .packet) { visibility: hidden; }
.atlas-fig[data-scene="success"] .net-lit { animation: none; opacity: .9; }
.atlas-fig .g-face { fill: none; stroke: var(--ink-500); stroke-width: 1.2; vector-effect: non-scaling-stroke; stroke-linecap: round; }
.atlas-fig .g-soil { fill: #eadfc9; stroke: #b39a72; stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .g-strata { fill: none; stroke: #cdb894; stroke-width: 1; stroke-dasharray: 5 4; vector-effect: non-scaling-stroke; }
.atlas-fig .g-plate { fill: var(--deck); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .cat { fill: #fed7aa; stroke: #c2410c; stroke-width: .8; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .cat-shirt { fill: color-mix(in oklab, #a855f7 45%, white); stroke: #7e22ce; stroke-width: .8; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .cat-helmet { fill: #a855f7; stroke: #6b21a8; stroke-width: .8; vector-effect: non-scaling-stroke; }
.atlas-fig .cat-visor { stroke: #6b21a8; stroke-width: 1.2; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.atlas-fig .cat-tail { fill: none; stroke: #f59e0b; stroke-width: 1.1; stroke-linecap: round; animation: atlas-tail 2.4s ease-in-out infinite alternate; }
.atlas-fig .cat-eye { fill: var(--ink-700); stroke: none; transform-box: fill-box; transform-origin: center; animation: atlas-eye 4.5s linear infinite; }
.atlas-fig[data-scene="error"] :is(.cat-tail, .cat-eye) { animation-play-state: paused; }
.atlas-fig .stripe { fill: color-mix(in oklab, var(--primary) 30%, white); }
.atlas-fig .awning-edge { fill: none; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .truck .face { fill: #fff; }
.atlas-fig .cab .face { fill: color-mix(in oklab, #f59e0b 26%, white); stroke: color-mix(in oklab, #b45309 55%, white); }
.atlas-fig .signal { fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0; animation: atlas-signal var(--t) ease-out infinite; }
.atlas-fig .rest-l { transform: rotate(10deg); }
.atlas-fig .phone-arm { transform: rotate(-150deg); }
.atlas-fig .screen { fill: var(--accent); stroke: var(--accent-ink); stroke-width: .6; vector-effect: non-scaling-stroke; animation: atlas-blink 1.6s steps(1) infinite; }
.atlas-fig .sip { transform: rotate(-15deg); animation: atlas-sip 5s ease-in-out infinite; }
.atlas-fig .cup { fill: #efe2c8; stroke: #a8906a; stroke-width: .6; vector-effect: non-scaling-stroke; }
.atlas-fig .gesture { animation: atlas-gesture 1.8s ease-in-out infinite alternate; }
.atlas-fig .nod { animation: atlas-nod 1.2s ease-in-out infinite alternate; }
.atlas-fig .stretch-r { transform: rotate(-10deg); animation: atlas-stretch-r 7s ease-in-out infinite; }
.atlas-fig .stretch-l { transform: rotate(10deg); animation: atlas-stretch-l 7s ease-in-out infinite; }
.atlas-fig[data-scene="error"] .signal { animation: none; opacity: 0; }
.atlas-fig[data-scene="error"] :is(.sip, .gesture, .nod, .stretch-r, .stretch-l, .screen) { animation-play-state: paused; }
.atlas-fig .stride { transform-box: fill-box; transform-origin: 50% 0; animation: atlas-stride .6s ease-in-out infinite alternate; }
.atlas-fig .stride.alt { animation-direction: alternate-reverse; }
.atlas-fig .walker-shirt .face { stroke: var(--line); }
.atlas-fig .tone-a .face { fill: color-mix(in oklab, #f97316 22%, white); }
.atlas-fig .tone-b .face { fill: color-mix(in oklab, #a855f7 18%, white); }
.atlas-fig .tone-c .face { fill: color-mix(in oklab, #38bdf8 22%, white); }
.atlas-fig .tone-d .face { fill: color-mix(in oklab, #f43f5e 18%, white); }

.atlas-fig .town .face { stroke: color-mix(in oklab, var(--line) 60%, white); }
.atlas-fig .town .pane { fill: var(--recess); }
.atlas-fig .shirt .face { fill: color-mix(in oklab, #38bdf8 22%, white); stroke: color-mix(in oklab, #0284c7 60%, white); }
.atlas-fig .hair { fill: var(--ink-700); }
.atlas-fig .greet { transform: rotate(-10deg); animation: atlas-greet calc(var(--t) * 3) ease-in-out infinite; }
.atlas-fig[data-scene="error"] .greet { animation: none; transform: rotate(0deg); }
.atlas-fig[data-scene="success"] .greet { animation: none; transform: rotate(-150deg); }
.atlas-fig .wing { fill: #fff; stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
.atlas-fig .wing.under { fill: var(--recess); }
.atlas-fig .fold { fill: none; stroke: var(--accent); stroke-width: 1; vector-effect: non-scaling-stroke; }

.atlas-fig .topple { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .4s ease-out; }
.atlas-fig[data-scene="error"] .topple { transform: rotate(var(--tip)); transition: transform .45s cubic-bezier(.55, -.3, .75, .6) var(--delay); }
.atlas-fig .dive { transform-box: fill-box; transform-origin: center; transition: transform .4s ease-out; }
.atlas-fig[data-scene="error"] .dive { transform: translate(18px, 64px) rotate(65deg); transition: transform 1.1s cubic-bezier(.5, 0, .9, .6) .1s; }
.atlas-fig .tumble { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .5s ease-out; }
.atlas-fig[data-scene="error"] .tumble { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); transition: transform .6s cubic-bezier(.4, -.4, .7, .7) .3s; }
.atlas-fig .dust { fill: var(--ink-300); opacity: 0; transform-box: fill-box; transform-origin: center; pointer-events: none; }
.atlas-fig[data-scene="error"] .dust { animation: atlas-dust .9s ease-out calc(var(--delay) + .4s) both; }
.atlas-fig[data-scene="error"] .dust.late { animation-duration: 1.4s; animation-delay: calc(var(--delay) + .55s); }
.atlas-fig[data-scene="error"] .par-parts svg, .atlas-fig[data-scene="error"] .par-floor { animation: atlas-shake .5s linear .35s; }
.atlas-fig .bulb { fill: var(--glass); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; transition: fill .3s; }
.atlas-fig .lamp-halo { fill: var(--accent); opacity: 0; transition: opacity .3s; }
.atlas-fig .lamp-pool { fill: var(--accent); opacity: 0; transition: opacity .3s; }
.atlas-fig[data-scene="submitting"] .bulb, .atlas-fig[data-scene="success"] .bulb { fill: var(--accent); stroke: var(--accent-ink); }
.atlas-fig[data-scene="submitting"] .lamp-halo, .atlas-fig[data-scene="success"] .lamp-halo { opacity: .3; }
.atlas-fig[data-scene="submitting"] .lamp-pool, .atlas-fig[data-scene="success"] .lamp-pool { opacity: .16; }
.atlas-fig .carton .face { fill: #efe2c8; stroke: #b39a72; }
.atlas-fig .carton .face.top { fill: #f6eddb; }
.atlas-fig .tape { stroke: #c8ae84; stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .pallet .face { fill: #dcc7a1; stroke: #a8906a; }
.atlas-fig .bench .face { fill: #e3cfac; stroke: #a8906a; }
.atlas-fig .bench .face.top { fill: #eedfc4; }
.atlas-fig .sitter .face { fill: var(--accent-soft); stroke: var(--accent); }
.atlas-fig .park { fill: color-mix(in oklab, var(--primary) 8%, white); stroke: var(--detail); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .canopy { fill: color-mix(in oklab, var(--primary) 18%, white); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .canopy-hi { fill: #fff; opacity: .7; }
.atlas-fig .tree-shadow { fill: var(--ink-700); opacity: .07; }
.atlas-fig .water { fill: color-mix(in oklab, #38bdf8 22%, white); stroke: var(--line); stroke-width: 1; vector-effect: non-scaling-stroke; }
.atlas-fig .shadow { fill: url(#atlas-shade); transform-box: fill-box; transform-origin: center; }
.atlas-fig .part { pointer-events: auto; }
.atlas-fig .hit { fill: transparent; stroke: none; pointer-events: all; }
.atlas-fig .lift { transform-box: fill-box; transform-origin: 50% 100%; transition: transform .5s cubic-bezier(.2, 1.4, .4, 1); }
.atlas-fig .part:hover .lift { transform: translateY(-4px); }
.atlas-fig[data-scene="error"] .lift, .atlas-fig[data-scene="error"] .part:hover .lift {
  transform: translateY(var(--fall)) rotate(var(--tilt));
  transition: transform .55s cubic-bezier(.55, -.35, .75, .6) var(--delay); }
.atlas-fig .part:hover .face, .atlas-fig .part:hover .glass { stroke: var(--accent); }
.atlas-fig .pin-err { fill: var(--destructive); opacity: 0; }
.atlas-fig[data-scene="submitting"] {
  --accent: #eab308;
  --accent-ink: #a16207;
  --accent-soft: color-mix(in oklab, #eab308 18%, white);
  --ink: #a16207;
  --ink-hi: #a16207;
}
.atlas-fig[data-scene="submitting"] .radar { animation-duration: 1.2s; }
.atlas-fig[data-scene="submitting"] .beacon { animation-duration: .5s; }
.atlas-fig[data-scene="submitting"] .ping { animation-duration: 1.2s; }
.atlas-fig[data-scene="submitting"] .wave { animation-duration: 1.2s; }
.atlas-fig[data-scene="submitting"] .ring-lit { animation: none; opacity: 1; }
.atlas-fig[data-scene="error"] .beacon { fill: var(--destructive); animation: none; }
.atlas-fig[data-scene="error"] .radar-dish { stroke: var(--destructive); }
.atlas-fig[data-scene="error"] .pin-err { opacity: 1; }
.atlas-fig[data-scene="error"] .radar, .atlas-fig[data-scene="error"] .shadow, .atlas-fig[data-scene="error"] .stride { animation-play-state: paused; }
.atlas-fig[data-scene="error"] .ping, .atlas-fig[data-scene="error"] .lit { animation: none; opacity: 0; }
.atlas-fig[data-scene="error"] .wave { animation: none; transform: rotate(0deg); }
.atlas-fig[data-scene="success"] .wave { animation: none; transform: rotate(-150deg); }
.atlas-fig[data-scene="success"] .beacon { animation: none; }
.atlas-fig[data-scene="success"] .lit { animation: none; opacity: 1; }
.atlas-fig .lit { opacity: 0; animation: atlas-on var(--t) linear infinite; }
.atlas-fig .lit.r3 { animation-duration: calc(var(--t) * 3); }
@keyframes atlas-on { 0% { opacity: 0; } 3%, 36% { opacity: 1; } 46%, 100% { opacity: 0; } }
@keyframes atlas-ping { 0% { transform: scale(.7); opacity: .8; } 70%, 100% { transform: scale(2); opacity: 0; } }
@keyframes atlas-wave { 0%, 55%, 100% { transform: rotate(-20deg); } 10% { transform: rotate(-135deg); } 20% { transform: rotate(-100deg); } 30% { transform: rotate(-135deg); } 42% { transform: rotate(-20deg); } }
@keyframes atlas-greet { 0%, 26%, 100% { transform: rotate(-10deg); } 4%, 12%, 20% { transform: rotate(-150deg); } 8%, 16% { transform: rotate(-115deg); } }
@keyframes atlas-stride { from { transform: rotate(-18deg); } to { transform: rotate(18deg); } }
@keyframes atlas-dust { 0% { opacity: .5; transform: scale(.6); } 100% { opacity: 0; transform: scale(1.8); } }
@keyframes atlas-shake { 0%, 100% { translate: 0 0; } 15% { translate: -5px 3px; } 30% { translate: 4px -3px; } 45% { translate: -3px 2px; } 60% { translate: 3px 1px; } 80% { translate: -1px -1px; } }
@keyframes atlas-signal { 0% { opacity: 0; transform: scale(.5); } 6% { opacity: 1; } 30%, 100% { opacity: 0; transform: scale(1.4); } }
@keyframes atlas-sip { 0%, 55%, 100% { transform: rotate(-15deg); } 15%, 40% { transform: rotate(-145deg); } }
@keyframes atlas-gesture { from { transform: rotate(-25deg); } to { transform: rotate(-75deg); } }
@keyframes atlas-nod { from { transform: translateY(0); } to { transform: translateY(.7px); } }
@keyframes atlas-stretch-r { 0%, 60%, 100% { transform: rotate(-10deg); } 15%, 45% { transform: rotate(-170deg); } }
@keyframes atlas-stretch-l { 0%, 60%, 100% { transform: rotate(10deg); } 15%, 45% { transform: rotate(170deg); } }
@keyframes atlas-tail { from { transform: rotate(-22deg); } to { transform: rotate(16deg); } }
@keyframes atlas-eye { 0%, 90%, 100% { transform: scaleY(1); } 94% { transform: scaleY(.1); } }
@keyframes atlas-hop { 40% { transform: translateY(-3px); } }
@keyframes atlas-heart { 0% { opacity: 0; transform: translateY(2px) scale(.4); } 25% { opacity: 1; transform: translateY(-2px) scale(1.1); } 70% { opacity: 1; transform: translateY(-5px) scale(1); } 100% { opacity: 0; transform: translateY(-9px) scale(1); } }
@keyframes atlas-wink { 0%, 100% { transform: scaleY(1); } 45%, 60% { transform: scaleY(.12); } }
@keyframes atlas-cling { 0% { opacity: 0; transform: scale(0) rotate(0deg); } 35% { opacity: 1; transform: scale(1.25) rotate(45deg); } 100% { opacity: 0; transform: scale(.7) rotate(110deg); } }
@keyframes atlas-net { 0% { opacity: 0; } 1%, 10% { opacity: .9; } 14%, 100% { opacity: 0; } }
@keyframes atlas-order { 0% { opacity: 0; transform: scale(.4); } 2% { opacity: 1; transform: scale(1.08); } 4%, 12% { opacity: 1; transform: scale(1); } 16%, 100% { opacity: 0; transform: scale(1); } }
@keyframes atlas-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -${(BOB * 100).toFixed(2)}vw; } }
@keyframes atlas-radar { 0%, 100% { transform: scaleX(1); } 50% { transform: scaleX(-1); } }
@keyframes atlas-kite { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(14deg) translateY(-2px); } }
@keyframes atlas-boat { 0%, 100% { translate: 0 0; } 50% { translate: 14px -6px; } }
@keyframes atlas-blink { 50% { opacity: .25; } }
@keyframes atlas-shade { 50% { transform: scale(.9); opacity: .55; } }
@media (prefers-reduced-motion: reduce) {
  .atlas-fig .ping, .atlas-fig .radar, .atlas-fig .beacon, .atlas-fig .shadow, .atlas-fig .wave, .atlas-fig .greet, .atlas-fig .signal,
  .atlas-fig .screen, .atlas-fig .sip, .atlas-fig .gesture, .atlas-fig .nod, .atlas-fig .stretch-r, .atlas-fig .stretch-l, .atlas-fig .cat-tail, .atlas-fig .cat-eye, .atlas-fig .boat { animation: none; }
  .atlas-fig .truck-run { display: none; }
  .atlas-fig .flyer, .atlas-fig .kite-fly, .atlas-fig .walker, .atlas-fig .packet, .atlas-fig .order-bubble { display: none; }
  .atlas-fig .net-lit, .atlas-fig .g-spark, .atlas-fig .g-wink { animation: none; }
  .atlas-fig .lit { animation: none; opacity: 1; }
  .atlas-fig .parcel { display: none; }
  .atlas-fig .par-parts { animation: none; }
  .atlas-fig .lift, .atlas-fig .topple, .atlas-fig .tumble, .atlas-fig .dive { transition: none; }
  .atlas-fig[data-scene="error"] .lift, .atlas-fig[data-scene="error"] .part:hover .lift,
  .atlas-fig[data-scene="error"] .topple, .atlas-fig[data-scene="error"] .tumble, .atlas-fig[data-scene="error"] .dive { transform: none; }
  .atlas-fig[data-scene="error"] .dust, .atlas-fig[data-scene="error"] .par-parts svg, .atlas-fig[data-scene="error"] .par-floor { animation: none; }
}
.atlas-fig .face.wood { fill: #d4a574; stroke: #7a5232; }
.atlas-fig .face.top.wood { fill: #e8c9a0; }
.atlas-fig .face.thatch { fill: #c47a32; stroke: #7a4518; }
.atlas-fig .face.top.thatch { fill: #d4924a; }
.atlas-fig .face.roof.thatch { fill: #9a5a22; }
.atlas-fig .town .face.wood { fill: #e6d0ae; }
.atlas-fig .town .face.top.wood { fill: #f3e2c8; }
.atlas-fig .town .face.thatch { fill: #d7a36a; }
.atlas-fig .town .face.top.thatch { fill: #e4bc84; }
.atlas-fig .town .face.roof.thatch { fill: #c48a4e; }
.atlas-fig .bike-tire { fill: none; stroke: #3f3f46; stroke-width: 1.15; vector-effect: non-scaling-stroke; }
.atlas-fig .bike-frame { fill: none; stroke: #7a5232; stroke-width: 1.15; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.atlas-fig .bike-seat { fill: #5c4030; }
.atlas-fig .part { cursor: pointer; }
.atlas-fig .walker { cursor: grab; }
.atlas-fig .walker-hit { fill: transparent; }
`;

// Three layers share one viewBox: the still floor (with the stylesheet), the
// shadows and pings, and the floating parts.
const SVG_BASE = `<style>${CSS}</style>` + floorBase();

const SVG_GIANT = giant();

const SVG_FX =
  `<defs>
    <radialGradient id="atlas-shade">
      <stop offset="0" style="stop-color: var(--ink-700); stop-opacity: .2"/>
      <stop offset="1" style="stop-color: var(--ink-700); stop-opacity: 0"/>
    </radialGradient>
  </defs>` +
  floorFx();

/** Chrome rasterises SVG text at its font size in user units and then scales
 *  the bitmap, so 5-unit labels on a skewed face come out blocky. Writing each
 *  label 10x larger and scaling it back down makes it draw from a large glyph. */
const TEXT_SCALE = 10;
const crispText = (svg: string) =>
  svg.replace(/<text\b([^>]*)>/g, (_, attrs: string) => {
    const scaled = attrs.replace(
      /\b(x|y|font-size|letter-spacing)="([-\d.]+)"/g,
      (_m: string, name: string, value: string) =>
        `${name}="${+value * TEXT_SCALE}"`
    );
    return `<text${scaled} transform="scale(${1 / TEXT_SCALE})">`;
  });

const footprintDepth = (x: number, y: number, w: number, d: number) => x + w / 2 + y + d / 2;

const SVG_PARTS = crispText(
    roads() +
    truckRoad() +
    [
      ...TOWN.map((b) => ({ depth: footprintDepth(b[0], b[1], b[2], b[3]), svg: building(b) })),
      { depth: footprintDepth(16, 20, 50, 26), svg: fleet() },
      { depth: footprintDepth(16, 66, 50, 4), svg: store() },
      { depth: footprintDepth(158, 60, 72, 72), svg: tower() },
      { depth: footprintDepth(286, 14, 40, 45), svg: house() },
      { depth: footprintDepth(292, 96, 30, 34), svg: lockers() },
      { depth: footprintDepth(178, 178, 32, 32), svg: pin() },
      { depth: footprintDepth(-28, 226, 24, 20), svg: mushola() },
      { depth: footprintDepth(48, 214, 44, 34), svg: balai() },
      { depth: footprintDepth(52, 292, 30, 22), svg: rumahSawah() },
    ]
      .sort((a, b) => a.depth - b.depth)
      .map((item) => item.svg)
      .join("") +
    LAMPS.map(lamp).join("") +
    truck() +
    parcels() +
    orders() +
    catRide() +
    walkers() +
    flyer() +
    kites()
  );

const LAYER =
  "absolute top-1/2 left-1/2 w-[220%] max-w-none -translate-x-1/2 -translate-y-1/2 will-change-transform";

/** How much wider than the figure's box the layers are drawn. */
const ZOOM = 2.2;

/** The layers' height over their width, from the viewBox. */
const ASPECT = HH / HW;

/** Leaves the shared scene idle once the figure is gone. */

export { SVG_BASE, SVG_GIANT, SVG_FX, SVG_PARTS, VIEWBOX, ZOOM, ASPECT };
