// Kodla çizilmiş, tam boy gerçekçi kadın manken (400x900 koordinat sistemi).
// Baştan ayağa olduğu için şapka ve ayakkabı da doğru yere oturur.
export const SKINS = {
  porcelain: { label: "Porselen", base: "#f3e1d4", shade: "#d2b39f", light: "#fff6ef", deep: "#a98672" },
  sand:      { label: "Kum",      base: "#e8cdb5", shade: "#c4a084", light: "#fbeadb", deep: "#94704f" },
  caramel:   { label: "Karamel",  base: "#c99470", shade: "#9c6a49", light: "#e4b896", deep: "#6f4529" },
  espresso:  { label: "Espresso", base: "#7a5039", shade: "#553425", light: "#9a6c51", deep: "#331d13" },
  white:     { label: "Beyaz",    base: "#f4f3f0", shade: "#cfcdc8", light: "#ffffff", deep: "#9f9c96" },
  graphite:  { label: "Grafit",   base: "#5f6268", shade: "#3d4045", light: "#80848b", deep: "#222428" },
};

const TORSO =
  "M200 156 L213 160 C228 166 246 174 258 181 C265 186 269 198 269 214 C269 232 270 252 270 266 C268 292 262 318 254 340 C250 352 248 362 249 374 C252 404 268 434 271 466 C252 488 222 500 200 504 C178 500 148 488 129 466 C132 434 148 404 151 374 C152 362 150 352 146 340 C138 318 132 292 130 266 C130 252 131 232 131 214 C131 198 135 186 142 181 C154 174 172 166 187 160 Z";

// Kol: yuvarlak omuz kası (deltoid) → üst kol → dirsek → ön kol → bilek; gövdeden hafif açık
const ARM_R =
  "M246 176 C272 177 287 189 290 208 C292 228 291 250 290 274 C289 298 291 318 294 336 " +
  "C298 360 303 392 306 420 C308 444 309 462 309 476 L291 476 C290 458 288 438 285 416 " +
  "C281 392 277 366 277 344 C276 322 274 300 272 280 C271 262 270 250 267 238 Z";

// Sağ el (izleyicinin sağı): avuç, 4 parmak, başparmak gövdeye dönük
const HAND_R = {
  palm: "M290.4 456 C289 476 288.6 494 290.4 505 C293 512.4 305.6 512.4 308.8 505 C310.8 494 310.6 476 309.8 456 Z",
  fingers: [
    "M291.5 503 C291 514 291.5 524 293 530 C294 533 296.4 532.4 296.2 529 C296 522 296 512 296 505 Z",
    "M296 506 C295.8 518 296.4 528 297.8 534 C299 537 301.4 536.4 301.2 533 C301 524 301 514 300.8 506 Z",
    "M300.8 506 C300.8 516 301.4 526 302.6 531.5 C303.6 534.4 305.8 533.6 305.6 530.4 C305.6 522 305.4 512 305 505 Z",
    "M305 504 C305.4 512 306 520 306.8 525.4 C307.6 528 309.6 527.4 309.4 524.4 C309.4 517 309.2 510 308.6 502 Z",
  ],
  thumb: "M291.5 478 C286 485 283.6 494 284.6 502.5 C285.2 507 288.8 507 289.6 503.4 C290.4 497 291.4 491 293.6 486.5 Z",
  nails: [[293.8, 528.6], [298.8, 532.6], [303.6, 529.8], [307.9, 523.8], [286.6, 503.6]],
};

const HEAD = "M200 42 C222 42 232 60 232 81 C232 99 225 113 214 121.5 C208 126.4 192 126.4 186 121.5 C175 113 168 99 168 81 C168 60 178 42 200 42 Z";

// Bacak + önden görünen ayak: incelen bilek, dışa doğru genişleyen ayak, parmak sırası
const LEG_R =
  "M270 466 C278 540 262 616 246 662 C250 700 244 770 226 828 " +
  "C227.6 836 228.8 843 230.4 852 C232 860 232 868 228.6 872 C223 876 214.6 876.6 210 874 " +
  "C206.6 871.6 206.4 862 207.2 852 C207.8 844 208.4 836 208.6 828 " +
  "C206 780 213 720 211 664 C210 610 206 548 201 498 Z";

const NECK = "M187 112 C188 130 186 150 184 164 L216 164 C214 150 212 130 213 112 Z";

function mirror(d) {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${400 - +x} ${y}`);
}

/** İki hex rengi karıştırır (t: 0 => a, 1 => b). */
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
}

/** Badem göz: göz farı, beyaz, iris, göz bebeği, ışıltı, eyeliner ve kirpikler. */
function eye(cx, right) {
  const k = right ? -1 : 1;          // dış köşe yönü (sol göz için -x)
  const o = cx - 8 * k, i = cx + 7 * k; // dış ve iç köşe
  const y = 84;
  return `
    <ellipse cx="${cx - 1 * k}" cy="${y - 4.5}" rx="9.5" ry="4" fill="#9a5a48" opacity=".22" filter="url(#EYESOFT)"/>
    <path d="M${o} ${y + 0.6} Q${cx - 1 * k} ${y - 6.2} ${i} ${y + 0.4} Q${cx} ${y + 5} ${o} ${y + 0.6} Z" fill="#fbf7f3"/>
    <circle cx="${cx}" cy="${y}" r="3.6" fill="#7b5233"/>
    <circle cx="${cx}" cy="${y}" r="2.4" fill="#a2754a" opacity=".55"/>
    <circle cx="${cx}" cy="${y}" r="3.6" fill="none" stroke="#3b2414" stroke-width=".7"/>
    <circle cx="${cx}" cy="${y}" r="1.6" fill="#120b08"/>
    <circle cx="${cx + 1.1}" cy="${y - 1.2}" r=".95" fill="#fff"/>
    <circle cx="${cx - 1.2}" cy="${y + 1.3}" r=".45" fill="#fff" opacity=".8"/>
    <path d="M${o - 0.4 * k} ${y + 0.8} Q${cx - 1 * k} ${y - 6.8} ${i} ${y + 0.2}" fill="none" stroke="#1c1310" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M${o} ${y + 0.4} l${-3.4 * k} -2.6" stroke="#1c1310" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M${o + 0.6 * k} ${y - 0.8} q${-2.2 * k} -1.4 ${-3.2 * k} -3.8 M${o + 2.6 * k} ${y - 2.8} q${-1.6 * k} -1.6 ${-2.2 * k} -4 M${o + 5 * k} ${y - 4} q${-1 * k} -1.8 ${-1.2 * k} -4" fill="none" stroke="#1c1310" stroke-width=".8" stroke-linecap="round"/>
    <path d="M${o + 0.6 * k} ${y + 1.2} Q${cx} ${y + 5.4} ${i} ${y + 0.8}" fill="none" stroke="#5a3a2e" stroke-width=".55" stroke-opacity=".55"/>`;
}

// Gerçekçi oran (~165 cm / 54 kg, yaklaşık 7,5 baş boyu):
// baş büyütülür, gövde hafifçe kısaltılıp dolgunlaştırılır. Ayak tabanı (y=876) sabit kalır.
export const HEAD_T = { a: 1.26, d: 1.26, e: -52, f: -7.8 };      // x' = a*x + e, y' = d*y + f
export const BODY_T = { a: 1.1, d: 0.9833, e: -20, f: 14.6 };
const mat = (t) => `matrix(${t.a} 0 0 ${t.d} ${t.e} ${t.f})`;
/** Eski (dönüşümsüz) koordinatlardaki bir kutuyu gövde oranına çevirir. */
export const mapBodyBox = (z) => ({ ...z, x0: z.x0 * BODY_T.a + BODY_T.e, x1: z.x1 * BODY_T.a + BODY_T.e, y0: z.y0 * BODY_T.d + BODY_T.f, y1: z.y1 * BODY_T.d + BODY_T.f });
export const mapHeadBox = (z) => ({ ...z, x0: z.x0 * HEAD_T.a + HEAD_T.e, x1: z.x1 * HEAD_T.a + HEAD_T.e, y0: z.y0 * HEAD_T.d + HEAD_T.f, y1: z.y1 * HEAD_T.d + HEAD_T.f });

let n = 0;

export function mannequinSVG(view = "front", skinKey = "sand", hair = { style: "none", color: "brown" }) {
  const s = SKINS[skinKey] || SKINS.sand;
  const id = `mq${++n}`; // aynı sayfada birden fazla SVG olunca id çakışmasın
  const cyl = (gid) => `
    <linearGradient id="${id}-${gid}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${s.shade}"/>
      <stop offset="0.28" stop-color="${s.base}"/>
      <stop offset="0.45" stop-color="${s.light}"/>
      <stop offset="0.7" stop-color="${s.base}"/>
      <stop offset="1" stop-color="${s.shade}"/>
    </linearGradient>`;
  const limbR = `<path d="${ARM_R}"/>${[HAND_R.palm, HAND_R.thumb, ...HAND_R.fingers].map((d) => `<path d="${d}"/>`).join("")}`;
  const limbL = `<path d="${mirror(ARM_R)}"/>${[HAND_R.palm, HAND_R.thumb, ...HAND_R.fingers].map((d) => `<path d="${mirror(d)}"/>`).join("")}`;
  const handPaths = (m) => [HAND_R.palm, HAND_R.thumb, ...HAND_R.fingers].map((d) => `<path d="${m ? mirror(d) : d}"/>`).join("");
  const body = `<path d="${ARM_R}"/><path d="${mirror(ARM_R)}"/><path d="${LEG_R}"/><path d="${mirror(LEG_R)}"/>
    <path d="${NECK}"/><path d="${TORSO}"/>${handPaths(false)}${handPaths(true)}`;
  const brow = (HAIR_COLORS[hair?.color] || HAIR_COLORS.brown).deep;
  const lip = { top: mix("#c25d63", s.deep, 0.18), bottom: mix("#d77a78", s.shade, 0.15), line: mix("#7a2f33", s.deep, 0.3) };
  const edge = `stroke="${s.deep}" stroke-opacity="0.28" stroke-width="0.8"`;
  const hand = (m) => {
    const d = (p) => (m ? mirror(p) : p);
    const fill = `url(#${id}-skin)`;
    const nails = HAND_R.nails.map(([x, y]) => `<ellipse cx="${m ? 400 - x : x}" cy="${y}" rx="1.5" ry="2.1" fill="${s.light}" opacity=".75"/>`).join("");
    return `<g>
      <path d="${d(HAND_R.palm)}" fill="${fill}"/>
      ${HAND_R.fingers.map((f) => `<path d="${d(f)}" fill="${fill}" ${edge}/>`).join("")}
      <path d="${d(HAND_R.thumb)}" fill="${fill}" ${edge}/>
      ${nails}
      <path d="${d("M296 501 Q301 503 306 500")}" fill="none" stroke="${s.deep}" stroke-opacity=".14" stroke-width=".7"/>
    </g>`;
  };
  const fid = (b) => `${id}-b${String(b).replace(".", "_")}`;
  const soft = (b) => `filter="url(#${fid(b)})"`;

  const face = `
    <!-- yüz -->
    <ellipse cx="186" cy="85" rx="10" ry="6" fill="${s.deep}" opacity=".08" ${soft(2)}/>
    <ellipse cx="214" cy="85" rx="10" ry="6" fill="${s.deep}" opacity=".08" ${soft(2)}/>
    ${eye(186, false)}${eye(214, true)}
    <!-- kaşlar (ince, kemerli) -->
    <path d="M177.5 77 Q183 71.8 189.5 72.4 Q192.4 72.8 194 74.4 Q190.6 73.8 189 74 Q183 74.4 177.5 77 Z" fill="${brow}" opacity=".88"/>
    <path d="M222.5 77 Q217 71.8 210.5 72.4 Q207.6 72.8 206 74.4 Q209.4 73.8 211 74 Q217 74.4 222.5 77 Z" fill="${brow}" opacity=".88"/>
    <!-- burun (küçük, zarif) -->
    <ellipse cx="202" cy="92" rx="1.2" ry="5.5" fill="${s.light}" opacity=".4" ${soft(1)}/>
    <ellipse cx="200" cy="101.6" rx="4" ry="1.6" fill="${s.deep}" opacity=".22" ${soft(1)}/>
    <path d="M196 100.6 Q197.4 102.2 199 101.6 M204 100.6 Q202.6 102.2 201 101.6" fill="none" stroke="${s.deep}" stroke-opacity=".42" stroke-width=".8" stroke-linecap="round"/>
    <ellipse cx="200" cy="99.6" rx="2.2" ry="1.3" fill="${s.light}" opacity=".6" ${soft(0.6)}/>
    <!-- dudaklar (dolgun) -->
    <path d="M190.6 110.2 Q195 105.8 198.8 107.4 Q200 108 201.2 107.4 Q205 105.8 209.4 110.2 Q200 111.6 190.6 110.2 Z" fill="${lip.top}"/>
    <path d="M190.6 110.2 Q200 119.4 209.4 110.2 Q200 111.6 190.6 110.2 Z" fill="${lip.bottom}"/>
    <path d="M190.6 110.2 Q200 112 209.4 110.2" fill="none" stroke="${lip.line}" stroke-width=".8" stroke-linecap="round"/>
    <ellipse cx="201.6" cy="113.8" rx="3.6" ry="1.2" fill="#fff" opacity=".35" ${soft(0.6)}/>
    <ellipse cx="200" cy="107.2" rx="2.4" ry=".6" fill="#fff" opacity=".25"/>
    <!-- allık -->
    <ellipse cx="181" cy="98" rx="8" ry="5" fill="#e88c86" opacity=".22" ${soft(3)}/>
    <ellipse cx="219" cy="98" rx="8" ry="5" fill="#e88c86" opacity=".22" ${soft(3)}/>`;

  const front = `
    <!-- köprücük kemikleri -->
    <path d="M160 178 Q180 186 196 181" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="2.4" ${soft(2)}/>
    <path d="M240 178 Q220 186 204 181" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="2.4" ${soft(2)}/>
    <path d="M162 174 Q180 181 195 177" fill="none" stroke="${s.light}" stroke-opacity=".6" stroke-width="2" ${soft(1)}/>
    <path d="M238 174 Q220 181 205 177" fill="none" stroke="${s.light}" stroke-opacity=".6" stroke-width="2" ${soft(1)}/>
    <!-- üst göğüs / köprücük altı ışık -->
    <ellipse cx="200" cy="205" rx="44" ry="16" fill="${s.light}" opacity=".35" ${soft(6)}/>
    <!-- göğüs hacmi (vitrin mankeni sadeliğinde) -->
    <ellipse cx="177" cy="262" rx="25" ry="21" fill="url(#${id}-bust)" />
    <ellipse cx="223" cy="262" rx="25" ry="21" fill="url(#${id}-bust)" />
    <ellipse cx="150" cy="262" rx="9" ry="24" fill="${s.deep}" opacity=".16" ${soft(6)}/>
    <ellipse cx="250" cy="262" rx="9" ry="24" fill="${s.deep}" opacity=".16" ${soft(6)}/>
    <path d="M154 270 Q176 297 197 280" fill="none" stroke="${s.deep}" stroke-opacity=".32" stroke-width="5" ${soft(4)}/>
    <path d="M246 270 Q224 297 203 280" fill="none" stroke="${s.deep}" stroke-opacity=".32" stroke-width="5" ${soft(4)}/>
    <path d="M200 244 L200 284" stroke="${s.deep}" stroke-opacity=".16" stroke-width="5" ${soft(3)}/>
    <!-- göğüs kafesi ve bel -->
    <path d="M172 318 Q200 332 228 318" fill="none" stroke="${s.deep}" stroke-opacity=".1" stroke-width="3" ${soft(3)}/>
    <path d="M258 300 C252 330 248 352 250 392" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="14" ${soft(10)}/>
    <path d="M142 300 C148 330 152 352 150 392" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="14" ${soft(10)}/>
    <!-- karın -->
    <ellipse cx="200" cy="362" rx="30" ry="34" fill="${s.light}" opacity=".28" ${soft(7)}/>
    <path d="M200 300 L200 380" stroke="${s.deep}" stroke-opacity=".09" stroke-width="3" ${soft(3)}/>
    <ellipse cx="200" cy="392" rx="2.2" ry="3.4" fill="${s.deep}" opacity=".45" ${soft(1)}/>
    <ellipse cx="200" cy="430" rx="36" ry="22" fill="${s.light}" opacity=".18" ${soft(7)}/>
    <!-- kalça çizgisi -->
    <path d="M146 444 Q174 474 196 500" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="5" ${soft(5)}/>
    <path d="M254 444 Q226 474 204 500" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="5" ${soft(5)}/>
    <ellipse cx="200" cy="470" rx="30" ry="18" fill="${s.light}" opacity=".2" ${soft(7)}/>
    <!-- dizler -->
    <ellipse cx="228" cy="664" rx="12" ry="9" fill="${s.light}" opacity=".45" ${soft(3)}/>
    <ellipse cx="172" cy="664" rx="12" ry="9" fill="${s.light}" opacity=".45" ${soft(3)}/>
    <path d="M218 676 Q228 682 238 676" fill="none" stroke="${s.deep}" stroke-opacity=".25" stroke-width="2" ${soft(2)}/>
    <path d="M162 676 Q172 682 182 676" fill="none" stroke="${s.deep}" stroke-opacity=".25" stroke-width="2" ${soft(2)}/>
    <!-- ayaklar (ince): ayak bileği kemikleri, ayak üstü ışığı, parmaklar ve tırnaklar -->
    ${[false, true].map((m) => {
      const X = (x) => (m ? 400 - x : x);
      return `
      <ellipse cx="${X(226.4)}" cy="834" rx="2.4" ry="3.6" fill="${s.light}" opacity=".55" ${soft(1)}/>
      <ellipse cx="${X(208.6)}" cy="830" rx="2.2" ry="3.2" fill="${s.light}" opacity=".45" ${soft(1)}/>
      <ellipse cx="${X(218.6)}" cy="853" rx="5" ry="11" fill="${s.light}" opacity=".4" ${soft(3)}/>
      <path d="M${X(208.4)} 842 C${X(207.8)} 852 ${X(207.8)} 862 ${X(209.4)} 870" fill="none" stroke="${s.deep}" stroke-opacity=".2" stroke-width="1.6" ${soft(1.5)}/>
      <g fill="none" stroke="${s.deep}" stroke-opacity=".38" stroke-width=".7" stroke-linecap="round">
        <path d="M${X(214.6)} 868.4 Q${X(215)} 872.6 ${X(214.8)} 875.8"/>
        <path d="M${X(218.8)} 868.6 Q${X(219.2)} 872.6 ${X(219.1)} 875.9"/>
        <path d="M${X(222.6)} 868.4 Q${X(223)} 872 ${X(223)} 875.3"/>
        <path d="M${X(226.2)} 867.8 Q${X(226.7)} 871 ${X(226.9)} 873.8"/>
      </g>
      <ellipse cx="${X(212)}" cy="872.6" rx="2.1" ry="1.6" fill="${s.light}" opacity=".7"/>
      <ellipse cx="${X(217)}" cy="873.8" rx="1.2" ry=".95" fill="${s.light}" opacity=".6"/>
      <ellipse cx="${X(221)}" cy="873.7" rx="1.1" ry=".9" fill="${s.light}" opacity=".6"/>
      <ellipse cx="${X(224.7)}" cy="873" rx="1" ry=".8" fill="${s.light}" opacity=".55"/>
      <ellipse cx="${X(228)}" cy="871.6" rx=".85" ry=".7" fill="${s.light}" opacity=".5"/>
      <path d="M${X(208)} 873.6 C${X(214)} 878 ${X(224)} 878 ${X(231)} 872.6" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="1.1" ${soft(0.6)}/>`;
    }).join("")}
`;

  const back = `
    <!-- ense ve sırt -->
    <path d="M200 120 C196 140 196 150 200 168" stroke="${s.deep}" stroke-opacity=".18" stroke-width="4" fill="none" ${soft(3)}/>
    <path d="M200 176 C198 260 202 360 200 452" stroke="${s.deep}" stroke-opacity=".28" stroke-width="5" fill="none" ${soft(4)}/>
    <path d="M150 212 Q170 252 190 236" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="5" ${soft(4)}/>
    <path d="M250 212 Q230 252 210 236" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="5" ${soft(4)}/>
    <ellipse cx="168" cy="220" rx="20" ry="16" fill="${s.light}" opacity=".35" ${soft(6)}/>
    <ellipse cx="232" cy="220" rx="20" ry="16" fill="${s.light}" opacity=".35" ${soft(6)}/>
    <ellipse cx="186" cy="420" rx="4" ry="3" fill="${s.deep}" opacity=".25" ${soft(2)}/>
    <ellipse cx="214" cy="420" rx="4" ry="3" fill="${s.deep}" opacity=".25" ${soft(2)}/>
    <path d="M258 300 C252 330 248 352 250 392" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="14" ${soft(10)}/>
    <path d="M142 300 C148 330 152 352 150 392" fill="none" stroke="${s.deep}" stroke-opacity=".16" stroke-width="14" ${soft(10)}/>
    <!-- kalça -->
    <ellipse cx="170" cy="470" rx="30" ry="26" fill="${s.light}" opacity=".3" ${soft(7)}/>
    <ellipse cx="230" cy="470" rx="30" ry="26" fill="${s.light}" opacity=".3" ${soft(7)}/>
    <path d="M200 452 L200 500" stroke="${s.deep}" stroke-opacity=".35" stroke-width="2.4" ${soft(1.5)}/>
    <path d="M146 498 Q172 512 198 502" fill="none" stroke="${s.deep}" stroke-opacity=".3" stroke-width="3" ${soft(3)}/>
    <path d="M254 498 Q228 512 202 502" fill="none" stroke="${s.deep}" stroke-opacity=".3" stroke-width="3" ${soft(3)}/>
    <!-- diz arkası -->
    <path d="M218 664 Q228 670 238 664" fill="none" stroke="${s.deep}" stroke-opacity=".3" stroke-width="2" ${soft(2)}/>
    <path d="M162 664 Q172 670 182 664" fill="none" stroke="${s.deep}" stroke-opacity=".3" stroke-width="2" ${soft(2)}/>
    <!-- topuk -->
    <ellipse cx="219" cy="866" rx="5.4" ry="4.6" fill="${s.light}" opacity=".5" ${soft(2)}/>
    <ellipse cx="181" cy="866" rx="5.4" ry="4.6" fill="${s.light}" opacity=".5" ${soft(2)}/>`;

  return `
  <defs>
    ${cyl("arm")}${cyl("leg")}${cyl("torso")}
    ${["R", "L"].map((sd) => `<linearGradient id="${id}-hand${sd}" gradientUnits="userSpaceOnUse" x1="${sd === "R" ? 270 : 89}" x2="${sd === "R" ? 311 : 130}" y1="0" y2="0">
      <stop offset="0" stop-color="${s.shade}"/><stop offset="0.28" stop-color="${s.base}"/><stop offset="0.45" stop-color="${s.light}"/>
      <stop offset="0.7" stop-color="${s.base}"/><stop offset="1" stop-color="${s.shade}"/></linearGradient>`).join("")}
    <radialGradient id="${id}-bust" cx="0.42" cy="0.36" r="0.62">
      <stop offset="0" stop-color="${s.light}" stop-opacity=".75"/>
      <stop offset="0.55" stop-color="${s.base}" stop-opacity=".25"/>
      <stop offset="1" stop-color="${s.shade}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-head" cx="0.4" cy="0.38" r="0.72">
      <stop offset="0" stop-color="${s.light}"/>
      <stop offset="0.55" stop-color="${s.base}"/>
      <stop offset="1" stop-color="${s.shade}"/>
    </radialGradient>
    <linearGradient id="${id}-light" x1="0" x2="1" y1="0" y2="0.3">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </linearGradient>
    <filter id="EYESOFT" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
    <clipPath id="${id}-clip">${body}</clipPath>
    <clipPath id="${id}-armclip"><path d="${ARM_R}"/><path d="${mirror(ARM_R)}"/></clipPath>
    <clipPath id="${id}-armR">${limbR}</clipPath>
    <clipPath id="${id}-legRc"><path d="${LEG_R}"/></clipPath>
    <clipPath id="${id}-legLc"><path d="${mirror(LEG_R)}"/></clipPath>
    <clipPath id="${id}-legsc"><path d="${LEG_R}"/><path d="${mirror(LEG_R)}"/></clipPath>
    <linearGradient id="${id}-fadeY" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="470" y2="560">
      <stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="${id}-legfade" maskUnits="userSpaceOnUse" x="80" y="430" width="240" height="470">
      <rect x="80" y="430" width="240" height="470" fill="url(#${id}-fadeY)"/>
    </mask>
    ${[["R", 200, 282], ["L", 200, 118]].map(([sd, x1, x2]) => `<linearGradient id="${id}-leg${sd}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="0" y2="0">
      <stop offset="0" stop-color="${s.deep}" stop-opacity=".32"/><stop offset="0.25" stop-color="${s.deep}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${s.light}" stop-opacity=".45"/><stop offset="0.78" stop-color="${s.base}" stop-opacity="0"/>
      <stop offset="1" stop-color="${s.deep}" stop-opacity=".42"/></linearGradient>`).join("")}
    <clipPath id="${id}-armL">${limbL}</clipPath>
    <linearGradient id="${id}-skin" gradientUnits="userSpaceOnUse" x1="86" x2="314" y1="0" y2="0">
      <stop offset="0" stop-color="${s.shade}"/><stop offset="0.16" stop-color="${s.base}"/>
      <stop offset="0.42" stop-color="${s.light}"/><stop offset="0.66" stop-color="${s.base}"/>
      <stop offset="0.86" stop-color="${s.base}"/><stop offset="1" stop-color="${s.shade}"/>
    </linearGradient>
    ${[["R", 250, 312], ["L", 150, 88]].map(([sd, x1, x2]) => `<linearGradient id="${id}-round${sd}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="0" y2="0">
      <stop offset="0" stop-color="${s.deep}" stop-opacity="0"/><stop offset="0.3" stop-color="${s.deep}" stop-opacity="0"/>
      <stop offset="0.55" stop-color="${s.light}" stop-opacity=".5"/><stop offset="0.78" stop-color="${s.base}" stop-opacity=".1"/>
      <stop offset="1" stop-color="${s.deep}" stop-opacity=".45"/></linearGradient>`).join("")}
    ${[0.6, 1, 1.5, 2, 3, 4, 5, 6, 7, 10].map((b) => `<filter id="${fid(b)}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join("")}
  </defs>

  <!-- zemin gölgesi -->
  <ellipse cx="200" cy="878" rx="96" ry="10" fill="#000" opacity=".12" ${soft(6)}/>
  <ellipse cx="200" cy="877" rx="52" ry="5" fill="#000" opacity=".2" ${soft(3)}/>
  <ellipse cx="${400 - 219 * BODY_T.a - BODY_T.e}" cy="877" rx="14" ry="2.4" fill="#000" opacity=".22" ${soft(1.5)}/>
  <ellipse cx="${219 * BODY_T.a + BODY_T.e}" cy="877" rx="14" ry="2.4" fill="#000" opacity=".22" ${soft(1.5)}/>

  ${hairBackSVG(view, hair.style, hair.color)}
  <g class="scarf-under"></g>
  <!-- gövde (oranlanmış) -->
  <g transform="${mat(BODY_T)}">
    <path d="${ARM_R}" fill="url(#${id}-skin)"/>
    <path d="${mirror(ARM_R)}" fill="url(#${id}-skin)"/>
    ${hand(false)}${hand(true)}
    <rect x="240" y="160" width="80" height="390" fill="url(#${id}-roundR)" clip-path="url(#${id}-armR)"/>
    <rect x="80" y="160" width="80" height="390" fill="url(#${id}-roundL)" clip-path="url(#${id}-armL)"/>
    <g clip-path="url(#${id}-armclip)">
      <!-- omuz kası ışığı -->
      <ellipse cx="278" cy="206" rx="9" ry="20" fill="${s.light}" opacity=".22" ${soft(7)}/>
      <ellipse cx="122" cy="206" rx="9" ry="20" fill="${s.light}" opacity=".26" ${soft(7)}/>
      <!-- kolun iç kenarı (gövdeye bakan) gölge -->
      <path d="M270 240 C274 290 278 340 286 420 L290 476" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="5" ${soft(3)}/>
      <path d="M130 240 C126 290 122 340 114 420 L110 476" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="5" ${soft(3)}/>
      <!-- dirsek -->
      <path d="M281 338 Q287 344 293 338" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="1.6" ${soft(1)}/>
      <path d="M119 338 Q113 344 107 338" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="1.6" ${soft(1)}/>
      <!-- ön kol kası -->
      <ellipse cx="297" cy="372" rx="5" ry="22" fill="${s.light}" opacity=".35" ${soft(3)}/>
      <ellipse cx="103" cy="372" rx="5" ry="22" fill="${s.light}" opacity=".4" ${soft(3)}/>
      <!-- kolun dış hattı (yumuşak kontur) -->
      <path d="M290 208 C292 250 289 300 294 336 C300 380 308 440 309 476" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="1.6" ${soft(0.6)}/>
      <path d="M110 208 C108 250 111 300 106 336 C100 380 92 440 91 476" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="1.6" ${soft(0.6)}/>
    </g>
    <path d="${LEG_R}" fill="url(#${id}-skin)"/>
    <path d="${mirror(LEG_R)}" fill="url(#${id}-skin)"/>
    <g mask="url(#${id}-legfade)">
      <rect x="196" y="440" width="90" height="450" fill="url(#${id}-legR)" clip-path="url(#${id}-legRc)"/>
      <rect x="114" y="440" width="90" height="450" fill="url(#${id}-legL)" clip-path="url(#${id}-legLc)"/>
    </g>
    <g clip-path="url(#${id}-legsc)">
      <!-- iç bacak gölgesi ve bacak arası -->
      <ellipse cx="200" cy="512" rx="10" ry="22" fill="${s.deep}" opacity=".3" ${soft(6)}/>
      <path d="M206 520 C210 600 212 660 210 720" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="6" ${soft(5)}/>
      <path d="M194 520 C190 600 188 660 190 720" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="6" ${soft(5)}/>
      <!-- uyluk ışığı -->
      <ellipse cx="238" cy="560" rx="12" ry="46" fill="${s.light}" opacity=".3" ${soft(7)}/>
      <ellipse cx="162" cy="560" rx="12" ry="46" fill="${s.light}" opacity=".35" ${soft(7)}/>
      <!-- baldır ışığı -->
      <ellipse cx="236" cy="726" rx="7" ry="30" fill="${s.light}" opacity=".3" ${soft(5)}/>
      <ellipse cx="164" cy="726" rx="7" ry="30" fill="${s.light}" opacity=".35" ${soft(5)}/>
      <!-- bilek ve ayak bileği -->
      <ellipse cx="217" cy="830" rx="7" ry="3.4" fill="${s.deep}" opacity=".16" ${soft(2)}/>
      <ellipse cx="183" cy="830" rx="7" ry="3.4" fill="${s.deep}" opacity=".16" ${soft(2)}/>
      <!-- dış kontur (yumuşak) -->
      <path d="M270 466 C278 540 262 616 246 662 C250 700 244 770 226 828" fill="none" stroke="${s.deep}" stroke-opacity=".2" stroke-width="1.4" ${soft(0.6)}/>
      <path d="M130 466 C122 540 138 616 154 662 C150 700 156 770 174 828" fill="none" stroke="${s.deep}" stroke-opacity=".2" stroke-width="1.4" ${soft(0.6)}/>
    </g>
    <path d="${NECK}" fill="url(#${id}-skin)"/>
    <path d="${TORSO}" fill="url(#${id}-skin)"/>
    <g clip-path="url(#${id}-clip)">
      <!-- genel ışık (sol üstten) -->
      <rect x="-100" width="600" height="900" fill="url(#${id}-light)"/>
      <!-- çene altı gölgesi -->
      <ellipse cx="200" cy="130" rx="22" ry="9" fill="${s.deep}" opacity=".35" ${soft(4)}/>
      <!-- gövde kenarı yumuşak gölge -->
      <path d="M272 210 C274 290 262 380 272 470" fill="none" stroke="${s.deep}" stroke-opacity=".2" stroke-width="14" ${soft(10)}/>
      <path d="M128 210 C126 290 138 380 128 470" fill="none" stroke="${s.deep}" stroke-opacity=".2" stroke-width="14" ${soft(10)}/>
      <!-- bacak arası -->
      <path d="M200 500 L200 880" stroke="${s.deep}" stroke-opacity=".3" stroke-width="6" ${soft(4)}/>
      <!-- omuz parlaklığı -->
      <ellipse cx="240" cy="178" rx="20" ry="6" fill="${s.light}" opacity=".4" ${soft(4)}/>
      <ellipse cx="160" cy="178" rx="20" ry="6" fill="${s.light}" opacity=".5" ${soft(4)}/>
      <!-- koltuk altı geçişi -->
      <ellipse cx="270" cy="236" rx="6" ry="14" fill="${s.deep}" opacity=".22" ${soft(4)}/>
      <ellipse cx="130" cy="236" rx="6" ry="14" fill="${s.deep}" opacity=".22" ${soft(4)}/>
      ${view === "back" ? back : front}
    </g>

  </g>
  <!-- baş (oranlanmış) -->
  <g transform="${mat(HEAD_T)}">
    <ellipse cx="166.5" cy="88" rx="4" ry="9" fill="${s.shade}"/>
    <ellipse cx="233.5" cy="88" rx="4" ry="9" fill="${s.shade}"/>
    <path d="${HEAD}" fill="url(#${id}-head)" ${edge}/>
    ${view === "back" ? "" : face}
  </g>
  ${hairCrownSVG(view, hair.style, hair.color)}`;
}

/* ---------------- saç ---------------- */
export const HAIR_STYLES = { long: "Uzun", bun: "Topuz", none: "Saçsız" };
export const HAIR_COLORS = {
  black:  { label: "Siyah",  base: "#2a221e", light: "#4a3c34", deep: "#120e0c" },
  brown:  { label: "Kahve",  base: "#4e3123", light: "#7a5038", deep: "#2a1a12" },
  chestnut: { label: "Kumral", base: "#8a6240", light: "#b88a5c", deep: "#5a3e27" },
  blonde: { label: "Sarı",   base: "#c9a56a", light: "#ecd39a", deep: "#94733e" },
  red:    { label: "Kızıl",  base: "#8e3b1f", light: "#c0612f", deep: "#5a2210" },
};

let hn = 0;
function hairDefs(c) {
  const id = `hr${++hn}`;
  return {
    id,
    defs: `<defs>
      <linearGradient id="${id}-g" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stop-color="${c.light}"/><stop offset="0.45" stop-color="${c.base}"/><stop offset="1" stop-color="${c.deep}"/>
      </linearGradient>
      <filter id="${id}-b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
    </defs>`,
  };
}

const strands = (c, lines) =>
  `<g fill="none" stroke-linecap="round">${lines.map((d, i) =>
    `<path d="${d}" stroke="${i % 3 === 0 ? c.light : c.deep}" stroke-opacity="${i % 3 === 0 ? 0.45 : 0.35}" stroke-width="${i % 3 === 0 ? 1.4 : 1.1}"/>`).join("")}</g>`;

/** Mankenin arkasında kalan saç (gövdeden önce çizilir). */
export function hairBackSVG(...args) {
  const out = _hairBackSVG(...args);
  return out ? `<g transform="${mat(HEAD_T)}">${out}</g>` : "";
}
function _hairBackSVG(view, style, colorKey) {
  if (style === "none" || view === "back") return "";
  const c = HAIR_COLORS[colorKey] || HAIR_COLORS.brown;
  const { id, defs } = hairDefs(c);
  if (style === "bun") {
    return `${defs}<circle cx="200" cy="30" r="17" fill="url(#${id}-g)"/>`;
  }
  return `${defs}
    <path d="M200 34 C160 34 148 70 150 110 C150 140 146 168 141 194 Q152 202 162 198 Q176 208 200 206 Q224 208 238 198 Q248 202 259 194 C254 168 250 140 250 110 C252 70 240 34 200 34 Z" fill="url(#${id}-g)"/>`;
}

/** Başın üstündeki saç (yüz çizgisi) — mankenin parçası, kıyafetlerin altında. */
export function hairCrownSVG(...args) {
  const out = _hairCrownSVG(...args);
  return out ? `<g transform="${mat(HEAD_T)}">${out}</g>` : "";
}
function _hairCrownSVG(view, style, colorKey) {
  if (style === "none") return "";
  const c = HAIR_COLORS[colorKey] || HAIR_COLORS.brown;
  const { id, defs } = hairDefs(c);
  if (view === "back") return ""; // arkada tüm saç üst katmanda çizilir
  const crown = `<path d="M165 96 C160 54 180 36 203 36 C228 37 242 56 236 96 C232 76 222 63 207 60 C195 68 181 72 169 84 Z" fill="url(#${id}-g)"/>
    <path d="M176 52 Q200 38 226 52" fill="none" stroke="${c.light}" stroke-width="6" stroke-opacity=".35" filter="url(#${id}-b)"/>`;
  return `${defs}${crown}${strands(c, [
    "M206 40 C190 46 176 62 170 84", "M210 42 C224 50 232 66 234 88", "M200 38 C186 50 178 64 172 80",
    "M214 46 C226 56 232 70 234 84", "M204 44 C196 52 188 60 178 72",
  ])}`;
}

/** Kıyafetlerin üstüne düşen saç (ayrı katman). */
export function hairFrontSVG(...args) {
  const out = _hairFrontSVG(...args);
  return out ? `<g transform="${mat(HEAD_T)}">${out}</g>` : "";
}
function _hairFrontSVG(view, style, colorKey) {
  if (style === "none") return "";
  const c = HAIR_COLORS[colorKey] || HAIR_COLORS.brown;
  const { id, defs } = hairDefs(c);
  if (view === "back") {
    if (style === "bun") {
      return `${defs}
        <path d="M166 92 C160 52 180 38 200 38 C220 38 240 52 234 92 C230 112 216 124 200 124 C184 124 170 112 166 92 Z" fill="url(#${id}-g)"/>
        <circle cx="200" cy="48" r="18" fill="url(#${id}-g)"/>
        ${strands(c, ["M172 96 C180 70 192 60 200 56", "M228 96 C220 70 208 60 200 56", "M188 110 C190 86 196 70 200 64", "M212 110 C210 86 204 70 200 64"])}`;
    }
    return `${defs}
      <path d="M200 34 C158 34 148 72 150 112 C150 150 146 186 142 212 Q151 221 159 216 Q167 226 177 219 Q188 229 200 221 Q212 229 223 219 Q233 226 241 216 Q249 221 258 212 C254 186 250 150 250 112 C252 72 242 34 200 34 Z" fill="url(#${id}-g)"/>
      ${strands(c, [
        "M180 48 C168 100 162 160 160 214", "M196 40 C190 100 188 160 190 222", "M206 40 C212 100 214 160 212 222",
        "M222 48 C234 100 238 160 240 214", "M170 66 C158 120 154 170 152 208", "M232 66 C244 120 248 170 250 208",
        "M188 44 C180 110 176 170 178 218", "M214 44 C222 110 226 170 224 218", "M200 38 C200 110 200 170 200 220",
      ])}
      <path d="M168 62 Q200 44 232 62" fill="none" stroke="${c.light}" stroke-width="7" stroke-opacity=".3" filter="url(#${id}-b)"/>`;
  }
  if (style === "bun") return "";
  // önden omuzların üstüne düşen iki tutam
  return `${defs}
    <path d="M170 62 C156 78 150 102 151 128 C152 148 149 166 144 184 Q150 191 156 188 Q160 195 166 190 Q172 196 178 189 Q183 192 188 184 C187 170 185 156 182 144 C178 130 173 120 171 108 C169 96 167 82 172 70 Z" fill="url(#${id}-g)"/>
    <path d="M230 62 C244 78 250 102 249 128 C248 148 251 166 256 184 Q250 191 244 188 Q240 195 234 190 Q228 196 222 189 Q217 192 212 184 C213 170 215 156 218 144 C222 130 227 120 229 108 C231 96 233 82 228 70 Z" fill="url(#${id}-g)"/>
    ${strands(c, [
      "M164 80 C156 120 154 156 148 184", "M169 92 C164 130 164 160 160 190", "M176 120 C178 150 180 170 178 188",
      "M236 80 C244 120 246 156 252 184", "M231 92 C236 130 236 160 240 190", "M224 120 C222 150 220 170 222 188",
      "M172 76 C162 110 158 150 154 186", "M228 76 C238 110 242 150 246 186",
    ])}
    <path d="M158 96 C154 120 154 140 152 160" fill="none" stroke="${c.light}" stroke-width="3" stroke-opacity=".35" filter="url(#${id}-b)"/>
    <path d="M242 96 C246 120 246 140 248 160" fill="none" stroke="${c.light}" stroke-width="3" stroke-opacity=".3" filter="url(#${id}-b)"/>`;
}


/**
 * Atkı takılıyken boyun, atkının arka halkasının ÜSTÜNE ayrıca çizilir:
 * böylece atkı boynun arkasından dolanıyormuş gibi görünür (tişörtün üstünde kalır).
 * Çene ile çakışmasın diye sahnede y=150'nin altı gösterilir.
 */
let nk = 0;
export function neckOverlaySVG(skinKey = "sand") {
  const s = SKINS[skinKey] || SKINS.sand;
  const id = `nk${++nk}`;
  const clipY = (150 - BODY_T.f) / BODY_T.d;
  return `<defs>
    <linearGradient id="${id}-g" gradientUnits="userSpaceOnUse" x1="86" x2="314" y1="0" y2="0">
      <stop offset="0" stop-color="${s.shade}"/><stop offset="0.16" stop-color="${s.base}"/>
      <stop offset="0.42" stop-color="${s.light}"/><stop offset="0.66" stop-color="${s.base}"/>
      <stop offset="0.86" stop-color="${s.base}"/><stop offset="1" stop-color="${s.shade}"/>
    </linearGradient>
    <clipPath id="${id}-c"><rect x="0" y="${clipY}" width="400" height="200"/></clipPath>
    <filter id="${id}-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
  </defs>
  <g transform="${mat(BODY_T)}" clip-path="url(#${id}-c)">
    <path d="${NECK}" fill="url(#${id}-g)"/>
    <ellipse cx="200" cy="${clipY + 4}" rx="16" ry="6" fill="${s.deep}" opacity=".28" filter="url(#${id}-b)"/>
    <path d="M187 140 C186 150 185 158 184 166 M213 140 C214 150 215 158 216 166" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="2" filter="url(#${id}-b)"/>
  </g>`;
}
