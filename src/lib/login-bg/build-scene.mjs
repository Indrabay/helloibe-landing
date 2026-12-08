import { readFileSync, writeFileSync } from "node:fs";

const atlas = readFileSync(
  "/Users/ibe/Documents/tms-frontend/src/components/custom/atlas-figure.tsx",
  "utf8"
);
const start = atlas.indexOf("const C = Math.cos");
const end = atlas.indexOf("function useResetSceneOnUnmount");
if (start < 0 || end < 0) throw new Error("could not slice the atlas figure");
let src = atlas.slice(start, end);

const snippet = readFileSync(
  new URL("./buildings.snippet.ts", import.meta.url),
  "utf8"
);
const names = ["storeBody", "towerBody", "houseBody", "lockersBody", "pinBody"];
const grab = (name) => {
  const from = snippet.indexOf(`const ${name} = () =>`);
  const next = names[names.indexOf(name) + 1];
  const to = next ? snippet.indexOf(`const ${next} = () =>`) : snippet.length;
  if (from < 0 || to < 0) throw new Error(`missing ${name}`);
  return snippet.slice(from, to).trim();
};

const replaceFn = (name, following) => {
  const from = src.indexOf(`const ${name} = () =>`);
  const to = src.indexOf(following, from);
  if (from < 0 || to < 0) throw new Error(`anchor ${name} / ${following}`);
  src = src.slice(0, from) + grab(name) + "\n\n" + src.slice(to);
};

replaceFn("storeBody", "/** A cat in a purple");
replaceFn("towerBody", "/** Arcs that ripple");
replaceFn("houseBody", "/** The customer on the porch");
replaceFn("lockersBody", "// Stop 3:");
replaceFn("pinBody", "// The tower goes first");

src = src.replace(
  `function box(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  r = 3
) {`,
  `function box(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  r = 3,
  tone = ""
) {`
);

src = src.replace(
  `  return (
    \`<path class="face" d="\${line(wall)}Z"/>\` +
    \`<path class="face top" d="\${line(ring.map(([a, b]) => [a, b, z1]))}Z"/>\`
  );`,
  `  const wallCls = tone ? \`face \${tone}\` : "face";
  const topCls = tone ? \`face top \${tone}\` : "face top";
  return (
    \`<path class="\${wallCls}" d="\${line(wall)}Z"/>\` +
    \`<path class="\${topCls}" d="\${line(ring.map(([a, b]) => [a, b, z1]))}Z"/>\`
  );`
);

src = src.replace(
  `function gable(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  rise: number,
  o = 3
) {`,
  `function gable(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z: number,
  rise: number,
  o = 3,
  tone = ""
) {`
);

src = src.replace(
  `      "face top"
    ) +
    poly(
      [
        [x1, y0, z],
        [x1, y1, z],
        [x1, ym, ridge],
      ],
      "face"
    ) +
    poly(
      [
        [x0 - o, ym, ridge],
        [x1 + o, ym, ridge],
        [x1 + o, y1 + o, z],
        [x0 - o, y1 + o, z],
      ],
      "face roof"
    )`,
  `      tone ? \`face top \${tone}\` : "face top"
    ) +
    poly(
      [
        [x1, y0, z],
        [x1, y1, z],
        [x1, ym, ridge],
      ],
      tone ? \`face \${tone}\` : "face"
    ) +
    poly(
      [
        [x0 - o, ym, ridge],
        [x1 + o, ym, ridge],
        [x1 + o, y1 + o, z],
        [x0 - o, y1 + o, z],
      ],
      tone ? \`face roof \${tone}\` : "face roof"
    )`
);

src = src.replace(
  `const building = ([x, y, w, d, h]: number[]) => {
  const top = FLOOR + h;
  const roof =
    h >= 16
      ? box(x + 3, y + 3, top, 5, 5, 5, 2.5)
      : w * d >= 400
        ? box(x + 4, y + 3, top, 6, 4, 2, 1)
        : "";
  return \`<g class="town">\${box(x, y, FLOOR, w, d, h, 1.5)}
    <g \${FRONT(x, y + d, top)}>\${windows(w, h)}</g>
    <g \${SIDE(x + w, y + d, top)}>\${windows(d, h)}</g>
    \${roof}</g>\`;
};`,
  `const building = ([x, y, w, d, h]: number[]) => {
  const top = FLOOR + h;
  return \`<g class="town">\${box(x, y, FLOOR, w, d, h, 1.5, "wood")}
    <g \${FRONT(x, y + d, top)}>\${windows(w, h)}</g>
    <g \${SIDE(x + w, y + d, top)}>\${windows(d, h)}</g>
    \${gable(x, x + w, y, y + d, top, Math.min(10, h * 0.55), 1.2, "thatch")}</g>\`;
};`
);

const tips = [
  ["Store · orders are released here", "Sedia · warung dan kasir"],
  ["Atlas · carries every order (and more)", "helloibe Studio"],
  ["Customer 01 · home delivery", "Homa · rumah keluarga"],
  ["Customer 02 · locker pickup", "Pondok Blog"],
  ["Customer 03 · drop point", "Undangan Digital"],
];
for (const [from, to] of tips) {
  if (!src.includes(from)) throw new Error(`tip missing: ${from}`);
  src = src.replace(from, to);
}

const cssHook =
  ".atlas-fig[data-scene=\"error\"] .dust, .atlas-fig[data-scene=\"error\"] .par-parts svg, .atlas-fig[data-scene=\"error\"] .par-floor { animation: none; }\n}";
if (!src.includes(cssHook)) throw new Error("css hook missing");
src = src.replace(
  cssHook,
  `${cssHook}
.atlas-fig .face.wood { fill: #d4a574; stroke: #7a5232; }
.atlas-fig .face.top.wood { fill: #e8c9a0; }
.atlas-fig .face.thatch { fill: #c47a32; stroke: #7a4518; }
.atlas-fig .face.top.thatch { fill: #d4924a; }
.atlas-fig .face.roof.thatch { fill: #9a5a22; }
.atlas-fig .town .face.wood { fill: #e6d0ae; }
.atlas-fig .town .face.top.wood { fill: #f3e2c8; }
.atlas-fig .town .face.thatch { fill: #d7a36a; }
.atlas-fig .town .face.top.thatch { fill: #e4bc84; }
.atlas-fig .town .face.roof.thatch { fill: #c48a4e; }`
);

src += `
export { SVG_BASE, SVG_GIANT, SVG_FX, SVG_PARTS, VIEWBOX, ZOOM, ASPECT };
`;

writeFileSync(new URL("./scene.ts", import.meta.url), src);
console.log("wrote scene.ts", src.length);
