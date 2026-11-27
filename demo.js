// Denemek için kodla çizilmiş örnek ürünler (şeffaf SVG).
const svg = (vb, body) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${vb.split(" ")[2] * 3}" height="${vb.split(" ")[3] * 3}">${body}</svg>`);

const teeShape = (neck) =>
  `M118 4 Q150 ${neck} 182 4 L248 22 L300 96 L262 128 L240 106 L242 200 Q236 260 254 406 L46 406 Q64 260 58 200 L60 106 L38 128 L0 96 L52 22 Z`;

const stripedTee = (neck) =>
  svg("0 0 300 410", `
  <defs>
    <pattern id="st" width="300" height="26" patternUnits="userSpaceOnUse">
      <rect width="300" height="26" fill="#f8f6f1"/><rect y="15" width="300" height="11" fill="#1f2a44"/>
    </pattern>
    <clipPath id="c"><path d="${teeShape(neck)}"/></clipPath>
  </defs>
  <path d="${teeShape(neck)}" fill="url(#st)"/>
  <g clip-path="url(#c)" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2">
    <path d="M60 106 L52 22"/><path d="M240 106 L248 22"/>
    <path d="M40 120 L62 104"/><path d="M260 120 L238 104"/>
  </g>
  <path d="M118 4 Q150 ${neck} 182 4" fill="none" stroke="#1f2a44" stroke-width="7"/>
  <path d="${teeShape(neck)}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>`);

const solidTee = (neck, color) =>
  svg("0 0 300 410", `
  <path d="${teeShape(neck)}" fill="${color}"/>
  <path d="M118 4 Q150 ${neck} 182 4" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="7"/>
  <path d="M60 106 L52 22 M240 106 L248 22" stroke="#000" stroke-opacity=".12" stroke-width="2"/>
  <path d="M120 140 Q150 160 180 140" stroke="#fff" stroke-opacity=".15" stroke-width="20" fill="none"/>
  <path d="${teeShape(neck)}" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.5"/>`);

const jeans = (back) =>
  svg("0 0 200 540", `
  <defs>
    <linearGradient id="dn" x1="0" x2="1">
      <stop offset="0" stop-color="#3e5a86"/><stop offset=".5" stop-color="#5677a8"/><stop offset="1" stop-color="#3e5a86"/>
    </linearGradient>
  </defs>
  <path d="M43 0 L157 0 L160 30 C176 70 184 110 184 150 L178 540 L110 540 L102 196 L98 196 L90 540 L22 540 L16 150 C16 110 24 70 40 30 Z" fill="url(#dn)"/>
  <path d="M43 0 L157 0 L158 16 L42 16 Z" fill="#2f4870"/>
  <g fill="none" stroke="#e0b25a" stroke-width="1.4" stroke-dasharray="4 3">
    <path d="M42 17 L158 17"/>
    ${back
      ? `<path d="M50 44 L88 40 L90 86 L70 96 L52 86 Z"/><path d="M150 44 L112 40 L110 86 L130 96 L148 86 Z"/><path d="M42 30 Q100 46 158 30"/>`
      : `<path d="M100 18 L100 110 Q100 124 90 128"/><path d="M44 24 Q60 50 74 36"/><path d="M156 24 Q140 50 126 36"/>`}
  </g>
  <g stroke="#000" stroke-opacity=".12" stroke-width="2" fill="none">
    <path d="M60 300 Q66 330 62 360"/><path d="M140 300 Q134 330 138 360"/>
  </g>
  <path d="M22 528 L90 528 M110 528 L178 528" stroke="#2f4870" stroke-width="5"/>`);

const skirt = svg("0 0 200 300", `
  <defs>
    <linearGradient id="sk" x1="0" x2="1">
      <stop offset="0" stop-color="#7d2f2a"/><stop offset=".5" stop-color="#a8453c"/><stop offset="1" stop-color="#7d2f2a"/>
    </linearGradient>
  </defs>
  <path d="M46 0 L154 0 L158 18 C180 120 196 220 200 296 Q100 308 0 296 C4 220 20 120 42 18 Z" fill="url(#sk)"/>
  <path d="M46 0 L154 0 L158 18 L42 18 Z" fill="#6a2622"/>
  <g stroke="#000" stroke-opacity=".14" stroke-width="2" fill="none">
    <path d="M78 22 Q66 160 48 298"/><path d="M122 22 Q134 160 152 298"/><path d="M100 22 L100 302"/>
  </g>`);

const fedora = svg("0 0 240 100", `
  <ellipse cx="120" cy="88" rx="118" ry="11" fill="#cdb995"/>
  <path d="M58 88 C56 52 62 14 120 10 C178 14 184 52 182 88 Z" fill="#e3d3b4"/>
  <path d="M100 12 Q120 26 140 12" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="3"/>
  <path d="M58 70 L182 70 L182 86 L58 86 Z" fill="#1e1b19"/>
  <ellipse cx="120" cy="88" rx="118" ry="11" fill="none" stroke="#000" stroke-opacity=".15"/>`);

const beanie = svg("0 0 200 110", `
  <path d="M30 104 C22 40 60 6 100 6 C140 6 178 40 170 104 Z" fill="#d1863f"/>
  <g stroke="#000" stroke-opacity=".12" stroke-width="3">
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${44 + i * 14} 72 L${50 + i * 12} 20"/>`).join("")}
  </g>
  <rect x="26" y="72" width="148" height="34" rx="10" fill="#b8702f"/>
  <circle cx="100" cy="8" r="9" fill="#e0a56c"/>`);

const sneakerOne = (x) => `
  <path d="M${x + 2} 44 C${x} 26 ${x + 8} 10 ${x + 23} 8 C${x + 38} 10 ${x + 46} 26 ${x + 44} 44 Z" fill="#f4f3ef"/>
  <path d="M${x + 10} 22 L${x + 36} 22 M${x + 10} 28 L${x + 36} 28 M${x + 10} 34 L${x + 36} 34" stroke="#c9c6bf" stroke-width="2"/>
  <path d="M${x + 14} 12 Q${x + 23} 6 ${x + 32} 12" fill="none" stroke="#b4532a" stroke-width="3"/>
  <rect x="${x}" y="40" width="46" height="9" rx="4" fill="#d8d4cc"/>
  <path d="M${x + 2} 44 C${x} 26 ${x + 8} 10 ${x + 23} 8 C${x + 38} 10 ${x + 46} 26 ${x + 44} 44" fill="none" stroke="#000" stroke-opacity=".15"/>`;
const sneakers = svg("0 0 100 50", sneakerOne(2) + sneakerOne(52));

const bootOne = (x) => `
  <path d="M${x + 6} 2 L${x + 40} 2 L${x + 42} 30 C${x + 46} 36 ${x + 46} 42 ${x + 44} 46 L${x + 2} 46 C${x} 40 ${x + 2} 34 ${x + 4} 30 Z" fill="#2b221d"/>
  <rect x="${x + 1}" y="42" width="44" height="7" rx="3" fill="#15110f"/>
  <path d="M${x + 12} 4 L${x + 12} 30" stroke="#fff" stroke-opacity=".08" stroke-width="4"/>`;
const boots = svg("0 0 100 50", bootOne(2) + bootOne(52));

// Yandan çekilmiş tek ayakkabı örneği (e-ticaret sitelerindeki gibi, burun sağda)
const pumpSide = svg("0 0 220 110", `
  <path d="M14 30 C10 50 12 70 22 78 L30 78 L34 104 L42 104 L44 80 C80 82 120 90 150 96 C176 101 200 102 214 98 C220 94 214 86 200 82 C170 74 130 62 100 52 C76 44 58 34 46 22 C36 14 20 16 14 30 Z" fill="#8b1e2d"/>
  <path d="M46 22 C58 34 76 44 100 52 C130 62 170 74 200 82" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>
  <path d="M44 80 C80 82 120 90 150 96 C176 101 200 102 214 98" fill="none" stroke="#3a0b12" stroke-width="3"/>
  <rect x="30" y="100" width="14" height="5" rx="2" fill="#2a080d"/>`);

export const DEMO_ITEMS = [
  { cat: "hat", name: "Hasır fötr", src: fedora, wear: true },
  { cat: "hat", name: "Bere", src: beanie },
  { cat: "top", name: "Çizgili tişört", src: stripedTee(40), back: stripedTee(14), wear: true },
  { cat: "top", name: "Kiremit tişört", src: solidTee(40, "#c4683f"), back: solidTee(14, "#c4683f") },
  { cat: "top", name: "Siyah tişört", src: solidTee(40, "#222") },
  { cat: "bottom", name: "Geniş paça jean", src: jeans(false), back: jeans(true), wear: true },
  { cat: "bottom", name: "Midi etek", src: skirt },
  { cat: "shoes", name: "Sneaker", src: sneakers, wear: true },
  { cat: "shoes", name: "Bot", src: boots },
  { cat: "shoes", name: "Topuklu (yan görsel)", src: pumpSide, side: true },
];
