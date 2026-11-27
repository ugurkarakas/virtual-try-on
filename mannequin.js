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
  "M200 156 L212 158 C236 162 262 168 276 184 C282 196 280 220 272 240 " +
  "C274 262 270 290 260 316 C252 336 248 352 248 368 C250 400 268 430 270 470 " +
  "C250 488 220 500 200 504 C180 500 150 488 130 470 C132 430 150 400 152 368 " +
  "C152 352 148 336 140 316 C130 290 126 262 128 240 C120 220 118 196 124 184 " +
  "C138 168 164 162 188 158 Z";

const ARM_R =
  "M272 180 C294 186 302 220 302 270 C302 300 305 326 305 348 C307 398 311 440 310 470 " +
  "C312 492 308 514 298 524 C290 530 283 521 286 506 C288 488 290 470 290 460 " +
  "C288 420 284 380 284 350 C282 320 278 282 270 240 Z";

const LEG_R =
  "M270 466 C278 540 262 616 246 662 C252 700 246 770 228 832 L231 860 " +
  "Q228 876 210 874 L203 868 L207 832 C204 780 214 720 211 664 C210 610 206 548 201 498 Z";

const NECK = "M187 112 C188 130 186 150 184 164 L216 164 C214 150 212 130 213 112 Z";

function mirror(d) {
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${400 - +x} ${y}`);
}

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
  const body = `<path d="${ARM_R}"/><path d="${mirror(ARM_R)}"/><path d="${LEG_R}"/><path d="${mirror(LEG_R)}"/>
    <path d="${NECK}"/><path d="${TORSO}"/><ellipse cx="200" cy="84" rx="33" ry="42"/>`;
  const edge = `stroke="${s.deep}" stroke-opacity="0.28" stroke-width="0.8"`;
  const fid = (b) => `${id}-b${String(b).replace(".", "_")}`;
  const soft = (b) => `filter="url(#${fid(b)})"`;

  const front = `
    <!-- yüz -->
    <ellipse cx="186" cy="82" rx="8" ry="4.5" fill="${s.deep}" opacity=".22" ${soft(2)}/>
    <ellipse cx="214" cy="82" rx="8" ry="4.5" fill="${s.deep}" opacity=".22" ${soft(2)}/>
    <path d="M200 84 C199 92 197 98 196 101 Q200 104 204 101" fill="none" stroke="${s.deep}" stroke-opacity=".3" stroke-width="1.4" ${soft(1)}/>
    <ellipse cx="200" cy="111" rx="7.5" ry="2.6" fill="${s.deep}" opacity=".32" ${soft(1)}/>
    <ellipse cx="200" cy="109.5" rx="6" ry="1.2" fill="${s.light}" opacity=".35"/>
    <ellipse cx="183" cy="98" rx="7" ry="5" fill="#d98c7a" opacity=".12" ${soft(3)}/>
    <ellipse cx="217" cy="98" rx="7" ry="5" fill="#d98c7a" opacity=".12" ${soft(3)}/>
    <!-- köprücük kemikleri -->
    <path d="M160 178 Q180 186 196 181" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="2.4" ${soft(2)}/>
    <path d="M240 178 Q220 186 204 181" fill="none" stroke="${s.deep}" stroke-opacity=".28" stroke-width="2.4" ${soft(2)}/>
    <path d="M162 174 Q180 181 195 177" fill="none" stroke="${s.light}" stroke-opacity=".6" stroke-width="2" ${soft(1)}/>
    <path d="M238 174 Q220 181 205 177" fill="none" stroke="${s.light}" stroke-opacity=".6" stroke-width="2" ${soft(1)}/>
    <!-- göğüs hacmi -->
    <ellipse cx="172" cy="258" rx="28" ry="22" fill="${s.light}" opacity=".35" ${soft(6)}/>
    <ellipse cx="228" cy="258" rx="28" ry="22" fill="${s.light}" opacity=".35" ${soft(6)}/>
    <path d="M148 272 Q172 300 196 280" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="5" ${soft(4)}/>
    <path d="M252 272 Q228 300 204 280" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="5" ${soft(4)}/>
    <!-- karın -->
    <path d="M200 300 L200 382" stroke="${s.deep}" stroke-opacity=".12" stroke-width="3" ${soft(3)}/>
    <ellipse cx="200" cy="392" rx="2.4" ry="3.6" fill="${s.deep}" opacity=".45" ${soft(1)}/>
    <!-- kalça çizgisi -->
    <path d="M150 440 Q176 472 196 498" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="3" ${soft(3)}/>
    <path d="M250 440 Q224 472 204 498" fill="none" stroke="${s.deep}" stroke-opacity=".22" stroke-width="3" ${soft(3)}/>
    <!-- dizler -->
    <ellipse cx="228" cy="664" rx="12" ry="9" fill="${s.light}" opacity=".45" ${soft(3)}/>
    <ellipse cx="172" cy="664" rx="12" ry="9" fill="${s.light}" opacity=".45" ${soft(3)}/>
    <path d="M218 676 Q228 682 238 676" fill="none" stroke="${s.deep}" stroke-opacity=".25" stroke-width="2" ${soft(2)}/>
    <path d="M162 676 Q172 682 182 676" fill="none" stroke="${s.deep}" stroke-opacity=".25" stroke-width="2" ${soft(2)}/>
    <!-- ayak parmak hatları -->
    <path d="M210 866 L211 873 M216 866 L217 874 M222 866 L222 872" stroke="${s.deep}" stroke-opacity=".3" stroke-width="1"/>
    <path d="M190 866 L189 873 M184 866 L183 874 M178 866 L178 872" stroke="${s.deep}" stroke-opacity=".3" stroke-width="1"/>`;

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
    <ellipse cx="216" cy="866" rx="7" ry="5" fill="${s.light}" opacity=".5" ${soft(2)}/>
    <ellipse cx="184" cy="866" rx="7" ry="5" fill="${s.light}" opacity=".5" ${soft(2)}/>`;

  return `
  <defs>
    ${cyl("arm")}${cyl("leg")}${cyl("torso")}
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
    <clipPath id="${id}-clip">${body}</clipPath>
    ${[1, 1.5, 2, 3, 4, 6, 7, 10].map((b) => `<filter id="${fid(b)}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join("")}
  </defs>

  <!-- zemin gölgesi -->
  <ellipse cx="200" cy="878" rx="96" ry="10" fill="#000" opacity=".12" ${soft(6)}/>
  <ellipse cx="200" cy="876" rx="48" ry="5" fill="#000" opacity=".18" ${soft(3)}/>

  ${hairBackSVG(view, hair.style, hair.color)}
  <!-- gövde parçaları -->
  <path d="${ARM_R}" fill="url(#${id}-arm)" ${edge}/>
  <path d="${mirror(ARM_R)}" fill="url(#${id}-arm)" ${edge}/>
  <path d="${LEG_R}" fill="url(#${id}-leg)" ${edge}/>
  <path d="${mirror(LEG_R)}" fill="url(#${id}-leg)" ${edge}/>
  <path d="${NECK}" fill="url(#${id}-torso)"/>
  <path d="${TORSO}" fill="url(#${id}-torso)" ${edge}/>
  <ellipse cx="166.5" cy="88" rx="4" ry="9" fill="${s.shade}"/>
  <ellipse cx="233.5" cy="88" rx="4" ry="9" fill="${s.shade}"/>
  <ellipse cx="200" cy="84" rx="33" ry="42" fill="url(#${id}-head)" ${edge}/>

  <g clip-path="url(#${id}-clip)">
    <!-- genel ışık (sol üstten) -->
    <rect width="400" height="900" fill="url(#${id}-light)"/>
    <!-- çene altı gölgesi -->
    <ellipse cx="200" cy="130" rx="22" ry="9" fill="${s.deep}" opacity=".35" ${soft(4)}/>
    <!-- kol-gövde ortam gölgesi -->
    <path d="M270 200 C276 280 266 380 268 470" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="7" ${soft(4)}/>
    <path d="M130 200 C124 280 134 380 132 470" fill="none" stroke="${s.deep}" stroke-opacity=".35" stroke-width="7" ${soft(4)}/>
    <!-- bacak arası -->
    <path d="M200 500 L200 880" stroke="${s.deep}" stroke-opacity=".3" stroke-width="6" ${soft(4)}/>
    <!-- omuz parlaklığı -->
    <ellipse cx="262" cy="190" rx="14" ry="8" fill="${s.light}" opacity=".5" ${soft(4)}/>
    <ellipse cx="138" cy="190" rx="14" ry="8" fill="${s.light}" opacity=".6" ${soft(4)}/>
    ${view === "back" ? back : front}
  </g>
  ${hairCrownSVG(view, hair.style, hair.color)}
  <!-- el parmak hatları -->
  <path d="M292 512 L291 522 M297 510 L297 521 M302 506 L303 516" stroke="${s.deep}" stroke-opacity=".28" stroke-width=".9"/>
  <path d="M108 512 L109 522 M103 510 L103 521 M98 506 L97 516" stroke="${s.deep}" stroke-opacity=".28" stroke-width=".9"/>`;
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
export function hairBackSVG(view, style, colorKey) {
  if (style === "none" || view === "back") return "";
  const c = HAIR_COLORS[colorKey] || HAIR_COLORS.brown;
  const { id, defs } = hairDefs(c);
  if (style === "bun") {
    return `${defs}<circle cx="200" cy="30" r="17" fill="url(#${id}-g)"/>`;
  }
  return `${defs}
    <path d="M200 34 C160 34 148 70 150 110 C148 160 138 220 144 300 C150 322 172 332 200 332 C228 332 250 322 256 300 C262 220 252 160 250 110 C252 70 240 34 200 34 Z" fill="url(#${id}-g)"/>`;
}

/** Başın üstündeki saç (yüz çizgisi) — mankenin parçası, kıyafetlerin altında. */
export function hairCrownSVG(view, style, colorKey) {
  if (style === "none") return "";
  const c = HAIR_COLORS[colorKey] || HAIR_COLORS.brown;
  const { id, defs } = hairDefs(c);
  if (view === "back") return ""; // arkada tüm saç üst katmanda çizilir
  const crown = `<path d="M165 96 C160 54 180 36 203 36 C228 37 242 56 236 96 C232 76 222 63 207 60 C195 68 181 72 169 84 Z" fill="url(#${id}-g)"/>`;
  return `${defs}${crown}${strands(c, [
    "M206 40 C190 46 176 62 170 84", "M210 42 C224 50 232 66 234 88", "M200 38 C186 50 178 64 172 80",
    "M214 46 C226 56 232 70 234 84", "M204 44 C196 52 188 60 178 72",
  ])}`;
}

/** Kıyafetlerin üstüne düşen saç (ayrı katman). */
export function hairFrontSVG(view, style, colorKey) {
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
      <path d="M200 34 C158 34 148 72 150 112 C150 170 142 240 148 322 C162 338 182 342 200 342 C218 342 238 338 252 322 C258 240 250 170 250 112 C252 72 242 34 200 34 Z" fill="url(#${id}-g)"/>
      ${strands(c, [
        "M180 50 C166 120 162 220 166 330", "M196 40 C188 130 186 230 188 338", "M206 40 C212 130 214 230 212 338",
        "M222 50 C236 120 240 220 236 330", "M170 70 C158 140 154 240 158 320", "M232 70 C244 140 248 240 244 320",
        "M188 44 C178 140 176 240 178 334", "M214 44 C224 140 226 240 224 334",
      ])}`;
  }
  if (style === "bun") return "";
  // önden omuzların üstüne düşen iki tutam
  return `${defs}
    <path d="M170 64 C157 80 151 104 153 130 C155 162 157 204 151 282 C161 302 179 302 185 288 C186 242 186 202 184 166 C182 148 176 132 172 118 C168 104 166 88 171 72 Z" fill="url(#${id}-g)"/>
    <path d="M230 64 C243 80 249 104 247 130 C245 162 243 204 249 282 C239 302 221 302 215 288 C214 242 214 202 216 166 C218 148 224 132 228 118 C232 104 234 88 229 72 Z" fill="url(#${id}-g)"/>
    ${strands(c, [
      "M164 84 C156 140 160 220 156 280", "M170 96 C164 150 170 230 168 292", "M178 140 C180 190 182 240 180 290",
      "M236 84 C244 140 240 220 244 280", "M230 96 C236 150 230 230 232 292", "M222 140 C220 190 218 240 220 290",
    ])}`;
}
