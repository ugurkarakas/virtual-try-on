// Yapay Zekâ Kabin: kişi/manken fotoğrafı + ürün görselleri + açıklama → yeni fotoğraf.
// Ücretsiz: Hugging Face'teki açık kaynak Qwen-Image-Edit Space'i tarayıcıdan çağrılır (sunucu yok).
// Günlük ücretsiz GPU kotası sınırlıdır; ücretsiz bir Hugging Face hesabının "read" token'ı girilirse kota artar.
import { AI } from "./config.js?v=20261129221721";

const GRADIO_CDN = "https://cdn.jsdelivr.net/npm/@gradio/client/dist/index.min.js";
const TOKEN_KEY = "vto-hf-token";

let gradio = null;
async function lib() {
  if (!gradio) gradio = await import(/* @vite-ignore */ GRADIO_CDN);
  return gradio;
}

export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; } };
// --- Şifreyle açılan paylaşımlı token (AES-GCM + PBKDF2) ---
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function keyFrom(pass, salt) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
export async function sealToken(token, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await keyFrom(pass, salt), new TextEncoder().encode(token)));
  return [b64(salt), b64(iv), b64(ct)].join(".");
}
export async function unlock(pass) {
  if (!AI.locked) return false;
  try {
    const [salt, iv, ct] = AI.locked.split(".").map(unb64);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await keyFrom(pass.trim().toLowerCase(), salt), ct);
    setToken(new TextDecoder().decode(pt));
    return true;
  } catch { return false; }
}
// --- Günlük hak sayacı (bu cihazda) ---
const USE_KEY = "vto-ai-uses";
const today = () => new Date().toISOString().slice(0, 10);
function uses() { try { const u = JSON.parse(localStorage.getItem(USE_KEY) || "{}"); return u.day === today() ? u : { day: today(), n: 0 }; } catch { return { day: today(), n: 0 }; } }
export const remaining = () => { const u = uses(); return u.out ? 0 : Math.max(0, AI.daily - u.n); };
function markUse(out = false) { const u = uses(); if (out) u.out = true; else u.n++; try { localStorage.setItem(USE_KEY, JSON.stringify(u)); } catch {} }

export const setToken = (t) => { try { t ? localStorage.setItem(TOKEN_KEY, t.trim()) : localStorage.removeItem(TOKEN_KEY); } catch {} };

/** Görseli en fazla `max` piksel kenarlı JPEG/PNG Blob'a küçültür (yüklemeyi hızlandırır). */
export async function toBlob(src, max = 1024) {
  const img = await new Promise((res, rej) => {
    const i = new Image();
    if (/^https?:/i.test(src)) i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Görsel açılamadı"));
    i.src = src;
  });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff"; // şeffaf ürün görselleri beyaz zeminde daha iyi anlaşılır
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
}

/** Kullanıcının açıklamasını, görsel sırasını anlatan bir talimatla birleştirir. */
export function buildPrompt({ hasPerson, garmentLabels, extra }) {
  const parts = [];
  if (hasPerson) {
    const refs = garmentLabels.map((l, i) => `the ${l} from image ${i + 2}`).join(" and ");
    parts.push(
      "Virtual try-on edit. Image 1 is the original photo of the person.",
      `Replace ONLY the matching clothing the person is wearing in image 1 with ${refs}.`,
      "Keep everything else in image 1 identical: the same face and identity, expression, hair, skin tone, body shape, pose, hands, camera framing, background and lighting. Keep all other clothes unchanged.",
      "Each new garment must keep the exact color, print pattern, fabric texture, details and cut of its product image and fit naturally with realistic folds.",
      "Do not change colors, do not restyle, do not change the pose, do not crop or zoom.",
    );
  } else {
    parts.push(`Create a photorealistic full-body fashion photo of a woman wearing ${garmentLabels.map((l, i) => `the ${l} from image ${i + 1}`).join(" and ")}, keeping the exact colors, patterns and details of each product.`);
  }
  if (extra?.trim()) parts.push(`Extra request: ${extra.trim()}`);
  return parts.join(" ");
}

/** Gradio API tanımından en uygun uç noktayı ve parametre eşlemesini bulur. */
function pickEndpoint(api) {
  let best = null;
  for (const [name, ep] of Object.entries(api.named_endpoints || {})) {
    const comps = ep.parameters.map((p) => (p.component || "").toLowerCase());
    const img = comps.filter((c) => c === "gallery" || c === "image" || c === "imageeditor").length;
    const txt = comps.filter((c) => c === "textbox").length;
    if (!img || !txt) continue;
    const score = img * 2 + txt + (/infer|edit|generate|predict|run/i.test(name) ? 3 : 0);
    if (!best || score > best.score) best = { name, ep, score };
  }
  if (!best) throw new Error("Yapay zekâ servisinin arayüzü değişmiş görünüyor (uygun uç nokta yok).");
  return best;
}

function buildArgs(ep, blobs, prompt, handle_file) {
  const args = {};
  let imgIdx = 0, promptSet = false;
  for (const p of ep.parameters) {
    const comp = (p.component || "").toLowerCase();
    const label = `${p.parameter_name || ""} ${p.label || ""}`.toLowerCase();
    let v;
    if (comp === "gallery") {
      v = blobs.slice(imgIdx).map((b) => ({ image: handle_file(b), caption: null }));
      imgIdx = blobs.length;
    } else if (comp === "image" || comp === "imageeditor") {
      v = imgIdx < blobs.length ? handle_file(blobs[imgIdx++]) : null;
    } else if (comp === "textbox" && !/neg/.test(label) && !promptSet) {
      v = prompt; promptSet = true;
    } else if (/random/.test(label) && comp === "checkbox") {
      v = true;
    } else if (/rewrite|polish|enhance/.test(label) && comp === "checkbox") {
      v = false; // dış servisle istem yeniden yazma kapalı (hızlı ve güvenilir olsun)
    } else if (/step/.test(label) && AI.steps) {
      v = AI.steps; // daha az adım = daha az GPU kotası
    } else if (/(height|width)/.test(label)) {
      v = p.parameter_has_default ? p.parameter_default : null;
    } else if (p.parameter_has_default) {
      v = p.parameter_default;
    } else {
      v = null;
    }
    args[p.parameter_name || `arg${Object.keys(args).length}`] = v;
  }
  return args;
}

function firstImageUrl(data) {
  const seen = new Set();
  const walk = (x) => {
    if (!x || typeof x !== "object" || seen.has(x)) return null;
    seen.add(x);
    if (typeof x.url === "string" && /\.(png|jpe?g|webp)(\?|$)|\/file=|gradio_api\/file/i.test(x.url)) return x.url;
    if (x.image) { const r = walk(x.image); if (r) return r; }
    for (const v of Array.isArray(x) ? x : Object.values(x)) { const r = walk(v); if (r) return r; }
    return null;
  };
  return walk(data);
}

function friendlyError(e) {
  const m = String(e?.message || e?.title || (typeof e === "object" ? JSON.stringify(e) : e) || "");
  if (/quota|exceeded your gpu|zerogpu|requested vs|maximum allowed/i.test(m)) {
    return getToken()
      ? "Bugünkü ücretsiz GPU süren doldu. Süre her gün yenilenir; yarın tekrar dene."
      : "Hesapsız ücretsiz süre bu model için yetmiyor. Aşağıdaki adımlarla ücretsiz Hugging Face token'ı ekleyip tekrar dene.";
  }
  if (/sleep|paused|building|not running/i.test(m)) return "Yapay zekâ servisi şu an uykuda ya da açılıyor. Bir dakika sonra tekrar dene.";
  if (/token|unauthor|401|403/i.test(m)) return "Hugging Face token'ı geçersiz görünüyor. Ayarlardaki token'ı kontrol et.";
  if (/fetch|network|cors|failed to/i.test(m)) return "Yapay zekâ servisine bağlanılamadı. İnternet bağlantını kontrol edip tekrar dene.";
  return "Yapay zekâ sonucu üretilemedi: " + m.slice(0, 160);
}

/**
 * @param {{ images: Blob[], prompt: string, onStatus?: (msg: string) => void }} opts
 * @returns {Promise<string>} sonuç görselinin URL'si
 */
export async function generate({ images, prompt, onStatus }) {
  try {
    onStatus?.("Yapay zekâ servisine bağlanılıyor…");
    const { Client } = await lib();
    const token = getToken();
    const app = await Client.connect(AI.space, token ? { token } : {});
    const b64 = await Promise.all(images.slice(0, AI.maxImages).map((b) => new Promise((ok, no) => {
      const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(b);
    })));
    onStatus?.("Sıraya alındı… (genelde 30–60 sn sürer)");
    const t0 = Date.now();
    const tick = setInterval(() => onStatus?.(`Üretiliyor… ${Math.round((Date.now() - t0) / 1000)} sn`), 1000);
    let res;
    try {
      res = await app.predict(AI.endpoint, {
        images_b64_json: JSON.stringify(b64), prompt, lora_adapter: AI.lora,
        seed: 0, randomize_seed: true, guidance_scale: 1, steps: AI.steps,
      });
    } finally {
      clearInterval(tick);
    }
    const out = res?.data?.[0];
    if (out && out.status && out.status !== "success") throw new Error(out.message || "Bu istek servis tarafından engellendi");
    if (out?.image) { markUse(); return out.image; }
    console.info("[YZ] sonuç", res);
    const url = firstImageUrl(res?.data ?? res);
    if (!url) throw new Error("Sonuç görseli alınamadı");
    return url;
  } catch (e) {
    console.error("[YZ] hata", e);
    if (/quota|exceeded your gpu|requested vs|maximum allowed/i.test(String(e?.message || e))) markUse(true);
    throw new Error(friendlyError(e));
  }
}
