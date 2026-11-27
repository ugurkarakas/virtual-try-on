// Hazır bağlamalı atkı: boyna dolanır, önde düğüm, iki sarkan uç ve püsküller.
export const SCARF_COLORS = {
  red:     { label: "Kırmızı", hex: "#b3262e" },
  bordo:   { label: "Bordo",   hex: "#6e1f2b" },
  mustard: { label: "Hardal",  hex: "#d19a2a" },
  cream:   { label: "Krem",    hex: "#eee2cc" },
  camel:   { label: "Deve tüyü", hex: "#b88a5a" },
  navy:    { label: "Lacivert", hex: "#1f2a44" },
  khaki:   { label: "Haki",    hex: "#6b6b3a" },
  pink:    { label: "Pudra",   hex: "#e3a7b4" },
  grey:    { label: "Gri",     hex: "#8f8f8f" },
  black:   { label: "Siyah",   hex: "#232323" },
};
export const SCARF_PATTERNS = { plain: "Düz", stripe: "Çizgili", check: "Ekose" };
export const SCARF_SIZE = { w: 160, h: 260 };

function shade(hex, amt) {
  // amt < 0 koyulaştırır, > 0 açar
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function defs(color, pattern) {
  const dark = shade(color, -0.35), light = shade(color, 0.35);
  const contrast = parseInt(color.slice(1), 16) > 0x999999 ? shade(color, -0.45) : shade(color, 0.55);
  const pat =
    pattern === "stripe"
      ? `<pattern id="sp" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
           <rect width="18" height="18" fill="${color}"/><rect y="11" width="18" height="4" fill="${contrast}"/></pattern>`
      : pattern === "check"
      ? `<pattern id="sp" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(6)">
           <rect width="24" height="24" fill="${color}"/>
           <rect width="24" height="8" y="8" fill="${contrast}" opacity=".45"/>
           <rect width="8" height="24" x="8" fill="${contrast}" opacity=".45"/>
           <rect width="24" height="1.5" y="20" fill="${light}" opacity=".6"/>
           <rect width="1.5" height="24" x="20" fill="${light}" opacity=".6"/></pattern>`
      : "";
  return {
    fill: pattern === "plain" ? color : "url(#sp)",
    dark, light,
    defs: `<defs>${pat}
      <linearGradient id="sh" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity=".14"/>
        <stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/>
      </linearGradient>
      <linearGradient id="sv" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".5" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".18"/>
      </linearGradient>
    </defs>`,
  };
}

const fringe = (x0, x1, y, color) =>
  Array.from({ length: Math.round((x1 - x0) / 3.2) }, (_, i) => {
    const x = x0 + i * 3.2 + 1;
    return `<path d="M${x} ${y} l${(i % 2 ? 0.6 : -0.6).toFixed(1)} ${8 + (i % 3)}" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`;
  }).join("");

/** Önden görünüm */
function frontSVG(color, pattern) {
  const d = defs(color, pattern);
  const piece = (path, extra = "") => `<path d="${path}" fill="${d.fill}"/><path d="${path}" fill="url(#sh)" ${extra}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260" width="480" height="780">
  ${d.defs}
  <!-- boynun arkasından dolanan kısım: boyun hizası açık, boyun önde kalır -->
  <defs>
    <linearGradient id="ng" x1="0" x2="160" y1="0" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff"/><stop offset="${(60 / 160).toFixed(3)}" stop-color="#fff"/>
      <stop offset="${(67 / 160).toFixed(3)}" stop-color="#000"/><stop offset="${(93 / 160).toFixed(3)}" stop-color="#000"/>
      <stop offset="${(100 / 160).toFixed(3)}" stop-color="#fff"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="neckgap" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="80">
      <rect width="160" height="80" fill="url(#ng)"/>
    </mask>
  </defs>
  <g mask="url(#neckgap)">
    <path d="M12 44 C26 22 56 14 80 14 C104 14 134 22 148 44 L140 52 C122 34 102 27 80 27 C58 27 38 34 20 52 Z" fill="${d.fill}"/>
    <path d="M12 44 C26 22 56 14 80 14 C104 14 134 22 148 44 L140 52 C122 34 102 27 80 27 C58 27 38 34 20 52 Z" fill="#000" opacity=".32"/>
    <path d="M18 40 C34 24 58 18 80 18" fill="none" stroke="${d.light}" stroke-opacity=".35" stroke-width="1.6"/>
  </g>

  <!-- arkadaki uç (kısa) -->
  ${piece("M72 100 C78 140 86 176 92 210 L118 202 C108 168 96 132 86 98 Z")}
  <path d="M72 100 C78 140 86 176 92 210 L118 202 C108 168 96 132 86 98 Z" fill="#000" opacity=".18"/>
  ${fringe(93, 117, 205, d.dark)}
  <!-- boyna dolanan bant -->
  ${piece("M6 44 C20 34 42 40 80 62 C118 40 140 34 154 44 C152 62 142 74 128 80 C110 90 96 96 80 98 C64 96 50 90 32 80 C18 74 8 62 6 44 Z")}
  <path d="M6 44 C20 34 42 40 80 62 C118 40 140 34 154 44" fill="none" stroke="${d.light}" stroke-opacity=".5" stroke-width="2"/>
  <g fill="none" stroke="#000" stroke-opacity=".16" stroke-width="2.4" stroke-linecap="round">
    <path d="M22 58 C40 70 60 78 78 82"/><path d="M138 58 C120 70 100 78 82 82"/>
    <path d="M30 72 C48 82 64 88 80 90"/><path d="M130 72 C112 82 96 88 80 90"/>
  </g>
  <!-- öndeki uzun uç -->
  ${piece("M56 98 C54 140 50 190 46 238 L84 242 C84 196 80 146 78 104 Z")}
  <path d="M60 120 C58 160 56 200 54 236" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="2"/>
  ${fringe(47, 83, 238, d.dark)}
  <!-- düğüm -->
  <ellipse cx="68" cy="94" rx="19" ry="15" fill="${d.fill}"/>
  <ellipse cx="68" cy="94" rx="19" ry="15" fill="url(#sh)"/>
  <ellipse cx="68" cy="94" rx="19" ry="15" fill="url(#sv)"/>
  <path d="M52 90 C60 84 76 84 84 92 M54 100 C62 104 74 104 82 98" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>
  <path d="M58 86 C64 82 72 82 78 86" fill="none" stroke="${d.light}" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

/** Arkadan görünüm: boynu saran bant */
function backSVG(color, pattern) {
  const d = defs(color, pattern);
  const band = "M6 40 C40 58 120 58 154 40 C152 62 124 80 80 80 C36 80 8 62 6 40 Z";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="480" height="270">
  ${d.defs}
  <path d="${band}" fill="${d.fill}"/><path d="${band}" fill="url(#sh)"/><path d="${band}" fill="url(#sv)"/>
  <g fill="none" stroke="#000" stroke-opacity=".16" stroke-width="2.4" stroke-linecap="round">
    <path d="M20 52 C50 66 110 66 140 52"/><path d="M30 64 C56 74 104 74 130 64"/>
  </g>
  <path d="M6 40 C40 58 120 58 154 40" fill="none" stroke="${d.light}" stroke-opacity=".45" stroke-width="2"/>
</svg>`;
}

const url = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

export function scarfImages(color = SCARF_COLORS.red.hex, pattern = "plain") {
  return {
    front: { src: url(frontSVG(color, pattern)), w: 160, h: 260, orig: null },
    back: { src: url(backSVG(color, pattern)), w: 160, h: 90, orig: null },
  };
}
