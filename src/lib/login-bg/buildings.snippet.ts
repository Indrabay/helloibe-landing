const storeBody = () =>
  box(16, 66, BZ, 66, 50, 16, 2, "wood") +
  gable(16, 82, 66, 116, BZ + 16, 14, 3, "thatch") +
  `<g ${FRONT(16, 116, BZ + 16)}>
    <rect class="face recess" x="28" y="3" width="10" height="13" rx="1"/>
    <rect class="glass" x="8" y="5" width="14" height="8" rx="1"/>
    <rect class="glass" x="46" y="5" width="14" height="8" rx="1"/>
    <rect class="door lit" x="28" y="3" width="10" height="13" rx="1" ${at(0)}/>
  </g>
  <g ${SIDE(82, 116, BZ + 16)}>
    <text class="label hi" x="8" y="9" font-size="6" letter-spacing="1.1">SEDIA</text>
  </g>` +
  `<g class="cat-g" data-tip="Kucing di warung Sedia">${cat(48, 91, BZ + 28)}</g>` +
  box(16, 116, BZ, 66, 12, 1.2, 1, "wood") +
  pallet(18, 120, [
    [0, 0, 0],
    [6, 0, 0],
  ]) +
  driver(70, 124, BZ + 1.2, "stretch", 2.2);

const towerBody = () =>
  box(158, 60, BZ, 72, 72, 3, 2, "wood") +
  [[164, 66], [164, 124], [222, 66], [222, 124]]
    .map(([x, y]) => box(x, y, BZ + 3, 3.2, 3.2, 20, 0.4, "wood"))
    .join("") +
  box(172, 74, BZ + 3, 44, 44, 14, 1.5, "wood") +
  gable(160, 228, 62, 130, BZ + 17, 12, 4, "thatch") +
  gable(176, 212, 76, 116, BZ + 29, 14, 2, "thatch") +
  `<g ${FRONT(172, 118, BZ + 17)}>
    <text class="label hi" x="22" y="8" font-size="5" letter-spacing=".8" text-anchor="middle">STUDIO</text>
  </g>`;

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
  `<g ${SIDE(326, 46, BZ + 22)}>
    <text class="label hi" x="4" y="8" font-size="4.4" letter-spacing=".5">HOMA</text>
  </g>` +
  receiver();

const lockersBody = () =>
  box(292, 96, BZ, 30, 34, 2, 1, "wood") +
  [[296, 100], [296, 124], [316, 100], [316, 124]]
    .map(([x, y]) => box(x, y, BZ + 2, 2.2, 2.2, 14, 0.3, "wood"))
    .join("") +
  gable(290, 324, 94, 132, BZ + 16, 12, 2.5, "thatch") +
  `<g ${FRONT(292, 130, BZ + 16)}>
    <text class="label hi" x="15" y="5.5" font-size="4.2" letter-spacing=".4" text-anchor="middle">BLOG</text>
  </g>`;

const pinBody = () =>
  box(180, 188, BZ, 3.5, 3.5, 18, 0.4, "wood") +
  box(204, 188, BZ, 3.5, 3.5, 18, 0.4, "wood") +
  gable(176, 212, 184, 196, BZ + 16, 10, 2, "thatch") +
  `<g ${FRONT(176, 196, BZ + 16)}>
    <text class="label hi" x="18" y="5" font-size="2.7" letter-spacing=".15" text-anchor="middle">UNDANGAN</text>
  </g>` +
  `<g ${TOP(184, 184, BZ + 16)}>
    <circle class="pin-lit lit r3" cx="10" cy="8" r="2.4" ${at(STOP_AT(2))}/>
  </g>`;
