// Kodla çizilmiş sahne fonları (400x900). Harici görsel kullanılmaz.
export const BACKDROPS = {
  paris: { label: "Paris" },
  beach: { label: "Plaj" },
  studio: { label: "Stüdyo" },
  solid: { label: "Düz renk" },
};

function beach(par = "xMidYMid slice") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 900" preserveAspectRatio="${par}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9f0f7"/>
      <stop offset="0.6" stop-color="#eaf7fb"/>
      <stop offset="1" stop-color="#f4fbfd"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#bfe9ef"/>
      <stop offset="0.45" stop-color="#5fd0d8"/>
      <stop offset="0.8" stop-color="#9fe2e4"/>
      <stop offset="1" stop-color="#e8f4ef"/>
    </linearGradient>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f1e6d6"/>
      <stop offset="0.5" stop-color="#ead9c1"/>
      <stop offset="1" stop-color="#e2cdb0"/>
    </linearGradient>
    <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0.16 0"/></filter>
  </defs>
  <rect width="400" height="900" fill="url(#sky)"/>
  <g filter="url(#blur)">
    <ellipse cx="90" cy="120" rx="140" ry="40" fill="#fff" opacity=".7"/>
    <ellipse cx="320" cy="190" rx="160" ry="36" fill="#fff" opacity=".6"/>
    <rect x="-40" y="330" width="480" height="210" fill="url(#sea)"/>
    <ellipse cx="200" cy="540" rx="320" ry="26" fill="#fbfcf8" opacity=".9"/>
  </g>
  <path d="M-20 545 C80 525 160 560 250 540 C320 526 380 548 420 540 L420 920 L-20 920 Z" fill="url(#sand)" filter="url(#soft)"/>
  <g fill="none" stroke-linecap="round" filter="url(#soft)">
    <path d="M-10 640 C70 610 150 660 240 630 C300 612 360 640 420 622" stroke="#d6c0a2" stroke-width="10" opacity=".45"/>
    <path d="M-10 735 C90 700 170 760 270 720 C330 700 380 728 420 712" stroke="#d2ba99" stroke-width="14" opacity=".4"/>
    <path d="M-10 835 C60 805 160 855 250 815 C320 790 380 822 420 806" stroke="#cdb390" stroke-width="18" opacity=".35"/>
    <path d="M-10 650 C80 625 150 668 240 640" stroke="#fbf4ea" stroke-width="5" opacity=".6"/>
    <path d="M10 745 C100 712 180 768 280 730" stroke="#fbf4ea" stroke-width="6" opacity=".55"/>
  </g>
  <rect y="540" width="400" height="360" filter="url(#grain)" opacity=".9"/>
</svg>`;
}


/** Paris: alacakaranlıkta Eyfel, Haussmann binaları, sokak lambaları — sahne derinliği için bulanık. */
function paris() {
  const rnd = (() => { let x = 7; return () => ((x = (x * 9301 + 49297) % 233280) / 233280); })();
  const windows = (x0, y0, cols, rows, w, h, gx, gy, lit) => {
    let out = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = rnd() < lit;
      out += `<rect x="${x0 + c * gx}" y="${y0 + r * gy}" width="${w}" height="${h}" rx="1.5" fill="${on ? "#ffd99a" : "#6f5e63"}" opacity="${on ? 0.9 : 0.55}"/>`;
    }
    return out;
  };
  const building = (x, w, top, color, lit) => `
    <g>
      <rect x="${x}" y="${top}" width="${w}" height="${900 - top}" fill="${color}"/>
      <path d="M${x - 6} ${top} L${x + 10} ${top - 34} L${x + w - 10} ${top - 34} L${x + w + 6} ${top} Z" fill="#5a4b55"/>
      ${windows(x + 14, top + 26, Math.floor((w - 20) / 34), 6, 16, 30, 34, 58, lit)}
      ${Array.from({ length: 6 }, (_, r) => `<rect x="${x + 6}" y="${top + 60 + r * 58}" width="${w - 12}" height="3" fill="#3f343b" opacity=".5"/>`).join("")}
    </g>`;
  const bokeh = Array.from({ length: 34 }, () => {
    const x = rnd() * 1200, y = 380 + rnd() * 380, r = 6 + rnd() * 22;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${rnd() < 0.7 ? "#ffd59a" : "#fff1d6"}" opacity="${(0.18 + rnd() * 0.3).toFixed(2)}"/>`;
  }).join("");
  const lamp = (x) => `
    <rect x="${x - 3}" y="430" width="6" height="320" fill="#2e2630"/>
    <path d="M${x - 14} 430 L${x + 14} 430 L${x + 9} 404 L${x - 9} 404 Z" fill="#2e2630"/>
    <circle cx="${x}" cy="418" r="30" fill="#ffd38a" opacity=".55"/>
    <circle cx="${x}" cy="418" r="11" fill="#fff3d2"/>`;
  // Eyfel Kulesi silueti
  const eiffel = `
    <g fill="#5f4f5c">
      <path d="M700 40 L706 40 L708 120 L716 230 L742 380 L800 560 L770 560 C752 520 728 494 703 490 C678 494 654 520 636 560 L606 560 L664 380 L690 230 L698 120 Z"/>
      <rect x="668" y="370" width="70" height="12"/>
      <rect x="684" y="226" width="38" height="8"/>
      <rect x="640" y="470" width="126" height="10"/>
    </g>
    <g stroke="#7d6a76" stroke-width="2" opacity=".7">
      <path d="M676 382 L730 470 M730 382 L676 470 M694 234 L716 370 M712 234 L690 370"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fa7cc"/>
      <stop offset="0.38" stop-color="#d9b9c0"/>
      <stop offset="0.62" stop-color="#f4cfae"/>
      <stop offset="1" stop-color="#f7e2cf"/>
    </linearGradient>
    <linearGradient id="pstreet" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b7a79e"/>
      <stop offset="1" stop-color="#7c6c68"/>
    </linearGradient>
    <radialGradient id="psun" cx="0.58" cy="0.6" r="0.5">
      <stop offset="0" stop-color="#ffe2b5" stop-opacity=".9"/>
      <stop offset="1" stop-color="#ffe2b5" stop-opacity="0"/>
    </radialGradient>
    <filter id="pblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="pbokeh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>
  <g filter="url(#pblur)">
    <rect width="1200" height="900" fill="url(#psky)"/>
    <rect width="1200" height="900" fill="url(#psun)"/>
    <!-- uzak binalar -->
    <g opacity=".55">
      ${[0, 110, 230, 330, 820, 930, 1040].map((x, i) => `<rect x="${x}" y="${470 + (i % 3) * 18}" width="120" height="200" fill="#a8939a"/><path d="M${x - 4} ${470 + (i % 3) * 18} L${x + 8} ${450 + (i % 3) * 18} L${x + 112} ${450 + (i % 3) * 18} L${x + 124} ${470 + (i % 3) * 18} Z" fill="#8f7a86"/>`).join("")}
    </g>
    ${eiffel}
    <!-- yakın binalar -->
    ${building(-20, 230, 300, "#9a8484", 0.45)}
    ${building(200, 170, 380, "#a48d8a", 0.35)}
    ${building(940, 280, 290, "#94807f", 0.5)}
    ${building(860, 110, 400, "#a28c8a", 0.3)}
    <!-- cadde -->
    <path d="M0 640 L1200 640 L1200 900 L0 900 Z" fill="url(#pstreet)"/>
    <g stroke="#6d5f5c" stroke-width="2" opacity=".35">
      ${Array.from({ length: 9 }, (_, i) => `<path d="M600 640 L${-400 + i * 250} 900"/>`).join("")}
      ${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${660 + i * i * 9} L1200 ${660 + i * i * 9}"/>`).join("")}
    </g>
    ${lamp(170)}${lamp(1040)}
  </g>
  <g filter="url(#pbokeh)">${bokeh}</g>
</svg>`;
}

function studio(par = "xMidYMid slice") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 900" preserveAspectRatio="${par}">
  <defs>
    <radialGradient id="g" cx="0.5" cy="0.38" r="0.75">
      <stop offset="0" stop-color="#fbf8f4"/><stop offset="1" stop-color="#e4dbd0"/>
    </radialGradient>
    <linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9e1d6"/><stop offset="1" stop-color="#d9cebf"/>
    </linearGradient>
  </defs>
  <rect width="400" height="900" fill="url(#g)"/>
  <path d="M0 800 Q200 770 400 800 L400 900 L0 900 Z" fill="url(#f)"/>
</svg>`;
}

const cache = {};
/** stretch=true: tam sayfa fonu için oranı serbest (geniş ekranı doldurur). */
/** Tam sayfa fonunun CSS boyutlandırması: Paris oranı korunur (cover), diğerleri esner. */
export const backdropSize = (key) => (key === "paris" ? "cover" : "100% 100%");

export function backdropDataURL(key, stretch = false) {
  if (key === "solid" || !BACKDROPS[key]) return null;
  const ck = key + (stretch ? ":s" : "");
  if (!cache[ck]) {
    const par = stretch ? "none" : "xMidYMid slice";
    const svg = key === "paris" ? paris() : key === "beach" ? beach(par) : studio(par);
    cache[ck] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  return cache[ck];
}
