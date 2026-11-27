// Kodla çizilmiş sahne fonları (400x900). Harici görsel kullanılmaz.
export const BACKDROPS = {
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
export function backdropDataURL(key, stretch = false) {
  if (key === "solid" || !BACKDROPS[key]) return null;
  const ck = key + (stretch ? ":s" : "");
  if (!cache[ck]) {
    const par = stretch ? "none" : "xMidYMid slice";
    const svg = key === "beach" ? beach(par) : studio(par);
    cache[ck] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  return cache[ck];
}
