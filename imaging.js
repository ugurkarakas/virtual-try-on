// Görsel işleme: küçültme, arka plan silme (hızlı flood-fill veya yapay zekâ), kırpma.
const MAX_SIDE = 1100;
const AI_LIB = "https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm";

export function readFileAsDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = () => rej(new Error("Dosya okunamadı"));
    r.readAsDataURL(file);
  });
}

export function loadImage(src, { cors = true } = {}) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.decoding = "async";
    if (cors && /^https?:/i.test(src)) i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Görsel açılamadı (desteklenmeyen format olabilir, örn. HEIC)"));
    i.src = src;
  });
}

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

async function toCanvas(src, max = MAX_SIDE) {
  const img = await loadImage(src);
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = canvas(img.naturalWidth * s, img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c;
}

function ctxOf(c) {
  return c.getContext("2d", { willReadFrequently: true });
}

/** Kenarlarda belirgin şeffaflık varsa görsel zaten dekupe edilmiştir. */
function hasTransparentBorder(c) {
  const { width: w, height: h } = c;
  const d = ctxOf(c).getImageData(0, 0, w, h).data;
  let clear = 0, total = 0;
  const step = Math.max(1, Math.floor((w + h) / 400));
  const check = (x, y) => { total++; if (d[(y * w + x) * 4 + 3] < 20) clear++; };
  for (let x = 0; x < w; x += step) { check(x, 0); check(x, h - 1); }
  for (let y = 0; y < h; y += step) { check(0, y); check(w - 1, y); }
  return clear / total > 0.3;
}

/**
 * Kenarlardan başlayan flood-fill ile düz arka planı siler.
 * Sadece kenara bağlı bölgeler silinir, böylece beyaz tişört gibi ürünün
 * içindeki açık renkler korunur.
 */
function floodRemove(c, tol) {
  const { width: w, height: h } = c;
  const ctx = ctxOf(c);
  const id = ctx.getImageData(0, 0, w, h);
  const p = id.data;
  const n = w * h;

  // Referans renk: kenar piksellerinin medyanı
  const rs = [], gs = [], bs = [];
  const push = (i) => { rs.push(p[i * 4]); gs.push(p[i * 4 + 1]); bs.push(p[i * 4 + 2]); };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const ref = [med(rs), med(gs), med(bs)];

  const dist = (i) => {
    const dr = p[i * 4] - ref[0], dg = p[i * 4 + 1] - ref[1], db = p[i * 4 + 2] - ref[2];
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.7;
  };

  const removed = new Uint8Array(n);
  const queue = new Int32Array(n);
  let qh = 0, qt = 0;
  const seed = (i) => { if (!removed[i] && dist(i) <= tol) { removed[i] = 1; queue[qt++] = i; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }

  // Komşu pikseller arası ani renk değişimi = ürün kenarı; dolgu burada durur.
  // Böylece beyaz fon üzerindeki beyaz ürünlerde bile ince kontur/gölge dolguyu keser.
  const edgeTol = Math.max(6, tol * 0.35);
  const step = (i, j) => {
    const dr = p[i * 4] - p[j * 4], dg = p[i * 4 + 1] - p[j * 4 + 1], db = p[i * 4 + 2] - p[j * 4 + 2];
    return Math.sqrt(dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11) * 1.7;
  };
  while (qh < qt) {
    const i = queue[qh++];
    const x = i % w;
    const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
    for (const j of nb) {
      if (j < 0 || j >= n || removed[j]) continue;
      if (dist(j) <= tol && step(i, j) <= edgeTol) { removed[j] = 1; queue[qt++] = j; }
    }
  }

  // Kenar yumuşatma: silinen bölgeye komşu ve renge yakın pikseller yarı saydam
  const soft = tol * 1.8;
  for (let i = 0; i < n; i++) {
    if (removed[i]) { p[i * 4 + 3] = 0; continue; }
    const x = i % w;
    const touches =
      (x > 0 && removed[i - 1]) || (x < w - 1 && removed[i + 1]) ||
      (i - w >= 0 && removed[i - w]) || (i + w < n && removed[i + w]);
    if (touches) {
      const d = dist(i);
      if (d < soft) p[i * 4 + 3] = Math.round(255 * Math.min(1, (d - tol) / (soft - tol) + 0.15));
    }
  }
  ctx.putImageData(id, 0, 0);
  return c;
}

/** Şeffaf olmayan alanın sınırına kırpar. */
function cropToContent(c) {
  const { width: w, height: h } = c;
  const d = ctxOf(c).getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error("Arka plan silinince görselde bir şey kalmadı. Toleransı düşürüp tekrar dene.");
  const pad = 2;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const out = canvas(x1 - x0 + 1, y1 - y0 + 1);
  out.getContext("2d").drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}

/** Yandan çekilmiş tek ayakkabı mı? (geniş ve alçak görsel) */
export const looksLikeSideShoe = (w, h) => w / h > 1.45;

/**
 * Yandan çekilmiş tek ayakkabıdan sağ/sol çift üretir.
 * Burun yönü otomatik bulunur (burun tarafı daha alçaktır); sağ ayakkabının burnu sağa,
 * sol ayakkabının burnu sola bakar, topuklar ortada buluşur. Önden bakan mankende
 * "ayaklar hafif dışa dönük" katalog duruşu gibi görünür.
 */
export async function makeShoePair(src) {
  const img = await loadImage(src);
  const w = img.naturalWidth, h = img.naturalHeight;
  const c0 = canvas(w, h);
  const x0 = ctxOf(c0);
  x0.drawImage(img, 0, 0);
  const d = x0.getImageData(0, 0, w, h).data;
  const topIn = (fromX, toX) => {
    let sum = 0, cnt = 0;
    for (let x = fromX; x < toX; x++) {
      for (let y = 0; y < h; y++) {
        if (d[(y * w + x) * 4 + 3] > 40) { sum += y; cnt++; break; }
      }
    }
    return cnt ? sum / cnt : h;
  };
  const q = Math.max(1, Math.floor(w * 0.22));
  const toeRight = topIn(w - q, w) > topIn(0, q); // sağ uç daha alçaksa burun sağda

  const gap = Math.round(w * 0.04);
  const out = canvas(w * 2 + gap, h);
  const ctx = out.getContext("2d");
  const drawFacing = (x, faceRight) => {
    ctx.save();
    if (faceRight !== toeRight) { ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); }
    else ctx.drawImage(img, x, 0);
    ctx.restore();
  };
  drawFacing(0, false);        // izleyicinin solundaki ayakkabı: burun sola
  drawFacing(w + gap, true);   // izleyicinin sağındaki ayakkabı: burun sağa
  return { src: out.toDataURL("image/png"), w: out.width, h: out.height };
}

let aiLib = null;
async function aiRemove(c, onProgress) {
  if (!aiLib) {
    onProgress?.("Yapay zekâ modeli yükleniyor…");
    aiLib = await import(/* @vite-ignore */ AI_LIB);
  }
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const out = await aiLib.removeBackground(blob, {
    output: { format: "image/png" },
    progress: (key, cur, total) => {
      if (total) onProgress?.(`Model indiriliyor… %${Math.round((cur / total) * 100)}`);
    },
  });
  onProgress?.("Arka plan siliniyor…");
  const url = URL.createObjectURL(out);
  try {
    return await toCanvas(url, 4000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * @param {string} src dataURL
 * @param {{mode:'auto'|'ai'|'none', tol:number, onProgress?:(m:string)=>void}} opts
 */
export async function processImage(src, { mode = "auto", tol = 40, onProgress } = {}) {
  onProgress?.("Görsel hazırlanıyor…");
  let c = await toCanvas(src);
  const transparent = hasTransparentBorder(c);
  const orig = transparent ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.92);
  let fallback = false;

  if (mode !== "none" && !transparent) {
    if (mode === "ai") {
      try {
        c = await aiRemove(c, onProgress);
      } catch (e) {
        console.warn("AI arka plan silme başarısız, hızlı yönteme geçiliyor", e);
        fallback = true;
        onProgress?.("Arka plan siliniyor…");
        c = floodRemove(c, tol);
      }
    } else {
      onProgress?.("Arka plan siliniyor…");
      await new Promise((r) => setTimeout(r, 16)); // arayüz güncellensin
      c = floodRemove(c, tol);
    }
  }
  c = cropToContent(c);
  return { src: c.toDataURL("image/png"), w: c.width, h: c.height, orig, fallback };
}
