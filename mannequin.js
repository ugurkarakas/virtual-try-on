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

export function mannequinSVG(view = "front", skinKey = "sand") {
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
  <!-- el parmak hatları -->
  <path d="M292 512 L291 522 M297 510 L297 521 M302 506 L303 516" stroke="${s.deep}" stroke-opacity=".28" stroke-width=".9"/>
  <path d="M108 512 L109 522 M103 510 L103 521 M98 506 L97 516" stroke="${s.deep}" stroke-opacity=".28" stroke-width=".9"/>`;
}
