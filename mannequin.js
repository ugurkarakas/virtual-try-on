// Kodla çizilmiş kadın manken (400x900 koordinat sistemi).
export const SKINS = {
  porcelain: { label: "Porselen", base: "#f6e8de", shade: "#dcc2b0" },
  sand:      { label: "Kum",      base: "#ecdac7", shade: "#c9ad93" },
  caramel:   { label: "Karamel",  base: "#cf9f78", shade: "#a1714c" },
  espresso:  { label: "Espresso", base: "#7d5642", shade: "#553627" },
  white:     { label: "Beyaz",    base: "#f7f7f5", shade: "#d6d6d2" },
  graphite:  { label: "Grafit",   base: "#64676d", shade: "#3c3f44" },
};

// Sağ yarı kontrol noktaları, sol yarı aynalanarak üretilir.
const TORSO =
  "M200 156 L212 158 C236 162 262 168 276 184 C282 196 280 220 272 240 " +
  "C274 262 270 290 260 316 C252 336 248 352 248 368 C250 400 268 430 270 470 " +
  "C250 488 220 500 200 504 C180 500 150 488 130 470 C132 430 150 400 152 368 " +
  "C152 352 148 336 140 316 C130 290 126 262 128 240 C120 220 118 196 124 184 " +
  "C138 168 164 162 188 158 Z";

const ARM_R =
  "M272 180 C294 186 302 220 302 270 C302 300 304 330 304 350 C306 400 310 440 310 470 " +
  "C312 492 308 514 298 524 C290 530 283 521 286 506 C288 488 290 470 290 460 " +
  "C288 420 284 380 284 350 C282 320 278 282 270 240 Z";

const LEG_R =
  "M270 466 C276 540 258 610 244 660 C236 720 230 790 226 832 L230 860 " +
  "Q226 876 210 874 L203 868 L206 832 C206 780 208 720 208 662 C208 600 204 540 201 498 Z";

function mirror(d) {
  // "x y" çiftlerinin x'ini 400-x yapar
  return d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${400 - +x} ${y}`);
}

export function mannequinSVG(view = "front", skinKey = "sand") {
  const s = SKINS[skinKey] || SKINS.sand;
  const g = (id) => `
    <linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${s.shade}"/>
      <stop offset="0.42" stop-color="${s.base}"/>
      <stop offset="0.58" stop-color="${s.base}"/>
      <stop offset="1" stop-color="${s.shade}"/>
    </linearGradient>`;
  const stroke = `stroke="${s.shade}" stroke-width="0.8" stroke-opacity="0.7"`;
  const detail = `fill="none" stroke="${s.shade}" stroke-width="1.4" stroke-linecap="round" stroke-opacity="0.55"`;

  const front = `
    <path d="M152 262 Q172 294 197 270" ${detail}/>
    <path d="M248 262 Q228 294 203 270" ${detail}/>
    <ellipse cx="200" cy="392" rx="2" ry="3" fill="${s.shade}" fill-opacity="0.5"/>`;
  const back = `
    <path d="M200 176 L200 452" ${detail} stroke-opacity="0.35"/>
    <path d="M158 214 Q172 244 190 236" ${detail} stroke-opacity="0.4"/>
    <path d="M242 214 Q228 244 210 236" ${detail} stroke-opacity="0.4"/>
    <path d="M150 474 Q176 500 199 492" ${detail} stroke-opacity="0.4"/>
    <path d="M250 474 Q224 500 201 492" ${detail} stroke-opacity="0.4"/>`;

  return `
  <defs>
    ${g("mg-a")}${g("mg-l")}${g("mg-t")}
    <radialGradient id="mg-h" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" stop-color="${s.base}"/>
      <stop offset="1" stop-color="${s.shade}"/>
    </radialGradient>
  </defs>
  <ellipse cx="200" cy="878" rx="92" ry="9" fill="#000" fill-opacity="0.1"/>
  <path d="${ARM_R}" fill="url(#mg-a)" ${stroke}/>
  <path d="${mirror(ARM_R)}" fill="url(#mg-a)" ${stroke}/>
  <path d="${LEG_R}" fill="url(#mg-l)" ${stroke}/>
  <path d="${mirror(LEG_R)}" fill="url(#mg-l)" ${stroke}/>
  <path d="M188 116 L188 164 L212 164 L212 116 Z" fill="url(#mg-t)"/>
  <path d="${TORSO}" fill="url(#mg-t)" ${stroke}/>
  <ellipse cx="200" cy="84" rx="33" ry="42" fill="url(#mg-h)" ${stroke}/>
  ${view === "back" ? back : front}`;
}
