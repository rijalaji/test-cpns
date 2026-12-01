type Corner = "tl" | "tr" | "br" | "bl";
type Direction = "up" | "right" | "down" | "left";
type MatShape =
  | "tri"
  | "diamond"
  | "hex"
  | "star"
  | "cross"
  | "trefoil"
  | "flower"
  | "bean";

function frameSvg(inner: string, size = 90): string {
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="${size - 6}" height="${size - 6}" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
    ${inner}
  </svg>`;
}

/** Single-box option SVG for tiu-7 (clock hand + corner dots). */
export function tiu7OptionSvg(hand: Direction, dots: Corner[]): string {
  const handCoords: Record<Direction, [number, number]> = {
    up: [45, 22],
    right: [68, 45],
    down: [45, 68],
    left: [22, 45],
  };
  const dotCoords: Record<Corner, [number, number]> = {
    tl: [18, 18],
    tr: [72, 18],
    br: [72, 72],
    bl: [18, 72],
  };
  const [hx, hy] = handCoords[hand];
  const dotMarkup = dots
    .map((c) => {
      const [dx, dy] = dotCoords[c];
      return `<circle cx="${dx}" cy="${dy}" r="4" fill="#1677ff"/>`;
    })
    .join("");

  return frameSvg(`
    <circle cx="45" cy="45" r="23" fill="none" stroke="#1e293b" stroke-width="2"/>
    <line x1="45" y1="45" x2="${hx}" y2="${hy}" stroke="#1677ff" stroke-width="3.2" stroke-linecap="round"/>
    ${dotMarkup}
  `);
}

/** Consistent-style geometric shape option SVG for tiu-8. */
export function tiu8OptionSvg(
  shape: "square" | "rect" | "triangle" | "rhombus" | "parallelogram"
): string {
  const fill = "#e6f4ff";
  const stroke = "#1677ff";
  const shapes: Record<typeof shape, string> = {
    square: `<rect x="22" y="22" width="46" height="46" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`,
    rect: `<rect x="14" y="28" width="62" height="34" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`,
    triangle: `<polygon points="45,18 72,68 18,68" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`,
    rhombus: `<polygon points="45,16 72,45 45,74 18,45" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`,
    parallelogram: `<polygon points="28,26 74,26 62,64 16,64" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`,
  };
  return frameSvg(shapes[shape]);
}

function drawShape(
  type: MatShape,
  cx: number,
  cy: number,
  r: number,
  filled: boolean
): string {
  const fill = filled ? "#111827" : "#ffffff";
  const stroke = "#111827";
  const sw = 1.8;

  switch (type) {
    case "tri": {
      const p1 = `${cx},${cy - r}`;
      const p2 = `${cx + r * 0.92},${cy + r * 0.78}`;
      const p3 = `${cx - r * 0.92},${cy + r * 0.78}`;
      return `<polygon points="${p1} ${p2} ${p3}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "diamond": {
      const p = `${cx},${cy - r} ${cx + r * 0.85},${cy} ${cx},${cy + r} ${cx - r * 0.85},${cy}`;
      return `<polygon points="${p}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "hex": {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "star": {
      const pts: string[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI / 6) * i - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.48;
        pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`);
      }
      return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "cross": {
      const t = r * 0.36;
      const d = `M${cx - t},${cy - r} H${cx + t} V${cy - t} H${cx + r} V${cy + t} H${cx + t} V${cy + r} H${cx - t} V${cy + t} H${cx - r} V${cy - t} H${cx - t} Z`;
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "trefoil": {
      const d = `M${cx},${cy - r * 0.9} C${cx + r * 0.5},${cy - r * 0.9} ${cx + r * 0.45},${cy - r * 0.2} ${cx + r * 0.15},${cy - r * 0.1} C${cx + r * 0.8},${cy - r * 0.1} ${cx + r * 0.95},${cy + r * 0.65} ${cx + r * 0.35},${cy + r * 0.8} C${cx + r * 0.05},${cy + r * 0.85} ${cx},${cy + r * 0.4} ${cx},${cy + r * 0.35} C${cx},${cy + r * 0.4} ${cx - r * 0.05},${cy + r * 0.85} ${cx - r * 0.35},${cy + r * 0.8} C${cx - r * 0.95},${cy + r * 0.65} ${cx - r * 0.8},${cy - r * 0.1} ${cx - r * 0.15},${cy - r * 0.1} C${cx - r * 0.45},${cy - r * 0.2} ${cx - r * 0.5},${cy - r * 0.9} ${cx},${cy - r * 0.9} Z`;
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "flower": {
      const d = `M${cx},${cy - r} L${cx + r * 0.28},${cy - r * 0.32} L${cx + r * 0.95},${cy - r * 0.3} L${cx + r * 0.42},${cy + r * 0.14} L${cx + r * 0.62},${cy + r * 0.82} L${cx},${cy + r * 0.42} L${cx - r * 0.62},${cy + r * 0.82} L${cx - r * 0.42},${cy + r * 0.14} L${cx - r * 0.95},${cy - r * 0.3} L${cx - r * 0.28},${cy - r * 0.32} Z`;
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
    case "bean": {
      return `<ellipse cx="${cx}" cy="${cy}" rx="${(r * 0.68).toFixed(1)}" ry="${(r * 0.95).toFixed(1)}" transform="rotate(-25 ${cx} ${cy})" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
    }
  }
}

/** Options for PDF No. 60 (Ketidaksamaan ukuran bangun tumpang tindih). */
export function pdf60OptionSvg(variant: "A" | "B" | "C" | "D" | "E"): string {
  switch (variant) {
    case "A":
      return frameSvg(
        drawShape("hex", 38, 42, 23, false) + drawShape("diamond", 62, 56, 12, true)
      );
    case "B":
      return frameSvg(
        drawShape("star", 50, 50, 24, false) + drawShape("tri", 30, 32, 12, true)
      );
    case "C":
      return frameSvg(
        drawShape("bean", 42, 48, 25, false) + drawShape("star", 60, 30, 12, true)
      );
    case "D":
      return frameSvg(
        drawShape("diamond", 50, 44, 25, false) + drawShape("hex", 30, 58, 12, true)
      );
    case "E":
      return frameSvg(
        drawShape("tri", 31, 30, 15, false) + drawShape("hex", 53, 55, 24, true)
      );
  }
}

/** Options for PDF No. 61 (Ketidaksamaan posisi titik terhadap garis sudut). */
export function pdf61OptionSvg(
  lineCorner: Corner,
  dotCorner: Corner,
  squareCorner: Corner
): string {
  const lineMap: Record<Corner, string> = {
    tl: `<line x1="14" y1="36" x2="36" y2="14" stroke="#111827" stroke-width="2.2"/>`,
    tr: `<line x1="54" y1="14" x2="76" y2="36" stroke="#111827" stroke-width="2.2"/>`,
    br: `<line x1="76" y1="54" x2="54" y2="76" stroke="#111827" stroke-width="2.2"/>`,
    bl: `<line x1="14" y1="54" x2="36" y2="76" stroke="#111827" stroke-width="2.2"/>`,
  };
  const pos: Record<Corner, [number, number]> = {
    tl: [26, 26],
    tr: [64, 26],
    br: [64, 64],
    bl: [26, 64],
  };
  const [dx, dy] = pos[dotCorner];
  const [sx, sy] = pos[squareCorner];

  return frameSvg(`
    <rect x="14" y="14" width="62" height="62" fill="none" stroke="#111827" stroke-width="1.8"/>
    ${lineMap[lineCorner]}
    <circle cx="${dx}" cy="${dy}" r="5.5" fill="#111827"/>
    <rect x="${sx - 5.5}" y="${sy - 5.5}" width="11" height="11" fill="#111827"/>
  `);
}

function drawTShape(cx: number, cy: number, angleDeg: number): string {
  return `<g transform="translate(${cx},${cy}) rotate(${angleDeg})">
    <rect x="-15" y="-12" width="30" height="8" rx="1" fill="#111827"/>
    <rect x="-4" y="-4" width="8" height="18" rx="1" fill="#111827"/>
    <circle cx="-10" cy="-8" r="2.2" fill="#ffffff"/>
  </g>`;
}

function drawLShape(cx: number, cy: number): string {
  return `<g transform="translate(${cx},${cy})">
    <rect x="-14" y="-14" width="9" height="28" rx="1" fill="#111827"/>
    <rect x="-14" y="5" width="26" height="9" rx="1" fill="#111827"/>
    <circle cx="6" cy="9.5" r="2.2" fill="#ffffff"/>
  </g>`;
}

function pdf62Inner(
  shape: "T" | "L",
  angle: number,
  num: number,
  starFilled: boolean
): string {
  const topLeft = shape === "T" ? drawTShape(30, 28, angle) : drawLShape(30, 28);
  const label = `<text x="27" y="72" text-anchor="middle" font-size="19" font-weight="700" fill="#111827">${num}</text>`;
  const star = drawShape("star", 65, 62, 16, starFilled);
  return topLeft + label + star;
}

export function pdf62PromptSvg(): string {
  const boxes = [
    pdf62Inner("T", 0, 2, false),
    pdf62Inner("T", -90, 4, true),
    pdf62Inner("T", -180, 7, false),
    pdf62Inner("T", -270, 11, true),
  ];
  const cellSvgs = boxes
    .map(
      (inner, i) =>
        `<g transform="translate(${i * 94}, 0)">
          <rect x="3" y="3" width="84" height="84" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
          ${inner}
        </g>`
    )
    .join("");
  const qBox = `<g transform="translate(376, 0)">
    <rect x="3" y="3" width="84" height="84" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="#475569">?</text>
  </g>`;
  return `<svg viewBox="0 0 466 90" width="100%" height="90" xmlns="http://www.w3.org/2000/svg">${cellSvgs}${qBox}</svg>`;
}

export function pdf62OptionSvg(
  shape: "T" | "L",
  angle: number,
  num: number,
  starFilled: boolean
): string {
  return frameSvg(pdf62Inner(shape, angle, num, starFilled));
}

function pdf63Inner(
  dx: number,
  dy: number,
  hexScale = 1,
  hexOffsetY = 0,
  marker: "diamond" | "triangle" = "diamond"
): string {
  const cx = 45;
  const cy = 47 + hexOffsetY;
  const rx = 28 * hexScale;
  const ry = 17 * hexScale;
  const hexPts = `${cx - rx},${cy} ${cx - rx * 0.5},${cy - ry} ${cx + rx * 0.5},${cy - ry} ${cx + rx},${cy} ${cx + rx * 0.5},${cy + ry} ${cx - rx * 0.5},${cy + ry}`;
  const hex = `<polygon points="${hexPts}" fill="#ffffff" stroke="#111827" stroke-width="2"/>`;
  const mk =
    marker === "diamond"
      ? drawShape("diamond", dx, dy, 10, true)
      : drawShape("tri", dx, dy, 11, true);
  return hex + mk;
}

export function pdf63PromptSvg(): string {
  const boxes = [
    pdf63Inner(23, 23),
    pdf63Inner(29, 36),
    pdf63Inner(45, 47),
    pdf63Inner(61, 58),
  ];
  const cellSvgs = boxes
    .map(
      (inner, i) =>
        `<g transform="translate(${i * 94}, 0)">
          <rect x="3" y="3" width="84" height="84" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
          ${inner}
        </g>`
    )
    .join("");
  const qBox = `<g transform="translate(376, 0)">
    <rect x="3" y="3" width="84" height="84" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="#475569">?</text>
  </g>`;
  return `<svg viewBox="0 0 466 90" width="100%" height="90" xmlns="http://www.w3.org/2000/svg">${cellSvgs}${qBox}</svg>`;
}

export function pdf63OptionSvg(
  dx: number,
  dy: number,
  hexScale = 1,
  hexOffsetY = 0,
  marker: "diamond" | "triangle" = "diamond"
): string {
  return frameSvg(pdf63Inner(dx, dy, hexScale, hexOffsetY, marker));
}

export interface MatrixQuadCell {
  tl: [MatShape, boolean];
  tr: [MatShape, boolean];
  bl: [MatShape, boolean];
  br?: [MatShape, boolean];
}

function quadCellInner(cell: MatrixQuadCell): string {
  const r = 13;
  const parts = [
    drawShape(cell.tl[0], 26, 26, r, cell.tl[1]),
    drawShape(cell.tr[0], 64, 26, r, cell.tr[1]),
    drawShape(cell.bl[0], 26, 64, r, cell.bl[1]),
  ];
  if (cell.br) {
    parts.push(drawShape(cell.br[0], 64, 64, r, cell.br[1]));
  }
  return parts.join("");
}

export function pdf64PromptSvg(): string {
  const cells: Array<MatrixQuadCell | null> = [
    { tl: ["tri", true], tr: ["diamond", false], bl: ["star", false], br: ["hex", false] },
    { tl: ["star", false], tr: ["hex", true], bl: ["tri", true], br: ["diamond", false] },
    { tl: ["diamond", true], tr: ["star", false], bl: ["hex", true], br: ["tri", false] },
    { tl: ["cross", false], tr: ["trefoil", true], bl: ["flower", false], br: ["bean", true] },
    { tl: ["bean", false], tr: ["flower", false], bl: ["trefoil", false], br: ["cross", true] },
    { tl: ["flower", false], tr: ["cross", false], bl: ["bean", true], br: ["trefoil", false] },
    { tl: ["tri", false], tr: ["diamond", true], bl: ["star", false], br: ["hex", true] },
    { tl: ["star", false], tr: ["hex", false], bl: ["tri", false], br: ["diamond", true] },
    null,
  ];

  const rendered = cells
    .map((cell, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = col * 96;
      const y = row * 96;
      if (!cell) {
        return `<g transform="translate(${x}, ${y})">
          <rect x="3" y="3" width="84" height="84" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="#1677ff">?</text>
        </g>`;
      }
      return `<g transform="translate(${x}, ${y})">
        <rect x="3" y="3" width="84" height="84" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
        ${quadCellInner(cell)}
      </g>`;
    })
    .join("");

  return `<svg viewBox="0 0 282 282" width="282" height="282" xmlns="http://www.w3.org/2000/svg">${rendered}</svg>`;
}

export function pdf64OptionSvg(cell: MatrixQuadCell): string {
  return frameSvg(quadCellInner(cell));
}

function analogyBox(
  outerShape: "pentagon" | "diamond" | "hex",
  outerFilled: boolean,
  innerShape: "circle" | "square",
  innerFilled: boolean,
  innerCorner: Corner
): string {
  const outerFill = outerFilled ? "#1677ff" : "#e6f4ff";
  const outerStroke = "#0958d9";
  let outer = "";
  if (outerShape === "pentagon") {
    outer = `<polygon points="45,18 70,37 60,68 30,68 20,37" fill="${outerFill}" stroke="${outerStroke}" stroke-width="2.2"/>`;
  } else if (outerShape === "diamond") {
    outer = `<polygon points="45,16 72,45 45,74 18,45" fill="${outerFill}" stroke="${outerStroke}" stroke-width="2.2"/>`;
  } else {
    outer = `<polygon points="45,17 69,31 69,59 45,73 21,59 21,31" fill="${outerFill}" stroke="${outerStroke}" stroke-width="2.2"/>`;
  }

  const pos: Record<Corner, [number, number]> = {
    tl: [20, 20],
    tr: [70, 20],
    br: [70, 70],
    bl: [20, 70],
  };
  const [ix, iy] = pos[innerCorner];
  const innerFill = innerFilled ? "#111827" : "#ffffff";
  const inner =
    innerShape === "circle"
      ? `<circle cx="${ix}" cy="${iy}" r="6.5" fill="${innerFill}" stroke="#111827" stroke-width="2"/>`
      : `<rect x="${ix - 6}" y="${iy - 6}" width="12" height="12" fill="${innerFill}" stroke="#111827" stroke-width="2"/>`;

  return outer + inner;
}

export function analogyPromptSvg(): string {
  const box1 = analogyBox("pentagon", false, "circle", true, "tl");
  const box2 = analogyBox("pentagon", true, "circle", false, "tr");
  const box3 = analogyBox("diamond", false, "square", true, "bl");

  const panel = (x: number, inner: string, label: string, dashed = false) => `
    <g transform="translate(${x}, 0)">
      <rect x="3" y="3" width="84" height="84" rx="6" fill="${dashed ? "#f8fafc" : "#ffffff"}" stroke="${dashed ? "#94a3b8" : "#334155"}" stroke-width="2" ${dashed ? 'stroke-dasharray="5 3"' : ""}/>
      ${inner}
      <text x="45" y="103" text-anchor="middle" font-size="13" fill="#475569">${label}</text>
    </g>
  `;

  return `<svg viewBox="0 0 434 110" width="100%" height="110" xmlns="http://www.w3.org/2000/svg">
    ${panel(0, box1, "(1)")}
    <text x="101" y="52" text-anchor="middle" font-size="22" font-weight="700" fill="#334155">:</text>
    ${panel(112, box2, "(2)")}
    <text x="215" y="52" text-anchor="middle" font-size="22" font-weight="700" fill="#334155">=</text>
    ${panel(228, box3, "(3)")}
    <text x="329" y="52" text-anchor="middle" font-size="22" font-weight="700" fill="#334155">:</text>
    ${panel(340, `<text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="#1677ff">?</text>`, "(4)", true)}
  </svg>`;
}

export function analogyOptionSvg(
  outerShape: "pentagon" | "diamond" | "hex",
  outerFilled: boolean,
  innerShape: "circle" | "square",
  innerFilled: boolean,
  innerCorner: Corner
): string {
  return frameSvg(analogyBox(outerShape, outerFilled, innerShape, innerFilled, innerCorner));
}

// ==================== BAB 28 FIGURAL SVGs ====================

function renderMatrixGrid(
  cells: Array<string | null>,
  qColor = "#1677ff"
): string {
  const rendered = cells
    .map((inner, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = col * 96;
      const y = row * 96;
      if (inner === null) {
        return `<g transform="translate(${x}, ${y})">
          <rect x="3" y="3" width="84" height="84" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
          <text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="${qColor}">?</text>
        </g>`;
      }
      return `<g transform="translate(${x}, ${y})">
        <rect x="3" y="3" width="84" height="84" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
        ${inner}
      </g>`;
    })
    .join("");
  return `<svg viewBox="0 0 282 282" width="282" height="282" xmlns="http://www.w3.org/2000/svg">${rendered}</svg>`;
}

/** Bab 28 No. 61: Serial rotasi segitiga (+45° CW) dan jumlah titik (1..4 -> ?). */
export function p28Tiu61PromptSvg(): string {
  const steps = [
    { angle: 0, dots: 1 },
    { angle: 45, dots: 2 },
    { angle: 90, dots: 3 },
    { angle: 135, dots: 4 },
  ];

  const panels = steps
    .map((s, i) => {
      const inner = `<g transform="translate(45, 46) rotate(${s.angle})">
        <polygon points="0,-24 20,16 -20,16" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/>
        <circle cx="0" cy="-24" r="4" fill="#ef4444" stroke="#991b1b" stroke-width="1"/>
      </g>`;
      return `<g transform="translate(${i * 94}, 0)">
        <rect x="3" y="3" width="84" height="84" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/>
        ${inner}
        <text x="45" y="103" text-anchor="middle" font-size="12" font-weight="600" fill="#475569">Titik: ${s.dots}</text>
      </g>`;
    })
    .join("");

  const qBox = `<g transform="translate(376, 0)">
    <rect x="3" y="3" width="84" height="84" rx="6" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 3"/>
    <text x="45" y="54" text-anchor="middle" font-size="28" font-weight="700" fill="#1677ff">?</text>
  </g>`;

  return `<svg viewBox="0 0 466 110" width="100%" height="110" xmlns="http://www.w3.org/2000/svg">${panels}${qBox}</svg>`;
}

/** Bab 28 No. 62: Matriks 3x3 bentuk datar (lingkaran, persegi, segitiga) & arsiran. */
export function p28Tiu62PromptSvg(): string {
  type Shape = "circle" | "square" | "tri";
  type Shade = "white" | "gray" | "black";

  const shadeFill: Record<Shade, string> = {
    white: "#ffffff",
    gray: "#94a3b8",
    black: "#0f172a",
  };

  const draw = (shape: Shape, shade: Shade): string => {
    const fill = shadeFill[shade];
    if (shape === "circle") {
      return `<circle cx="45" cy="45" r="23" fill="${fill}" stroke="#1e293b" stroke-width="2"/>`;
    }
    if (shape === "square") {
      return `<rect x="23" y="23" width="44" height="44" fill="${fill}" stroke="#1e293b" stroke-width="2"/>`;
    }
    return `<polygon points="45,20 69,66 21,66" fill="${fill}" stroke="#1e293b" stroke-width="2"/>`;
  };

  return renderMatrixGrid([
    draw("circle", "white"),
    draw("square", "gray"),
    draw("tri", "black"),
    draw("square", "black"),
    draw("tri", "white"),
    draw("circle", "gray"),
    draw("tri", "gray"),
    draw("circle", "black"),
    null,
  ]);
}

/** Bab 28 No. 64: Matriks 3x3 jumlah garis vertikal & penanda sudut kanan atas. */
export function p28Tiu64PromptSvg(): string {
  type Marker = "none" | "red-dot" | "blue-square";

  const cell = (bars: number, marker: Marker): string => {
    const spacing = 10;
    const startX = 45 - ((bars - 1) * spacing) / 2;
    const lines = Array.from({ length: bars }, (_, idx) => {
      const x = startX + idx * spacing;
      return `<line x1="${x}" y1="26" x2="${x}" y2="68" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>`;
    }).join("");

    let mark = "";
    if (marker === "red-dot") {
      mark = `<circle cx="71" cy="18" r="5" fill="#ef4444" stroke="#b91c1c" stroke-width="1"/>`;
    } else if (marker === "blue-square") {
      mark = `<rect x="66" y="13" width="10" height="10" rx="1.5" fill="#2563eb" stroke="#1d4ed8" stroke-width="1"/>`;
    }
    return lines + mark;
  };

  return renderMatrixGrid([
    cell(1, "none"),
    cell(2, "none"),
    cell(3, "none"),
    cell(2, "red-dot"),
    cell(3, "red-dot"),
    cell(4, "red-dot"),
    cell(3, "blue-square"),
    cell(4, "blue-square"),
    null,
  ]);
}

/** Bab 28 No. 65: Matriks 3x3 penggabungan (union) kuadran berwarna biru. */
export function p28Tiu65PromptSvg(): string {
  type Quad = "tl" | "tr" | "bl" | "br";

  const cell = (active: Quad[]): string => {
    const rects: Array<[Quad, number, number]> = [
      ["tl", 18, 18],
      ["tr", 45, 18],
      ["bl", 18, 45],
      ["br", 45, 45],
    ];
    return rects
      .map(([q, x, y]) => {
        const fill = active.includes(q) ? "#2563eb" : "#ffffff";
        return `<rect x="${x}" y="${y}" width="27" height="27" fill="${fill}" stroke="#334155" stroke-width="1.6"/>`;
      })
      .join("");
  };

  return renderMatrixGrid([
    cell(["tl"]),
    cell(["tr"]),
    cell(["tl", "tr"]),
    cell(["bl"]),
    cell(["br"]),
    cell(["bl", "br"]),
    cell(["tl"]),
    cell(["bl"]),
    null,
  ]);
}

/** Option SVG for p28-tiu-31 (rotated triangle + dot count). */
export function p28Tiu61OptionSvg(angle: number, dots: number): string {
  return frameSvg(`
    <g transform="translate(45, 42) rotate(${angle})">
      <polygon points="0,-22 18,15 -18,15" fill="#e2e8f0" stroke="#1e293b" stroke-width="2"/>
      <circle cx="0" cy="-22" r="4" fill="#ef4444" stroke="#991b1b" stroke-width="1"/>
    </g>
    <text x="45" y="80" text-anchor="middle" font-size="11" font-weight="600" fill="#475569">Titik: ${dots}</text>
  `);
}

/** Option SVG for p28-tiu-32 (shape + shading). */
export function p28Tiu62OptionSvg(
  shape: "circle" | "square" | "tri",
  shade: "white" | "gray" | "black"
): string {
  const shadeFill = { white: "#ffffff", gray: "#94a3b8", black: "#0f172a" }[shade];
  let inner = "";
  if (shape === "circle") {
    inner = `<circle cx="45" cy="45" r="23" fill="${shadeFill}" stroke="#1e293b" stroke-width="2"/>`;
  } else if (shape === "square") {
    inner = `<rect x="23" y="23" width="44" height="44" fill="${shadeFill}" stroke="#1e293b" stroke-width="2"/>`;
  } else {
    inner = `<polygon points="45,20 69,66 21,66" fill="${shadeFill}" stroke="#1e293b" stroke-width="2"/>`;
  }
  return frameSvg(inner);
}

/** Option SVG for p28-tiu-34 (vertical bars + corner marker). */
export function p28Tiu64OptionSvg(
  bars: number,
  marker: "none" | "red-dot" | "blue-square"
): string {
  const spacing = 10;
  const startX = 45 - ((bars - 1) * spacing) / 2;
  const lines = Array.from({ length: bars }, (_, idx) => {
    const x = startX + idx * spacing;
    return `<line x1="${x}" y1="26" x2="${x}" y2="68" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>`;
  }).join("");

  let mark = "";
  if (marker === "red-dot") {
    mark = `<circle cx="71" cy="18" r="5" fill="#ef4444" stroke="#b91c1c" stroke-width="1"/>`;
  } else if (marker === "blue-square") {
    mark = `<rect x="66" y="13" width="10" height="10" rx="1.5" fill="#2563eb" stroke="#1d4ed8" stroke-width="1"/>`;
  }
  return frameSvg(lines + mark);
}

/** Option SVG for p28-tiu-35 (2x2 quadrant fill). */
export function p28Tiu65OptionSvg(
  active: Array<"tl" | "tr" | "bl" | "br">
): string {
  const rects: Array<["tl" | "tr" | "bl" | "br", number, number]> = [
    ["tl", 18, 18],
    ["tr", 45, 18],
    ["bl", 18, 45],
    ["br", 45, 45],
  ];
  const inner = rects
    .map(([q, x, y]) => {
      const fill = active.includes(q) ? "#2563eb" : "#ffffff";
      return `<rect x="${x}" y="${y}" width="27" height="27" fill="${fill}" stroke="#334155" stroke-width="1.6"/>`;
    })
    .join("");
  return frameSvg(inner);
}
