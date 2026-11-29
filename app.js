import { MANNEQUIN, ZONES, SCENE_CAPTION } from "./config.js?v=20261129222207";
import { mannequinSVG, SKINS, hairFrontSVG, HAIR_STYLES, HAIR_COLORS, mapBodyBox, mapHeadBox, neckOverlaySVG } from "./mannequin.js?v=20261129222207";
import { DEMO_ITEMS } from "./demo.js?v=20261129222207";
import { scarfImages, SCARF_COLORS, SCARF_PATTERNS } from "./scarf.js?v=20261129222207";
import { BACKDROPS, backdropDataURL, backdropSize } from "./backgrounds.js?v=20261129222207";
import { processImage, readFileAsDataURL, loadImage, makeShoePair, analyzeShoe } from "./imaging.js?v=20261129222207";
import { generate as aiGenerate, buildPrompt, toBlob, getToken, setToken, remaining } from "./ai-studio.js?v=20261129222207";
import { icon, hydrateIcons } from "./icons.js?v=20261129222207";
import { saveState, loadState } from "./storage.js?v=20261129222207";

const VB_W = 400;
const VB_H = 900;

const CATS = {
  hat:    { label: "Şapka",    z: 40 },
  top:    { label: "Üst",      z: 30 },
  scarf:  { label: "Atkı",     z: 32 }, // üstün üstünde, saçın altında
  bottom: { label: "Alt",      z: 20 },
  shoes:  { label: "Ayakkabı", z: 35 }, // paçanın önünde görünsün
};
const TAB_ORDER = ["hat", "top", "scarf", "bottom", "shoes", "looks", "mannequins", "settings"];
const TAB_LABELS = { ai: "YZ Kabin", looks: "Kombinlerim", mannequins: "Mankenlerim", settings: "Ayarlar" };

const state = {
  items: [],               // {id, cat, name, front:{src,w,h,orig}, back:null|{...}, tf:{front, back}}
  worn: { hat: null, top: null, scarf: null, bottom: null, shoes: null },
  view: "front",
  tab: "top",
  selected: null,          // kategori anahtarı
  skin: "sand",
  hair: { style: "long", color: "brown" },
  bg: "#f3eee8",
  backdrop: "paris",
  backdropChosen: false,
  tuck: false,
  bgMode: "auto",
  tol: 40,
  mannequins: [],          // {id, name, front, back}  — kullanıcının manken koleksiyonu
  activeMannequin: null,   // null => varsayılan, "svg" => çizim manken, "cfg" => config.js mankeni (Penti), diğer => koleksiyondan
  looks: [],               // {id, name, date, image, view, worn, tfs, skin, bg, tuck, mannequin}
};

/* ---------------- yardımcılar ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let toastTimer;
function toast(msg, ms = 2400, action) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.toggle("has-action", !!action);
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast-act";
    b.textContent = action.label;
    b.onclick = () => { t.classList.remove("show"); action.run(); };
    t.appendChild(b);
  }
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}

const fmtPrice = (n) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(n);
/** "1.299,90" / "1299.90" / "1,299.90 TL" gibi metinleri sayıya çevirir */
function parsePrice(v) {
  let t = String(v ?? "").replace(/[^\d.,]/g, "");
  if (!t) return null;
  const lc = t.lastIndexOf(","), ld = t.lastIndexOf(".");
  if (lc > ld) t = t.replace(/\./g, "").replace(",", ".");      // 1.299,90
  else if (ld > lc && lc !== -1) t = t.replace(/,/g, "");          // 1,299.90
  else if (lc !== -1 && t.length - lc === 4) t = t.replace(/,/g, ""); // 1,299
  else t = t.replace(",", ".");
  const n = parseFloat(t);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** Sayfa HTML'inden fiyat bulmaya çalışır (JSON-LD, meta etiketleri). */
function priceFromHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  for (const sc of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const walk = (o) => {
        if (!o || typeof o !== "object") return null;
        if (Array.isArray(o)) { for (const x of o) { const r = walk(x); if (r != null) return r; } return null; }
        if (o.offers) { const r = walk(o.offers); if (r != null) return r; }
        if (o.price != null) return parsePrice(o.price);
        if (o.lowPrice != null) return parsePrice(o.lowPrice);
        if (o["@graph"]) return walk(o["@graph"]);
        return null;
      };
      const r = walk(JSON.parse(sc.textContent));
      if (r != null) return r;
    } catch {}
  }
  const sel = ['meta[property="product:price:amount"]', 'meta[property="og:price:amount"]', '[itemprop="price"]', 'meta[name="twitter:data1"]'];
  for (const q of sel) {
    const el = doc.querySelector(q);
    const v = el?.getAttribute("content") || el?.textContent;
    const p = parsePrice(v);
    if (p != null) return p;
  }
  return null;
}

/** Linki güvenli hale getirir: şema yoksa https ekler, sadece http(s) kabul eder. */
function normalizeUrl(v) {
  v = String(v || "").trim();
  if (!v) return "";
  if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch { return ""; }
}

let saveTimer;
function persist(now = false) {
  clearTimeout(saveTimer);
  const run = () => {
    const { selected, tab, ...rest } = state;
    saveState(rest).catch((e) => {
      console.error(e);
      toast("Kaydedilemedi: tarayıcı depolama alanı dolu olabilir.");
    });
  };
  if (now) run(); else saveTimer = setTimeout(run, 400);
}

const itemById = (id) => state.items.find((i) => i.id === id);
const imgFor = (item, view) => {
  if (view === "back" && item.back) return item.back;
  // Çizim mankende hazır atkının halkası boynun arkasına ayrı çizilir; katmanda sadece ön gövde
  if (item.builtin === "scarf" && item.scarfParts && view !== "back" && mannequinKey() === SVG_ID) return item.scarfParts.body;
  return item.front;
};

const SVG_ID = "svg";
const CFG_ID = "cfg";
const defaultMannequin = () => (MANNEQUIN.front && MANNEQUIN.isDefault ? CFG_ID : SVG_ID);
const mannequinKey = () => state.activeMannequin || defaultMannequin();
const usingConfigMannequin = () => mannequinKey() === CFG_ID && !!MANNEQUIN.front;
// Çizim manken oranlandığı için bölgeleri ona göre çevir (şapka başa, diğerleri gövdeye göre)
const SVG_ZONES = Object.fromEntries(Object.entries(ZONES).map(([k, z]) => [k, k === "hat" ? mapHeadBox(z) : mapBodyBox(z)]));
const zonesNow = () => (usingConfigMannequin() && MANNEQUIN.zones) || (mannequinKey() === SVG_ID ? SVG_ZONES : ZONES);
const fitNow = () => (usingConfigMannequin() ? MANNEQUIN.fit || "contain" : "contain");
const GEOM = 2; // manken oranı değişince eski yerleşimler yeniden hesaplansın
const tfKey = (view = state.view) => `${mannequinKey()}${mannequinKey() === SVG_ID ? "@" + GEOM : ""}:${view}`;

function fitTf(item, view) {
  const img = imgFor(item, view);
  const lay = item.cat === "shoes" ? item.shoe?.layout : null;
  const key = lay === "pair" ? "shoesSide" : lay === "pairTop" ? "shoesTop" : item.cat;
  const zs = zonesNow();
  const z = zs[key] || zs[item.cat];
  const zw = z.x1 - z.x0;
  const zh = z.y1 - z.y0;
  const s = Math.min(zw / img.w, zh / img.h);
  const bw = img.w * s;
  const bh = img.h * s;
  const x = (z.x0 + z.x1) / 2;
  const y = z.anchor === "bottom" ? z.y1 - bh / 2 : z.y0 + bh / 2;
  return { x, y, bw, bh, scale: 1, sx: 1, sy: 1, rot: 0, flip: 1, op: 1 };
}

function tfFor(item, view = state.view) {
  if (!item.tf) item.tf = {};
  const k = tfKey(view);
  if (!item.tf[k]) item.tf[k] = fitTf(item, view);
  return item.tf[k];
}

function zFor(cat) {
  if (state.tuck && cat === "top") return CATS.bottom.z;
  if (state.tuck && cat === "bottom") return CATS.top.z;
  return CATS[cat].z;
}

/* ---------------- manken ---------------- */
function mannequinSrc(view = state.view) {
  const key = mannequinKey();
  if (key === SVG_ID) return null;
  if (key === CFG_ID) return MANNEQUIN[view] || MANNEQUIN.front || null;
  const m = state.mannequins.find((x) => x.id === key);
  if (m) return view === "back" ? m.back || m.front : m.front;
  return null;
}

function renderMannequin() {
  const custom = mannequinSrc();
  const svg = $("#mannequin");
  const img = $("#mannequin-img");
  if (custom) {
    const active = state.mannequins.find((x) => x.id === state.activeMannequin);
    if (active?.noCors) img.removeAttribute("crossorigin"); else img.setAttribute("crossorigin", "anonymous");
    img.style.objectFit = fitNow();
    img.src = custom;
    img.hidden = false;
    svg.style.display = "none";
  } else {
    img.hidden = true;
    img.removeAttribute("src");
    svg.style.display = "";
    svg.innerHTML = mannequinSVG(state.view, state.skin, state.hair);
    updateScarfUnder();
  }
  const stage = $("#stage");
  stage.style.backgroundColor = state.bg;
  stage.style.backgroundImage = "none";
  const bd = backdropDataURL(state.backdrop, true);
  const pbg = $("#page-bg");
  pbg.style.backgroundImage = bd ? `url("${bd}")` : "none";
  pbg.style.backgroundSize = backdropSize(state.backdrop);
  pbg.style.backgroundPosition = "center bottom";
  document.body.classList.toggle("has-backdrop", !!bd);
  document.body.classList.toggle("backdrop-paris", state.backdrop === "paris");
  const cap = $("#scene-caption");
  cap.textContent = SCENE_CAPTION[state.backdrop] || "";
  cap.hidden = !cap.textContent;
}

/* ---------------- saç (kıyafetlerin üstüne düşen kısım) ---------------- */
const HAIR_Z = 33; // üst/alt kıyafetin üstünde, ayakkabı ve şapkanın altında
function hairOverlay(view = state.view) {
  if (mannequinKey() !== SVG_ID) return "";
  return hairFrontSVG(view, state.hair.style, state.hair.color);
}

/* ---------------- hassas bölge bulanıklığı ---------------- */
function censorRegions(view = state.view) {
  if (!usingConfigMannequin() || !MANNEQUIN.censor) return [];
  return (MANNEQUIN.censor[view] || []).filter((r) => !state.worn[r.coveredBy]);
}

function censorHTML(regions) {
  return regions.map((r) => `<span class="censor" style="left:${(r.x0 / VB_W) * 100}%;top:${(r.y0 / VB_H) * 100}%;width:${((r.x1 - r.x0) / VB_W) * 100}%;height:${((r.y1 - r.y0) / VB_H) * 100}%"></span>`).join("");
}

function renderCensor() {
  $("#censor-layer").innerHTML = censorHTML(censorRegions());
}

/** Dışa aktarmada bulanık bölgeleri canvas'a çizer (mankenin bulanık kopyasını elips içine kırpar). */
function drawCensor(ctx, img, dx, dy, dw, dh) {
  const regions = censorRegions();
  if (!regions.length) return;
  for (const r of regions) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, (r.x1 - r.x0) / 2, (r.y1 - r.y0) / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = "blur(16px)";
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.filter = "blur(16px)";
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }
}

/* ---------------- katmanlar ---------------- */
const layerEls = {};

function layerStyle(el, item) {
  const t = tfFor(item);
  const w = t.bw * t.scale;
  const h = t.bh * t.scale;
  el.style.left = ((t.x - w / 2) / VB_W) * 100 + "%";
  el.style.top = ((t.y - h / 2) / VB_H) * 100 + "%";
  el.style.width = (w / VB_W) * 100 + "%";
  el.style.height = (h / VB_H) * 100 + "%";
  el.style.transform = `rotate(${t.rot}deg) scale(${t.flip * t.sx}, ${t.sy})`;
  el.style.opacity = t.op;
}

function renderLayers() {
  const root = $("#layers");
  root.innerHTML = "";
  for (const k of Object.keys(layerEls)) delete layerEls[k];
  let any = false;
  for (const cat of Object.keys(CATS)) {
    const item = itemById(state.worn[cat]);
    if (!item) continue;
    any = true;
    const el = document.createElement("img");
    el.className = "layer" + (state.selected === cat ? " selected" : "");
    el.src = imgFor(item, state.view).src;
    el.alt = CATS[cat].label;
    el.draggable = false;
    el.dataset.cat = cat;
    el.style.zIndex = zFor(cat);
    layerStyle(el, item);
    root.appendChild(el);
    layerEls[cat] = el;
  }
  const loopMk = scarfOverlayMarkup();
  if (loopMk) {
    const l = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    l.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    l.setAttribute("class", "hair-layer scarf-loop-layer");
    l.setAttribute("aria-hidden", "true");
    l.style.zIndex = SCARF_LOOP_Z;
    l.innerHTML = loopMk;
    root.appendChild(l);
  }
  const hair = hairOverlay();
  if (hair) {
    const h = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    h.setAttribute("viewBox", `0 0 ${VB_W} ${VB_H}`);
    h.setAttribute("class", "hair-layer");
    h.setAttribute("aria-hidden", "true");
    h.style.zIndex = HAIR_Z;
    h.innerHTML = hair;
    root.appendChild(h);
  }
  $("#stage-empty").hidden = any;
  renderComboPrice();
  renderCensor();
  updateScarfUnder();
}

function updateLayer(cat) {
  const el = layerEls[cat];
  const item = itemById(state.worn[cat]);
  if (el && item) layerStyle(el, item);
  if (cat === "scarf") updateScarfUnder();
}

/* ---------------- sekmeler & dolap ---------------- */
function renderTabs() {
  const nav = $("#tabs");
  nav.innerHTML = "";
  for (const key of TAB_ORDER) {
    const b = document.createElement("button");
    b.className = "tab" + (state.tab === key ? " active" : "");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", state.tab === key);
    if (key === "settings") {
      b.textContent = TAB_LABELS.settings;
    } else if (key === "ai") {
      b.innerHTML = `${icon("sparkle", 15)}<span>${TAB_LABELS.ai}</span>`;
      b.classList.add("tab-ai");
    } else if (TAB_LABELS[key]) {
      const n = key === "looks" ? state.looks.length : state.mannequins.length;
      b.innerHTML = `${TAB_LABELS[key]}${n ? ` <span class="count">${n}</span>` : ""}`;
    } else {
      const n = state.items.filter((i) => i.cat === key).length;
      b.innerHTML = `${CATS[key].label}${n ? ` <span class="count">${n}</span>` : ""}${state.worn[key] ? '<span class="dot" aria-label="giyili"></span>' : ""}`;
    }
    b.onclick = () => { state.tab = key; renderTabs(); renderGrid(); };
    nav.appendChild(b);
  }
}

const busyTiles = new Map(); // tempId -> {cat, msg}

function renderGrid() {
  const grid = $("#grid");
  const settings = $("#settings");
  if (state.tab === "settings") {
    grid.hidden = true;
    settings.hidden = false;
    syncSettings();
    return;
  }
  grid.hidden = false;
  settings.hidden = true;
  grid.innerHTML = "";

  if (document.body.classList.contains("mode-ai")) return renderAI(grid);
  if (state.tab === "looks") return renderLooks(grid);
  if (state.tab === "mannequins") return renderMannequins(grid);

  const cat = state.tab;
  const add = document.createElement("label");
  add.className = "tile add";
  add.innerHTML = `<span class="plus">${icon("upload", 24)}</span><span>${CATS[cat].label} yükle</span><input type="file" accept="image/*,.webp,.avif,.png,.jpg,.jpeg" multiple />`;
  add.querySelector("input").onchange = (e) => {
    addFiles([...e.target.files], cat);
    e.target.value = "";
  };
  grid.appendChild(add);

  for (const [tid, b] of busyTiles) {
    if (b.cat !== cat) continue;
    const t = document.createElement("div");
    t.className = "tile";
    t.innerHTML = `<div class="busy" data-busy="${tid}">${b.msg}</div>`;
    grid.appendChild(t);
  }

  const list = state.items.filter((i) => i.cat === cat);
  for (const item of list) {
    const worn = state.worn[cat] === item.id;
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tile" + (worn ? " worn" : "");
    t.setAttribute("aria-pressed", worn);
    t.setAttribute("aria-label", `${item.name}${worn ? " (giyili)" : ""}`);
    t.innerHTML = `<img src="${imgFor(item, state.view).src}" alt="" />
      ${worn ? '<span class="badge">Giyili</span>' : ""}
      ${item.builtin ? '<span class="std-badge">Standart · renk seç</span>' : item.back ? '<span class="back-badge">ön + arka</span>' : ""}
      ${item.builtin ? "" : `<span class="del" role="button" aria-label="Dolaptan sil">${icon("x", 15)}</span>`}
      ${item.link ? `<span class="shop" role="link" aria-label="Ürün sayfasını aç">${icon("cart", 14)}</span>` : ""}`;
    t.onclick = (e) => {
      if (e.target.closest(".del")) { deleteItem(item.id); return; }
      if (e.target.closest(".shop")) { window.open(item.link, "_blank", "noopener"); return; }
      toggleWear(item);
    };
    grid.appendChild(t);
  }
  if (!list.length && ![...busyTiles.values()].some((b) => b.cat === cat)) {
    const p = document.createElement("p");
    p.className = "empty-note";
    p.textContent = "Henüz ürün yok. Ürün fotoğrafı yükle ya da üstteki “Örnekler” ile dene.";
    grid.appendChild(p);
  }
}

/* ---------------- Yapay Zekâ Kabin ---------------- */
// Form durumu (oturum içi): kişi fotoğrafı + en fazla 2 ürün görseli + açıklama
const AI_TYPES = { top: ["Üst", "top"], jacket: ["Ceket", "jacket"], dress: ["Elbise", "dress"], bottom: ["Alt", "bottom garment (pants or skirt)"], shoes: ["Ayakkabı", "shoes"], hat: ["Şapka", "hat"], bag: ["Çanta", "bag"] };
const ai = { person: null, garments: [], extra: "", busy: false, result: null, status: "" };
// Taslak (görseller + açıklama + son sonuç) kalıcı tutulur; sayfa yenilense de kaybolmaz
function saveAIDraft() {
  state.aiDraft = { person: ai.person ? { url: ai.person.url } : null, garments: ai.garments.map((g) => ({ url: g.url, type: g.type })), extra: ai.extra, result: ai.result };
  persist();
}
function loadAIDraft() {
  const d = state.aiDraft;
  if (!d) return;
  ai.person = d.person ? { url: d.person.url } : null;
  ai.garments = (d.garments || []).map((g) => ({ url: g.url, type: AI_TYPES[g.type] ? g.type : "top" }));
  ai.extra = d.extra || "";
  ai.result = d.result || null;
}

async function aiSlotFromFile(file) {
  const url = await readFileAsDataURL(file);
  // yüklenen fotoğrafı makul boyuta indir (taslak hafif kalsın)
  const blob = await toBlob(url, 1280);
  const small = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
  return { url: small };
}

function renderAI(grid) {
  grid.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.className = "ai-panel";
  const free = 1 + 2 - (ai.person ? 1 : 0) - ai.garments.length;
  wrap.innerHTML = `
    <div class="ai-intro">
      <h2>Yapay zekâ ile dene</h2>
      <p>1 · Kendi fotoğrafını ekle &nbsp; 2 · Ürünü ekle ve türünü seç &nbsp; 3 · Oluştur</p>
    </div>
    <div class="ai-slots">
      <div class="ai-slot person ${ai.person ? "filled" : ""}" data-slot="person">
        ${ai.person ? `<img src="${ai.person.url}" alt="" /><button class="ai-x" data-rm="person" aria-label="Kaldır">${icon("x", 14)}</button>` : `
          <label class="ai-add">${icon("upload", 22)}<b>Fotoğrafın</b><small>boydan çekilmiş</small><input type="file" accept="image/*,.webp,.avif" data-up="person" /></label>`}
        <span class="ai-tag">1</span>
      </div>
      ${ai.garments.map((g, i) => `
        <div class="ai-slot filled">
          <img src="${g.url}" alt="" /><button class="ai-x" data-rm="${i}" aria-label="Kaldır">${icon("x", 14)}</button>
          <span class="ai-tag">${i + 2}</span>
          <select class="ai-type" data-type="${i}" aria-label="Ürün türü">${Object.entries(AI_TYPES).map(([k, [tr]]) => `<option value="${k}" ${g.type === k ? "selected" : ""}>${tr}</option>`).join("")}</select>
        </div>`).join("")}
      ${ai.garments.length < (ai.person ? 2 : 3) ? `
        <div class="ai-slot">
          <label class="ai-add">${icon("plus", 22)}<b>Ürün ekle</b><small>ürün görseli</small><input type="file" accept="image/*,.webp,.avif" data-up="garment" /></label>
        </div>` : ""}
    </div>
    <div class="ai-picker" hidden></div>
    <label class="ai-field">
      <span>Not <small>(isteğe bağlı)</small></span>
      <textarea rows="2" maxlength="600" placeholder="Örn: ceketin önü açık olsun">${escapeHtml(ai.extra)}</textarea>
    </label>
    <button class="btn primary ai-go" type="button" ${ai.busy ? "disabled" : ""}>${icon("sparkle", 17)} <span>${ai.busy ? "Üretiliyor…" : "Yapay zekâ ile oluştur"}</span></button>
    <p class="ai-status" ${ai.status ? "" : "hidden"}>${escapeHtml(ai.status)}</p>
    ${ai.result ? `
      <div class="ai-result">
        <img src="${ai.result}" alt="Yapay zekâ sonucu" />
        <div class="row">
          <button class="btn ghost small ic-chip" type="button" data-dl>${icon("download", 15)}<span>İndir</span></button>
          <button class="btn primary small ic-chip" type="button" data-save>${icon("heart", 15)}<span>Kombinlerime kaydet</span></button>
        </div>
      </div>` : ""}
    ${getToken() && remaining() === 0 ? `
    <div class="ai-backup">
      <p>Bugünkü ücretsiz hakkın bitti (yarın yenilenir). Yedek olarak şunlarda deneyebilirsin:</p>
      <div class="row2">
        <button class="btn ghost ai-ext" type="button" data-ext="gemini">${icon("external", 16)} <span>Gemini ile dene</span></button>
        <button class="btn ghost ai-ext" type="button" data-ext="chatgpt">${icon("external", 16)} <span>ChatGPT ile dene</span></button>
      </div>
      <small>Telefonda paylaş menüsünden <b>Gemini</b> ya da <b>ChatGPT</b>'yi seç. Bilgisayarda görseller indirilir, açıklama kopyalanır; açılan sayfada görselleri ekleyip açıklamayı yapıştır.</small>
    </div>` : ""}
    ${getToken() ? `<p class="ai-left">${icon("sparkle", 14)} Bugün kalan hak: <b>${remaining()}</b></p>` : `
    <form class="ai-lock">
      <input type="password" autocomplete="off" placeholder="Hugging Face token (hf_…)" data-pass />
      <button class="btn primary small" type="submit">Bağla</button>
    </form>`}`;
  grid.appendChild(wrap);

  // olaylar
  wrap.querySelectorAll("input[data-up]").forEach((inp) => inp.onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const slot = await aiSlotFromFile(f);
    if (inp.dataset.up === "person") { ai.person = slot; ai.garments = ai.garments.slice(0, 2); }
    else ai.garments.push({ ...slot, type: "top" });
    saveAIDraft();
    renderGrid();
  });
  wrap.querySelectorAll("[data-rm]").forEach((b) => b.onclick = () => {
    if (b.dataset.rm === "person") ai.person = null; else ai.garments.splice(+b.dataset.rm, 1);
    saveAIDraft();
    renderGrid();
  });
  wrap.querySelector("[data-stage]")?.addEventListener("click", async () => {
    const c = await renderCanvas();
    const url = c.toDataURL("image/jpeg", 0.92);
    ai.person = { url };
    ai.garments = ai.garments.slice(0, 2);
    saveAIDraft();
    renderGrid();
  });
  wrap.querySelector("[data-pick]")?.addEventListener("click", () => {
    const pk = wrap.querySelector(".ai-picker");
    const EN = { hat: "hat", top: "top", scarf: "scarf", bottom: "bottom garment", shoes: "shoes" };
    pk.hidden = !pk.hidden;
    pk.innerHTML = state.items.filter((i) => CATS[i.cat]).map((i) =>
      `<button type="button" data-item="${i.id}" title="${escapeHtml(i.name)}"><img src="${i.front.src}" alt="" /></button>`).join("") || "<p>Dolap boş.</p>";
    pk.querySelectorAll("[data-item]").forEach((b) => b.onclick = async () => {
      const it = itemById(b.dataset.item);
      if (!it || ai.garments.length >= (ai.person ? 2 : 3)) return;
      ai.garments.push({ url: it.front.src, label: EN[it.cat] || "clothing item" });
      saveAIDraft();
      renderGrid();
    });
  });
  wrap.querySelector("textarea").addEventListener("input", (e) => { ai.extra = e.target.value; });
  wrap.querySelector("textarea").addEventListener("change", saveAIDraft);
  wrap.querySelectorAll("[data-type]").forEach((s) => s.onchange = () => { ai.garments[+s.dataset.type].type = s.value; saveAIDraft(); });
  wrap.querySelector(".ai-lock")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = wrap.querySelector("[data-pass]").value.trim();
    if (!/^hf_[A-Za-z0-9]{10,}$/.test(v)) { toast("Token 'hf_' ile başlamalı."); return; }
    setToken(v); toast("Bağlandı, keyifli denemeler!", 1800); renderGrid();
  });  wrap.querySelector("[data-dl]")?.addEventListener("click", () => downloadDataURL(ai.result, "yapay-zeka-kombin.jpg"));
  wrap.querySelector("[data-save]")?.addEventListener("click", saveAIResult);
  wrap.querySelector(".ai-go").onclick = runAI;
  wrap.querySelectorAll(".ai-ext").forEach((b) => b.onclick = () => openExternal(b.dataset.ext));
}

/** Yedek: aynı görselleri ve açıklamayı Gemini'ye aktarır (paylaş menüsü ya da indir + kopyala). */
const EXT = { gemini: ["Gemini", "https://gemini.google.com/app"], chatgpt: ["ChatGPT", "https://chatgpt.com/"] };
async function openExternal(which = "gemini") {
  const [extName, extUrl] = EXT[which] || EXT.gemini;
  if (!ai.garments.length) { toast("En az bir ürün görseli ekle."); return; }
  const urls = [...(ai.person ? [ai.person.url] : []), ...ai.garments.map((g) => g.url)];
  const prompt = buildPrompt({ hasPerson: !!ai.person, garmentLabels: ai.garments.map((g) => AI_TYPES[g.type]?.[1] || "clothing item"), extra: ai.extra })
    + (ai.person ? " Image 1 is the person photo, the following images are the products." : "");
  const files = await Promise.all(urls.map(async (u, i) => {
    const b = await toBlob(u, 1280);
    return new File([b], i === 0 && ai.person ? "1-kisi.jpg" : `${i + 1}-urun.jpg`, { type: b.type || "image/jpeg" });
  }));
  try { await navigator.clipboard.writeText(prompt); } catch {}
  if (navigator.canShare?.({ files })) {
    try { await navigator.share({ files, text: prompt }); return; } catch (e) { if (e?.name === "AbortError") return; }
  }
  for (const f of files) downloadDataURL(URL.createObjectURL(f), f.name);
  window.open(extUrl, "_blank", "noopener");
  toast(`Görseller indirildi, açıklama kopyalandı. ${extName}'de görselleri ekleyip yapıştır.`, 5000);
}

async function runAI() {
  if (ai.busy) return;
  if (!getToken()) { toast("Önce token'ı gir."); document.querySelector("[data-pass]")?.focus(); return; }
  if (!ai.garments.length) { toast("En az bir ürün görseli ekle."); return; }
  ai.busy = true; ai.status = "Hazırlanıyor…"; ai.result = null;
  renderGrid();
  const setStatus = (m) => {
    ai.status = m;
    const el = document.querySelector(".ai-status");
    if (el) { el.hidden = false; el.textContent = m; }
  };
  try {
    const images = await Promise.all([...(ai.person ? [ai.person.url] : []), ...ai.garments.map((g) => g.url)].map((u) => toBlob(u)));
    const prompt = buildPrompt({ hasPerson: !!ai.person, garmentLabels: ai.garments.map((g) => AI_TYPES[g.type]?.[1] || "clothing item"), extra: ai.extra });
    const url = await aiGenerate({ images, prompt, onStatus: setStatus });
    // Sonucu kalıcı tutmak için veri URL'sine çevir (Space'teki dosya geçicidir)
    const blob = await (await fetch(url)).blob();
    ai.result = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    ai.status = "";
    saveAIDraft();
    toast("Yapay zekâ görseli hazır.");
  } catch (e) {
    ai.status = e.message;
  } finally {
    ai.busy = false;
    renderGrid();
  }
}

function saveAIResult() {
  if (!ai.result) return;
  const name = prompt("Kombinine bir isim ver:", `YZ Kombin ${state.looks.length + 1}`);
  if (name === null) return;
  state.looks.push({
    id: uid(), name: (name.trim() || "YZ Kombin").slice(0, 60), date: Date.now(), image: ai.result, ai: true,
    view: "front", worn: {}, tfs: {}, skin: state.skin, hair: { ...state.hair }, bg: state.bg,
    backdrop: state.backdrop, tuck: state.tuck, mannequin: mannequinKey(),
  });
  persist(true);
  renderTabs();
  toast("Kombinlerine kaydedildi.");
}

/* ---------------- kombin koleksiyonu ---------------- */
const fmtDate = (t) => new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

function renderLooks(grid) {
  if (!state.looks.length) {
    grid.innerHTML = `<p class="empty-note">Henüz kayıtlı kombin yok. Mankeni giydirip üstteki <b>Kaydet</b>'e bas; kombinlerin burada birikir ve sen silmedikçe kalır.</p>`;
    return;
  }
  for (const look of [...state.looks].reverse()) {
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tile look";
    t.setAttribute("aria-label", `${look.name} kombinini mankene giydir`);
    t.innerHTML = `<img src="${look.image}" alt="" />
      <span class="meta"><b>${escapeHtml(look.name)}</b>${fmtDate(look.date)}${(() => { const s = sumPrices(lookLinks(look)); return s ? `<span class="price-tag">${fmtPrice(s.total)}</span>` : ""; })()}</span>
      <span class="dl" role="button" aria-label="PNG indir">${icon("download", 15)}</span>
      <span class="ren" role="button" aria-label="İsmini değiştir">${icon("pencil", 14)}</span>
      ${lookLinks(look).some((l) => l.url || l.price != null) ? `<span class="shop" role="button" aria-label="Ürün linkleri ve fiyat">${icon("cart", 14)}</span>` : ""}
      <span class="del" role="button" aria-label="Kombini sil">${icon("x", 15)}</span>`;
    t.onclick = (e) => {
      if (e.target.closest(".del")) {
        if (confirm(`“${look.name}” kombini silinsin mi?`)) {
          state.looks = state.looks.filter((l) => l.id !== look.id);
          renderAll(); persist();
        }
        return;
      }
      if (e.target.closest(".dl")) { downloadDataURL(look.image, `${slug(look.name)}.jpg`); return; }
      if (e.target.closest(".ren")) {
        const nm = prompt("Kombinin yeni ismi:", look.name);
        if (nm !== null && nm.trim()) { look.name = nm.trim().slice(0, 60); renderGrid(); persist(true); }
        return;
      }
      if (e.target.closest(".shop")) { showLookLinks(look); return; }
      restoreLook(look);
    };
    grid.appendChild(t);
  }
}

function lookLinks(look) {
  return Object.keys(CATS).map((cat) => {
    const it = itemById(look.worn[cat]);
    return it ? { cat, name: it.name, url: it.link || "", price: it.price ?? null } : null;
  }).filter(Boolean);
}
const sumPrices = (list) => {
  const priced = list.filter((l) => l.price != null);
  return priced.length ? { total: priced.reduce((a, l) => a + l.price, 0), count: priced.length, of: list.length } : null;
};
function renderComboPrice() {
  const box = $("#combo-price");
  const list = Object.keys(CATS).map((c) => itemById(state.worn[c])).filter(Boolean).map((it) => ({ price: it.price ?? null }));
  const sum = sumPrices(list);
  box.hidden = !sum;
  if (sum) box.innerHTML = `Kombin fiyatı<b>${fmtPrice(sum.total)}</b>${sum.count < sum.of ? `<small>${sum.of - sum.count} üründe fiyat yok</small>` : ""}`;
}

function fmtLongDate(t) {
  return new Date(t).toLocaleString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long", hour: "2-digit", minute: "2-digit" });
}
function fmtRelative(t) {
  const rtf = new Intl.RelativeTimeFormat("tr", { numeric: "auto" });
  const diff = (t - Date.now()) / 1000;
  const steps = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [unit, sec] of steps) if (Math.abs(diff) >= sec) return rtf.format(Math.round(diff / sec), unit);
  return "az önce";
}

let dialogLook = null;
function showLookLinks(look) {
  dialogLook = look;
  $("#ld-thumb").src = look.image;
  $("#ld-title").textContent = look.name;
  $("#ld-date").innerHTML = `<span class="ld-when">${icon("calendar", 14)} ${escapeHtml(fmtLongDate(look.date))}</span><span class="rel">${escapeHtml(fmtRelative(look.date))}</span>`;
  const ul = $("#links-list");
  ul.innerHTML = "";
  for (const l of lookLinks(look)) {
    const it = itemById(look.worn[l.cat]);
    const li = document.createElement("li");
    li.innerHTML = `
      <img class="ld-pimg" alt="" src="${it ? (it.builtin === "scarf" ? it.front.src : imgFor(it, "front").src) : ""}" />
      <div class="ld-info"><span class="ld-cat">${CATS[l.cat].label}</span><span class="ld-name"></span></div>
      <div class="ld-right">
        ${l.price != null ? `<span class="ld-price">${fmtPrice(l.price)}</span>` : '<span class="ld-price muted">Fiyat yok</span>'}
        ${l.url ? `<a class="ld-buy" target="_blank" rel="noopener">Satın al ${icon("external", 13)}</a>` : '<span class="ld-nolink">Link yok</span>'}
      </div>`;
    li.querySelector(".ld-name").textContent = l.name;
    if (l.url) li.querySelector(".ld-buy").href = l.url;
    ul.appendChild(li);
  }
  const sum = sumPrices(lookLinks(look));
  $("#links-total").innerHTML = sum
    ? `<small>KOMBİN FİYATI</small><b>${fmtPrice(sum.total)}</b>${sum.count < sum.of ? `<small>${sum.of - sum.count} üründe fiyat yok</small>` : ""}`
    : `<small>KOMBİN FİYATI</small><b>—</b><small>Ürünlere fiyat eklenmemiş</small>`;
  $("#links-dialog").showModal();
}

function restoreLook(look) {
  let missing = 0;
  for (const cat of Object.keys(CATS)) {
    const id = look.worn[cat];
    const item = id && itemById(id);
    if (id && !item) missing++;
    state.worn[cat] = item ? id : null;
    if (item && look.tfs[id]) item.tf = JSON.parse(JSON.stringify(look.tfs[id]));
  }
  Object.assign(state, { view: look.view, skin: look.skin, bg: look.bg, tuck: look.tuck, backdrop: look.backdrop || "solid", hair: look.hair || state.hair });
  state.activeMannequin = [SVG_ID, CFG_ID].includes(look.mannequin) || state.mannequins.some((m) => m.id === look.mannequin) ? look.mannequin : null;
  state.selected = null;
  syncView();
  renderAll();
  persist();
  window.scrollTo({ top: 0, behavior: "smooth" });
  toast(missing ? `Kombin yüklendi (${missing} ürün dolaptan silinmiş).` : `“${look.name}” mankene giydirildi.`);
}

async function saveLook() {
  if (!Object.values(state.worn).some(Boolean)) { toast("Önce mankene bir şey giydir."); return; }
  const n = state.looks.length + 1;
  const name = prompt("Kombinine bir isim ver:", `Kombin ${n}`);
  if (name === null) return; // vazgeçti
  const c = await renderCanvas();
  const tfs = {};
  for (const id of Object.values(state.worn)) if (id) tfs[id] = JSON.parse(JSON.stringify(itemById(id)?.tf || {}));
  state.looks.push({
    id: uid(), name: (name.trim() || `Kombin ${n}`).slice(0, 60), date: Date.now(),
    image: c.toDataURL("image/jpeg", 0.88),
    view: state.view, worn: { ...state.worn }, tfs,
    skin: state.skin, hair: { ...state.hair }, bg: state.bg, backdrop: state.backdrop, tuck: state.tuck, mannequin: mannequinKey(),
  });
  persist(true);
  renderTabs();
  if (state.tab === "looks") renderGrid();
  toast(`“${state.looks[state.looks.length - 1].name}” kombinlerine kaydedildi.`);
}

/* ---------------- manken koleksiyonu ---------------- */
function renderMannequins(grid) {
  const add = document.createElement("label");
  add.className = "tile add mq";
  add.innerHTML = `<span class="plus">${icon("upload", 24)}</span><span>Manken fotoğrafı ekle</span><input type="file" accept="image/*,.webp,.avif,.png,.jpg,.jpeg" />`;
  add.querySelector("input").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const m = { id: uid(), name: `Manken ${state.mannequins.length + 1}`, front: await shrinkDataURL(f), back: null };
    state.mannequins.push(m);
    state.activeMannequin = m.id;
    state.view = "front";
    syncView(); renderAll(); persist(true);
    toast(`${m.name} kaydedildi ve seçildi.`);
  };
  grid.appendChild(add);

  const link = document.createElement("button");
  link.type = "button";
  link.className = "tile add mq";
  link.innerHTML = `<span class="plus">${icon("link", 24)}</span><span>Bağlantıdan ekle</span><span style="font-size:11px">ön + arka görsel URL'si</span>`;
  link.onclick = addMannequinFromUrl;
  grid.appendChild(link);

  if (MANNEQUIN.front) {
    const cfg = document.createElement("button");
    cfg.type = "button";
    const on = mannequinKey() === CFG_ID;
    cfg.className = "tile mq" + (on ? " active" : "");
    cfg.innerHTML = `<img src="${MANNEQUIN.front}" alt="" crossorigin="anonymous" style="object-fit:${MANNEQUIN.fit || "contain"}" />
      <span class="censor-layer">${censorHTML((MANNEQUIN.censor?.front) || [])}</span>
      ${on ? '<span class="badge">Seçili</span>' : ""}
      <span class="meta"><b>${escapeHtml(MANNEQUIN.name || "Hazır manken")}</b>Uyluğa kadar · şapka/ayakkabı yok</span>`;
    cfg.onclick = () => { state.activeMannequin = CFG_ID; renderAll(); persist(); };
    grid.appendChild(cfg);
  }

  const def = document.createElement("button");
  def.type = "button";
  const svgOn = mannequinKey() === SVG_ID;
  def.className = "tile mq" + (svgOn ? " active" : "");
  def.innerHTML = `<svg viewBox="0 0 400 900">${mannequinSVG("front", state.skin, state.hair)}</svg>
    ${svgOn ? '<span class="badge">Seçili</span>' : ""}
    <span class="meta"><b>Gerçekçi manken</b>Tam boy · şapka ve ayakkabı dahil</span>`;
  def.onclick = () => { state.activeMannequin = SVG_ID; renderAll(); persist(); };
  grid.appendChild(def);

  for (const m of state.mannequins) {
    const active = state.activeMannequin === m.id;
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tile mq" + (active ? " active" : "");
    t.innerHTML = `<img src="${m.front}" alt="" />
      ${active ? '<span class="badge">Seçili</span>' : ""}
      <span class="del" role="button" aria-label="Mankeni sil">${icon("x", 15)}</span>
      <label class="addback">${m.back ? "Arkayı değiştir" : "+ Arka görsel"}<input type="file" accept="image/*,.webp,.avif,.png,.jpg,.jpeg" /></label>`;
    t.querySelector(".addback input").onchange = async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      m.back = await shrinkDataURL(f);
      state.activeMannequin = m.id;
      state.view = "back";
      syncView(); renderAll(); persist(true);
      toast(`${m.name} için arka görsel kaydedildi.`);
    };
    t.onclick = (e) => {
      if (e.target.closest(".addback")) return;
      if (e.target.closest(".del")) {
        if (confirm(`“${m.name}” koleksiyondan silinsin mi?`)) {
          state.mannequins = state.mannequins.filter((x) => x.id !== m.id);
          if (state.activeMannequin === m.id) state.activeMannequin = null;
          renderAll(); persist(true);
        }
        return;
      }
      state.activeMannequin = m.id;
      renderAll(); persist();
    };
    grid.appendChild(t);
  }
}

async function addMannequinFromUrl() {
  const front = prompt("Ön manken görselinin bağlantısı (https://…png):");
  if (!front) return;
  const back = prompt("Arka manken görselinin bağlantısı (yoksa boş bırak):") || null;
  toast("Görseller kontrol ediliyor…", 6000);
  const urls = [front.trim(), back ? back.trim() : null].filter(Boolean);
  let noCors = false;
  try {
    for (const u of urls) await loadImage(u);
  } catch {
    // Site CORS izni vermiyorsa görsel yine gösterilebilir ama PNG'ye eklenemez
    try {
      for (const u of urls) await loadImage(u, { cors: false });
      noCors = true;
    } catch {
      toast("Görsel açılamadı. Bağlantıyı kontrol et.", 4000);
      return;
    }
  }
  const m = { id: uid(), name: `Manken ${state.mannequins.length + 1}`, front: urls[0], back: back ? urls[1] : null, noCors };
  if (noCors) setTimeout(() => toast("Bu site dışarıdan çizime izin vermiyor: manken ekranda görünür ama PNG/kombin görseline eklenmez.", 5000), 2600);
  state.mannequins.push(m);
  state.activeMannequin = m.id;
  state.view = "front";
  syncView(); renderAll(); persist(true);
  toast(`${m.name} kaydedildi ve seçildi.`);
}

async function shrinkDataURL(file, max = 1400) {
  const src = await readFileAsDataURL(file);
  const img = await loadImage(src);
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  if (s === 1 && file.size < 1.5e6) return src;
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return file.type === "image/png" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.9);
}

const escapeHtml = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const slug = (t) => String(t).toLowerCase().replace(/[^a-z0-9ğüşıöç]+/gi, "-").replace(/^-|-$/g, "") || "kombin";

function downloadDataURL(href, name) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function setBusy(tid, msg) {
  const b = busyTiles.get(tid);
  if (!b) return;
  b.msg = msg;
  const el = document.querySelector(`[data-busy="${tid}"]`);
  if (el) el.textContent = msg;
}

function toggleWear(item) {
  if (state.worn[item.cat] === item.id) {
    if (state.selected === item.cat) {
      state.worn[item.cat] = null;
      select(null);
    } else {
      select(item.cat);
    }
  } else {
    // Yeni giyilen kıyafet her zaman standart konumdan başlar (eski kaydırmalar unutulur)
    item.tf = {};
    state.worn[item.cat] = item.id;
    state.selected = item.cat;
  }
  renderAll();
  persist();
}

function deleteItem(id) {
  const item = itemById(id);
  if (!item) return;
  state.items = state.items.filter((i) => i.id !== id);
  if (state.worn[item.cat] === id) {
    state.worn[item.cat] = null;
    if (state.selected === item.cat) state.selected = null;
  }
  renderAll();
  persist();
}

/* ---------------- yükleme ---------------- */
async function addFiles(files, cat) {
  const imgs = files.filter((f) => f.type.startsWith("image/"));
  if (!imgs.length) return;
  for (const file of imgs) {
    const tid = uid();
    busyTiles.set(tid, { cat, msg: "Hazırlanıyor…" });
    renderGrid();
    try {
      const orig = await readFileAsDataURL(file);
      const res = await processImage(orig, {
        mode: state.bgMode, tol: state.tol,
        onProgress: (m) => setBusy(tid, m),
      });
      if (res.fallback) toast("Yapay zekâ modeli yüklenemedi, hızlı yöntem kullanıldı.");
      const item = {
        id: uid(), cat,
        name: file.name.replace(/\.[^.]+$/, "").slice(0, 40) || CATS[cat].label,
        front: { src: res.src, w: res.w, h: res.h, orig: res.orig },
        back: null, tf: {},
      };
      if (cat === "shoes") {
        const a = await analyzeShoe(res.src);
        if (a.components === 1) {
          await setShoeLayout(item, a.kind === "side" ? "pair" : "pairTop");
          toast(a.kind === "side"
            ? "Yandan çekilmiş tek ayakkabı algılandı, sağ/sol çift yapıldı."
            : "Çapraz çekilmiş tek ayakkabı algılandı, öne döndürülüp çift yapıldı.", 3400);
        }
      }
      state.items.push(item);
      state.worn[cat] = item.id;
      state.selected = cat;
    } catch (err) {
      console.error(err);
      toast(err.message || "Görsel işlenemedi");
    } finally {
      busyTiles.delete(tid);
      renderAll();
      persist();
    }
  }
}

async function setBackImage(file) {
  const item = itemById(state.worn[state.selected]);
  if (!item || !file) return;
  toast("Arka görsel işleniyor…", 6000);
  try {
    const orig = await readFileAsDataURL(file);
    const res = await processImage(orig, { mode: state.bgMode, tol: state.tol });
    item.back = { src: res.src, w: res.w, h: res.h, orig: res.orig };
    for (const k of Object.keys(item.tf)) if (k.endsWith(":back")) delete item.tf[k];
    state.view = "back";
    syncView();
    renderAll();
    persist();
    toast("Arka görsel eklendi, arka görünüme geçildi.");
  } catch (err) {
    toast(err.message || "Görsel işlenemedi");
  }
}

async function reprocessSelected() {
  const item = itemById(state.worn[state.selected]);
  if (!item) return;
  const slotKey = state.view === "back" && item.back ? "back" : "front";
  const slot = item[slotKey];
  if (!slot.orig) { toast("Bu ürün için orijinal görsel yok."); return; }
  toast("Arka plan yeniden siliniyor…", 6000);
  try {
    const res = await processImage(slot.orig, { mode: state.bgMode, tol: state.tol });
    item[slotKey] = { src: res.src, w: res.w, h: res.h, orig: slot.orig };
    if (item.shoe && slotKey === "front") {
      const layout = item.shoe.layout;
      item.shoe = { layout: "single", single: { ...item.front } };
      if (layout !== "single") await setShoeLayout(item, layout);
    }
    item.tf[tfKey()] = null;
    renderAll();
    persist();
    toast(`Tamam (tolerans ${state.tol}).`);
  } catch (err) {
    toast(err.message || "İşlem başarısız");
  }
}

/* ---------------- hazır bağlamalı atkı ---------------- */
function scarfUnderMarkup(view = state.view) {
  if (view === "back" || mannequinKey() !== SVG_ID) return "";
  const item = itemById(state.worn.scarf);
  if (!item?.scarfParts) return "";
  const t = tfFor(item, view);
  return `<g transform="translate(${t.x} ${t.y}) rotate(${t.rot}) scale(${t.scale * t.sx * t.flip} ${t.scale * t.sy})" opacity="${t.op}">
    <image href="${item.scarfParts.loop.src}" x="${-t.bw / 2}" y="${-t.bh / 2}" width="${t.bw}" height="${t.bh}" preserveAspectRatio="none"/></g>`;
}
// Atkı halkası + üstüne çizilen boyun: tişört (30) < halka/boyun (31) < atkı önü (32) < saç (33)
const SCARF_LOOP_Z = 31;
function scarfOverlayMarkup(view = state.view) {
  const loop = scarfUnderMarkup(view);
  return loop ? loop + neckOverlaySVG(state.skin) : "";
}
function updateScarfUnder() {
  const g = document.querySelector("#layers .scarf-loop-layer");
  if (g) g.innerHTML = scarfOverlayMarkup();
}

function ensureBuiltinScarf() {
  const old = state.items.find((i) => i.builtin === "scarf");
  if (old) {
    if (!old.scarfParts) { // eski kayıt: parçaları üret
      const img = scarfImages(old.scarf.color, old.scarf.pattern);
      Object.assign(old, { front: img.front, back: img.back, scarfParts: img.parts });
    }
    return;
  }
  const color = SCARF_COLORS.red.hex, pattern = "plain";
  const img = scarfImages(color, pattern);
  state.items.unshift({
    id: uid(), cat: "scarf", name: "Bağlamalı atkı", builtin: "scarf",
    scarf: { color, pattern }, front: img.front, back: img.back, scarfParts: img.parts, tf: {},
  });
}

function setScarfStyle(item, patch) {
  item.scarf = { ...item.scarf, ...patch };
  const img = scarfImages(item.scarf.color, item.scarf.pattern);
  item.front = img.front;
  item.back = img.back;
  item.scarfParts = img.parts;
  renderLayers();
  renderGrid();
  renderAdjust();
  persist();
}

function renderScarfOpts(item) {
  const box = $("#scarf-opts");
  box.hidden = item?.builtin !== "scarf";
  if (box.hidden) return;
  const cols = $("#scarf-colors");
  cols.innerHTML = "";
  for (const [key, c] of Object.entries(SCARF_COLORS)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch" + (item.scarf.color === c.hex ? " active" : "");
    b.style.background = c.hex;
    b.title = c.label;
    b.setAttribute("aria-label", `Atkı rengi: ${c.label}`);
    b.onclick = () => setScarfStyle(item, { color: c.hex });
    cols.appendChild(b);
  }
  const pats = $("#scarf-patterns");
  pats.innerHTML = "";
  for (const [key, label] of Object.entries(SCARF_PATTERNS)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (item.scarf.pattern === key ? " active" : "");
    b.textContent = label;
    b.onclick = () => setScarfStyle(item, { pattern: key });
    pats.appendChild(b);
  }
  $("#scarf-custom").value = item.scarf.color;
}

/* ---------------- ayakkabı: yan görselden çift ---------------- */
const SHOE_LAYOUTS = ["single", "pair", "pairTop"];
const SHOE_LABELS = { single: "Tek görsel", pair: "Çift · yandan çekim", pairTop: "Çift · çapraz/üstten çekim" };

async function setShoeLayout(item, layout) {
  if (!item.shoe) item.shoe = { layout: "single", single: { ...item.front } };
  item.shoe.pairs ||= {};
  if (item.shoe.pair && !item.shoe.pairs.pair) item.shoe.pairs.pair = item.shoe.pair; // eski kayıt
  if (layout === "pair" || layout === "pairTop") {
    if (!item.shoe.pairs[layout]) item.shoe.pairs[layout] = await makeShoePair(item.shoe.single.src, layout === "pair" ? "side" : "top");
    item.front = { ...item.shoe.pairs[layout], orig: item.shoe.single.orig };
  } else {
    item.front = { ...item.shoe.single };
  }
  item.shoe.layout = layout;
  item.tf = {};
}

/* ---------------- seçim & ayar paneli ---------------- */
function select(cat) {
  state.selected = cat && state.worn[cat] ? cat : null;
  document.body.classList.toggle("editing", !!state.selected);
  for (const [c, el] of Object.entries(layerEls)) el.classList.toggle("selected", c === state.selected);
  renderAdjust();
}

function renderAdjust() {
  const panel = $("#adjust");
  const item = state.selected && itemById(state.worn[state.selected]);
  document.body.classList.toggle("editing", !!item);
  if (!item) { panel.hidden = true; renderScarfOpts(null); return; }
  panel.hidden = false;
  $("#adj-title").textContent = `${CATS[item.cat].label} · ${state.view === "back" ? "arka" : "ön"}`;
  renderScarfOpts(item);
  const li = $("#c-link"), lo = $("#c-link-open");
  if (document.activeElement !== li) li.value = item.link || "";
  lo.hidden = !item.link;
  if (item.link) lo.href = item.link;
  const pi = $("#c-price");
  if (document.activeElement !== pi) pi.value = item.price != null ? item.price.toFixed(2).replace(".", ",") : "";
  $("#c-price-fetch").hidden = !item.link;
  const shoeBtn = $("#c-shoe");
  shoeBtn.hidden = item.cat !== "shoes";
  shoeBtn.querySelector("span").textContent = `Ayakkabı: ${SHOE_LABELS[item.shoe?.layout || "single"]}`;
  const t = tfFor(item);
  const set = (id, v, label) => { $(id).value = v; $(id.replace("#c-", "#v-")).textContent = label; };
  set("#c-scale", Math.round(t.scale * 100), Math.round(t.scale * 100) + "%");
  set("#c-sx", Math.round(t.sx * 100), Math.round(t.sx * 100) + "%");
  set("#c-sy", Math.round(t.sy * 100), Math.round(t.sy * 100) + "%");
  set("#c-rot", Math.round(t.rot), Math.round(t.rot) + "°");
  set("#c-op", Math.round(t.op * 100), Math.round(t.op * 100) + "%");
}

function selTf() {
  const item = state.selected && itemById(state.worn[state.selected]);
  return item ? tfFor(item) : null;
}

function bindAdjust() {
  const map = { "#c-scale": ["scale", 100], "#c-sx": ["sx", 100], "#c-sy": ["sy", 100], "#c-rot": ["rot", 1], "#c-op": ["op", 100] };
  for (const [id, [key, div]] of Object.entries(map)) {
    $(id).addEventListener("input", (e) => {
      const t = selTf();
      if (!t) return;
      t[key] = +e.target.value / div;
      updateLayer(state.selected);
      renderAdjust();
      persist();
    });
  }

  $("#adjust").addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    const t = selTf();
    if (!t) return;
    const step = 4;
    if (act === "bigger") t.scale = clamp(t.scale * 1.05, 0.3, 2.2);
    if (act === "smaller") t.scale = clamp(t.scale / 1.05, 0.3, 2.2);
    if (act === "up") t.y -= step;
    if (act === "down") t.y += step;
    if (act === "left") t.x -= step;
    if (act === "right") t.x += step;
    if (act === "flip") t.flip *= -1;
    updateLayer(state.selected);
    renderAdjust();
    persist();
  });

  $("#adj-more").onclick = () => {
    const fine = $("#adj-fine");
    fine.hidden = !fine.hidden;
    $("#adj-more").setAttribute("aria-expanded", !fine.hidden);
    $("#adj-more").querySelector("span").textContent = fine.hidden ? "İnce ayar" : "Gizle";
  };
  const lock = () => {
    if (!state.selected) return;
    select(null);
    persist();
    toast("Kıyafet sabitlendi.", 1600);
  };
  $("#adj-done").onclick = lock;
  $("#stage-done").onclick = lock;
  $("#c-reset").onclick = () => {
    const item = itemById(state.worn[state.selected]);
    if (!item) return;
    item.tf[tfKey()] = null;
    updateLayer(state.selected);
    renderAdjust();
    persist();
  };
  const saveLink = () => {
    const item = itemById(state.worn[state.selected]);
    if (!item) return;
    const raw = $("#c-link").value;
    const url = normalizeUrl(raw);
    if (raw.trim() && !url) { toast("Geçerli bir web adresi gir (https://…)"); return; }
    if ((item.link || "") === url) return;
    item.link = url;
    $("#c-link").value = url;
    renderGrid();
    renderAdjust();
    persist();
    toast(url ? "Ürün linki kaydedildi." : "Ürün linki kaldırıldı.", 1600);
  };
  $("#c-link").addEventListener("change", saveLink);
  const setPrice = (p) => {
    const item = itemById(state.worn[state.selected]);
    if (!item) return;
    item.price = p;
    $("#c-price").value = p != null ? p.toFixed(2).replace(".", ",") : "";
    renderComboPrice();
    renderGrid();
    persist();
  };
  $("#c-price").addEventListener("change", (e) => {
    const raw = e.target.value.trim();
    const p = raw ? parsePrice(raw) : null;
    if (raw && p == null) { toast("Fiyatı sayı olarak gir (örn. 499,90)"); return; }
    setPrice(p);
    toast(p != null ? `Fiyat: ${fmtPrice(p)}` : "Fiyat kaldırıldı.", 1600);
  });
  $("#c-price").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
  $("#c-price-fetch").onclick = async () => {
    const item = itemById(state.worn[state.selected]);
    if (!item?.link) return;
    toast("Fiyat aranıyor…", 8000);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch(item.link, { signal: ctrl.signal, credentials: "omit" });
      clearTimeout(timer);
      const p = priceFromHtml(await res.text());
      if (p == null) throw new Error("bulunamadı");
      setPrice(p);
      toast(`Fiyat bulundu: ${fmtPrice(p)}`);
    } catch {
      toast("Bu site fiyatın otomatik okunmasına izin vermiyor; fiyatı elle gir.", 4200);
      $("#c-price").focus();
    }
  };
  $("#c-link").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.blur(); } });
  $("#scarf-custom").addEventListener("input", (e) => {
    const item = itemById(state.worn[state.selected]);
    if (item?.builtin === "scarf") setScarfStyle(item, { color: e.target.value });
  });
  $("#c-shoe").onclick = async () => {
    const item = itemById(state.worn[state.selected]);
    if (!item || item.cat !== "shoes") return;
    const cur = SHOE_LAYOUTS.indexOf(item.shoe?.layout || "single");
    await setShoeLayout(item, SHOE_LAYOUTS[(cur + 1) % SHOE_LAYOUTS.length]);
    toast(SHOE_LABELS[item.shoe.layout]);
    renderAll();
    persist();
  };
  $("#c-remove").onclick = () => {
    if (!state.selected) return;
    state.worn[state.selected] = null;
    state.selected = null;
    renderAll();
    persist();
  };
  $("#c-back").onchange = (e) => { setBackImage(e.target.files[0]); e.target.value = ""; };
  $("#c-reprocess").onclick = reprocessSelected;
}

/* ---------------- sahne etkileşimi (sürükle, pinch, tekerlek) ---------------- */
function bindStage() {
  const stage = $("#stage");
  // Hareketler sadece manken kutusunda değil, çevresindeki tüm sahne alanında algılanır;
  // böylece parmak kutunun dışından başlasa/çıksa da büyütme ve sürükleme devam eder.
  const area = document.querySelector(".stage-area");
  const pointers = new Map();
  let gesture = null;

  const unitsPerPx = () => VB_W / stage.getBoundingClientRect().width;

  const snapshot = () => {
    const t = selTf();
    if (!t) { gesture = null; return; }
    const pts = [...pointers.values()];
    if (pts.length === 1) {
      gesture = { type: "drag", sx: pts[0].x, sy: pts[0].y, x: t.x, y: t.y };
    } else if (pts.length >= 2) {
      const [a, b] = pts;
      gesture = {
        type: "pinch",
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        ang: Math.atan2(b.y - a.y, b.x - a.x),
        cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2,
        scale: t.scale, rot: t.rot, x: t.x, y: t.y,
      };
    }
  };

  area.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, input, label, select")) return; // görünüm butonları vb. normal çalışsın
    const layer = e.target.closest(".layer");
    // Seçili parça yokken kutunun dışındaki dokunuşlar sayfayı kaydırabilsin
    if (!layer && !state.selected && !stage.contains(e.target)) return;
    // Sabit (seçili olmayan) kıyafete ilk dokunuş sadece düzenleme modunu açar; taşımaz
    if (pointers.size === 0 && layer && state.selected !== layer.dataset.cat) {
      select(layer.dataset.cat);
      e.preventDefault();
      return;
    }
    if (pointers.size === 0) {
      if (layer) select(layer.dataset.cat);
      else if (state.selected) {
        // Boş alana tek dokunuş: seçimi bırak (ama ikinci parmak pinch için kalsın)
      }
    }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, onLayer: !!layer });
    try { area.setPointerCapture(e.pointerId); } catch {}
    snapshot();
    e.preventDefault();
  });

  area.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = pointers.get(e.pointerId);
    p.x = e.clientX; p.y = e.clientY; p.moved = true;
    const t = selTf();
    if (!t || !gesture) return;
    const k = unitsPerPx();
    if (gesture.type === "drag") {
      t.x = gesture.x + (p.x - gesture.sx) * k;
      t.y = gesture.y + (p.y - gesture.sy) * k;
    } else if (pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      t.scale = clamp(gesture.scale * (dist / gesture.dist), 0.3, 2.2);
      t.rot = clamp(gesture.rot + ((ang - gesture.ang) * 180) / Math.PI, -45, 45);
      t.x = gesture.x + ((a.x + b.x) / 2 - gesture.cx) * k;
      t.y = gesture.y + ((a.y + b.y) / 2 - gesture.cy) * k;
    }
    updateLayer(state.selected);
  });

  const end = (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    // Boş alana dokunup bırakınca seçimi kaldır
    if (pointers.size === 0 && !p.onLayer && !p.moved && gesture?.type !== "pinch") select(null);
    snapshot();
    if (pointers.size === 0) { renderAdjust(); persist(); }
  };
  area.addEventListener("pointerup", end);
  area.addEventListener("pointercancel", end);
  area.addEventListener("lostpointercapture", end);

  area.addEventListener("wheel", (e) => {
    const t = selTf();
    if (!t) return;
    e.preventDefault();
    t.scale = clamp(t.scale * Math.exp(-e.deltaY * 0.0015), 0.3, 2.2);
    updateLayer(state.selected);
    renderAdjust();
    persist();
  }, { passive: false });

  stage.addEventListener("keydown", (e) => {
    const t = selTf();
    if (!t) return;
    const s = e.shiftKey ? 10 : 1;
    const moves = { ArrowUp: [0, -s], ArrowDown: [0, s], ArrowLeft: [-s, 0], ArrowRight: [s, 0] };
    if (moves[e.key]) {
      e.preventDefault();
      t.x += moves[e.key][0];
      t.y += moves[e.key][1];
      updateLayer(state.selected);
      persist();
    } else if (e.key === "Escape") {
      select(null);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      $("#c-remove").click();
    }
  });
}

/* ---------------- görünüm ---------------- */
function syncView() {
  document.querySelectorAll(".seg").forEach((b) => {
    const on = b.dataset.view === state.view;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on);
  });
}

function bindView() {
  document.querySelectorAll(".seg").forEach((b) => {
    b.onclick = () => {
      state.view = b.dataset.view;
      syncView();
      renderAll();
      persist();
      if (state.view === "back") {
        const missing = Object.values(state.worn).some((id) => id && !itemById(id)?.back);
        if (missing) toast("Arka görseli olmayan ürünlerde ön görsel gösteriliyor.");
      }
    };
  });
}

/* ---------------- ayarlar ---------------- */
function syncSettings() {
  document.querySelectorAll('input[name="bgmode"]').forEach((r) => (r.checked = r.value === state.bgMode));
  $("#tolerance").value = state.tol;
  $("#tol-val").textContent = state.tol;
  $("#bg").value = state.bg;
  $("#bg-row").hidden = state.backdrop !== "solid";
  const hs = $("#hair-styles");
  hs.innerHTML = "";
  for (const [key, label] of Object.entries(HAIR_STYLES)) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "chip" + (state.hair.style === key ? " active" : "");
    el.textContent = label;
    el.onclick = () => { state.hair = { ...state.hair, style: key }; renderMannequin(); renderLayers(); syncSettings(); persist(); };
    hs.appendChild(el);
  }
  const hc = $("#hair-colors");
  hc.innerHTML = "";
  hc.hidden = state.hair.style === "none";
  for (const [key, c] of Object.entries(HAIR_COLORS)) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "swatch" + (state.hair.color === key ? " active" : "");
    el.style.background = `linear-gradient(135deg, ${c.light}, ${c.base} 55%, ${c.deep})`;
    el.title = c.label;
    el.setAttribute("aria-label", `Saç rengi: ${c.label}`);
    el.onclick = () => { state.hair = { ...state.hair, color: key }; renderMannequin(); renderLayers(); syncSettings(); persist(); };
    hc.appendChild(el);
  }
  const bds = $("#backdrops");
  bds.innerHTML = "";
  for (const [key, b] of Object.entries(BACKDROPS)) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "chip" + (state.backdrop === key ? " active" : "");
    el.textContent = b.label;
    el.onclick = () => { state.backdrop = key; state.backdropChosen = true; renderMannequin(); syncSettings(); persist(); };
    bds.appendChild(el);
  }
  $("#tuck").checked = state.tuck;
  const sw = $("#swatches");
  sw.innerHTML = "";
  for (const [key, s] of Object.entries(SKINS)) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch" + (state.skin === key ? " active" : "");
    b.style.background = `linear-gradient(90deg, ${s.shade}, ${s.base}, ${s.shade})`;
    b.title = s.label;
    b.setAttribute("aria-label", s.label);
    b.onclick = () => { state.skin = key; renderMannequin(); syncSettings(); persist(); };
    sw.appendChild(b);
  }
}

function bindSettings() {
  document.querySelectorAll('input[name="bgmode"]').forEach((r) =>
    r.addEventListener("change", () => { state.bgMode = r.value; persist(); })
  );
  $("#tolerance").addEventListener("input", (e) => {
    state.tol = +e.target.value;
    $("#tol-val").textContent = state.tol;
    persist();
  });
  $("#bg").addEventListener("input", (e) => { state.bg = e.target.value; renderMannequin(); persist(); });
  $("#tuck").addEventListener("change", (e) => { state.tuck = e.target.checked; renderLayers(); persist(); });

  $("#btn-clear").onclick = () => {
    if (!confirm("Dolaptaki tüm ürünler silinsin mi? Kayıtlı kombinlerin ve mankenlerin kalır.")) return;
    state.items = [];
    state.worn = { hat: null, top: null, scarf: null, bottom: null, shoes: null };
    state.selected = null;
    renderAll();
    persist(true);
    toast("Dolap boşaltıldı. Kombinlerin ve mankenlerin duruyor.");
  };
}

/* ---------------- örnek ürünler ---------------- */
async function addDemo() {
  // Aynı örnek ikinci kez eklenmesin (önceki sürümde ad ile eklenmiş olanları da tanı)
  const has = (d) => state.items.some((i) => i.demo === d.name || (!i.demo && i.name === d.name && i.front?.src === d.src));
  const missing = DEMO_ITEMS.filter((d) => !has(d));
  if (!missing.length) {
    toast("Örnek ürünler zaten dolapta.");
    return;
  }
  for (const d of missing) {
    const img = await loadImage(d.src);
    const item = {
      id: uid(), cat: d.cat, name: d.name, demo: d.name,
      front: { src: d.src, w: img.naturalWidth, h: img.naturalHeight, orig: null },
      back: null, tf: {},
    };
    if (d.side) await setShoeLayout(item, "pair");
    if (d.back) {
      const bi = await loadImage(d.back);
      item.back = { src: d.back, w: bi.naturalWidth, h: bi.naturalHeight, orig: null };
    }
    state.items.push(item);
    if (d.wear && !state.worn[d.cat]) state.worn[d.cat] = item.id;
  }
  state.selected = null;
  renderAll();
  persist();
  toast(missing.length === DEMO_ITEMS.length ? "Örnek ürünler dolaba eklendi." : `${missing.length} eksik örnek ürün eklendi.`);
}

/** Eski sürümde "Örnekler"e her basışta çoğalan örnek ürünleri teke indirir. */
function dedupeDemos() {
  const names = new Set(DEMO_ITEMS.map((d) => d.name));
  const isDemo = (i) => names.has(i.name) && [i.front?.src, i.shoe?.single?.src].some((x) => x?.startsWith("data:image/svg"));
  const keep = new Map();
  const wornIds = new Set(Object.values(state.worn).filter(Boolean));
  const usedInLooks = new Set(state.looks.flatMap((l) => Object.values(l.worn || {}).filter(Boolean)));
  for (const i of state.items) {
    if (!isDemo(i)) continue;
    const prev = keep.get(i.name);
    // Giyili ya da bir kombinde kullanılan kopyayı tercih et
    const score = (x) => (wornIds.has(x.id) ? 2 : 0) + (usedInLooks.has(x.id) ? 1 : 0);
    if (!prev || score(i) > score(prev)) keep.set(i.name, i);
  }
  const before = state.items.length;
  state.items = state.items.filter((i) => {
    if (!isDemo(i)) return true;
    const k = keep.get(i.name) === i;
    if (k) i.demo = i.name;
    return k;
  });
  if (state.items.length !== before) {
    for (const [cat, id] of Object.entries(state.worn)) if (id && !itemById(id)) state.worn[cat] = null;
    persist(true);
  }
}

/* ---------------- dışa aktar ---------------- */
async function renderCanvas() {
  const S = 2;
  const caption = SCENE_CAPTION[state.backdrop] || "";
  const CAP = caption ? 64 : 0; // yazı için üst bant
  const c = document.createElement("canvas");
  c.width = VB_W * S;
  c.height = (VB_H + CAP) * S;
  const ctx = c.getContext("2d");
  ctx.scale(S, S);
  ctx.fillStyle = state.bg;
  ctx.fillRect(0, 0, VB_W, VB_H + CAP);
  const bd = backdropDataURL(state.backdrop);
  if (bd) {
    const bimg = await loadImage(bd);
    const TH = VB_H + CAP;
    if (state.backdrop === "paris") {
      // cover: 1200x900 sahneyi 400x(900+bant)'a ortadan kırp
      const sc = Math.max(VB_W / bimg.naturalWidth, TH / bimg.naturalHeight);
      const w = bimg.naturalWidth * sc, h = bimg.naturalHeight * sc;
      ctx.drawImage(bimg, (VB_W - w) / 2, TH - h, w, h);
      const v = ctx.createRadialGradient(200, CAP + 430, 120, 200, CAP + 430, 580);
      v.addColorStop(0, "rgba(26,16,14,0)"); v.addColorStop(1, "rgba(26,16,14,.38)");
      ctx.fillStyle = v; ctx.fillRect(0, 0, VB_W, TH);
    } else {
      ctx.drawImage(bimg, 0, 0, VB_W, TH);
    }
    if (caption) {
      await document.fonts?.ready;
      ctx.save();
      ctx.font = '600 26px "Fraunces", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "rgba(40,24,20,.5)";
      ctx.shadowBlur = 12;
      ctx.fillText(caption, VB_W / 2, CAP / 2 + 6);
      ctx.restore();
    }
    ctx.translate(0, CAP); // bundan sonrası sahne koordinatlarında
    // sahne ışığı
    const ell = (cx, cy, rx, ry, a) => {
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, `rgba(255,248,238,${a})`); g.addColorStop(1, "rgba(255,248,238,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    };
    ell(200, 450, 232, 450, 0.42);
    ell(200, 877, 176, 40, 0.75);
  }

  const custom = mannequinSrc();
  let m = null;
  if (custom) m = await loadImage(custom).catch(() => null);
  if (m) {
    const fn = fitNow() === "cover" ? Math.max : Math.min;
    const s = fn(VB_W / m.naturalWidth, VB_H / m.naturalHeight);
    const w = m.naturalWidth * s, h = m.naturalHeight * s;
    ctx.drawImage(m, (VB_W - w) / 2, (VB_H - h) / 2, w, h);
    drawCensor(ctx, m, (VB_W - w) / 2, (VB_H - h) / 2, w, h);
  } else if (!custom) {
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W * S}" height="${VB_H * S}">${mannequinSVG(state.view, state.skin, state.hair)}</svg>`;
    const url = URL.createObjectURL(new Blob([svgStr], { type: "image/svg+xml" }));
    const m = await loadImage(url);
    ctx.drawImage(m, 0, 0, VB_W, VB_H);
    URL.revokeObjectURL(url);
  }

  const cats = Object.keys(CATS).filter((k) => state.worn[k]).sort((a, b) => zFor(a) - zFor(b));
  const hairSvg = hairOverlay();
  let hairDrawn = !hairSvg;
  const drawHair = async () => {
    hairDrawn = true;
    const str = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W * S}" height="${VB_H * S}">${hairSvg}</svg>`;
    const url = URL.createObjectURL(new Blob([str], { type: "image/svg+xml" }));
    ctx.drawImage(await loadImage(url), 0, 0, VB_W, VB_H);
    URL.revokeObjectURL(url);
  };
  const loopSvg = scarfOverlayMarkup();
  let loopDrawn = !loopSvg;
  const drawLoop = async () => {
    loopDrawn = true;
    const str = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W * S}" height="${VB_H * S}">${loopSvg}</svg>`;
    const url = URL.createObjectURL(new Blob([str], { type: "image/svg+xml" }));
    ctx.drawImage(await loadImage(url), 0, 0, VB_W, VB_H);
    URL.revokeObjectURL(url);
  };
  for (const cat of cats) {
    if (!loopDrawn && zFor(cat) > SCARF_LOOP_Z) await drawLoop();
    if (!hairDrawn && zFor(cat) > HAIR_Z) await drawHair();
    const item = itemById(state.worn[cat]);
    if (!item) continue;
    const t = tfFor(item);
    const img = await loadImage(imgFor(item, state.view).src);
    ctx.save();
    ctx.globalAlpha = t.op;
    ctx.translate(t.x, t.y);
    ctx.rotate((t.rot * Math.PI) / 180);
    ctx.scale(t.scale * t.sx * t.flip, t.scale * t.sy);
    ctx.drawImage(img, -t.bw / 2, -t.bh / 2, t.bw, t.bh);
    ctx.restore();
  }
  if (!loopDrawn) await drawLoop();
  if (!hairDrawn) await drawHair();

  return c;
}

async function exportPNG() {
  const c = await renderCanvas();
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const name = `kombin-${state.view === "back" ? "arka" : "on"}.png`;
  const file = new File([blob], name, { type: "image/png" });
  const isTouch = matchMedia("(pointer: coarse)").matches;
  if (isTouch && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Kombinim" }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------------- sürükle-bırak (masaüstü) ---------------- */
function bindDrop() {
  let depth = 0;
  const hint = $("#drop-hint");
  window.addEventListener("dragenter", (e) => {
    if (![...(e.dataTransfer?.types || [])].includes("Files")) return;
    depth++; hint.classList.add("show");
  });
  window.addEventListener("dragleave", () => { depth = Math.max(0, depth - 1); if (!depth) hint.classList.remove("show"); });
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => {
    e.preventDefault();
    depth = 0; hint.classList.remove("show");
    const cat = state.tab === "settings" ? "top" : state.tab;
    addFiles([...e.dataTransfer.files], cat);
  });
}

/* ---------------- başlat ---------------- */
function renderAll() {
  ensureBuiltinScarf();
  renderMannequin();
  renderLayers();
  renderTabs();
  renderGrid();
  renderAdjust();
}

// Mobilde ayar paneli ekrandayken alttaki yüzen Tamam/ipucu gizlensin (panelin kendi Tamam'ı var)
function watchAdjustPanel() {
  if (!("IntersectionObserver" in window)) return;
  new IntersectionObserver(([e]) => document.body.classList.toggle("adjust-visible", e.isIntersecting), { threshold: 0.05 })
    .observe($("#adjust"));
}

/* ---------------- başlangıç: mod seçimi ---------------- */
function setMode(mode) {
  document.body.classList.toggle("mode-ai", mode === "ai");
  $("#mode-pick").hidden = true;
  renderAll();
  window.scrollTo(0, 0);
}
function bindModePick() {
  const mp = $("#mode-pick");
  mp.hidden = false;
  mp.querySelectorAll("[data-mode]").forEach((b) => b.onclick = () => setMode(b.dataset.mode));
  $("#btn-mode").onclick = () => { mp.hidden = false; };
}

async function init() {
  try {
    const saved = await loadState();
    if (saved) {
      // Eski sürümden kalan tekil manken görselini koleksiyona taşı (silinmesin)
      const old = saved.customMannequin;
      delete saved.customMannequin;
      Object.assign(state, saved, { selected: null, tab: saved.tab === "ai" ? "top" : (saved.tab || "top") });
      state.mannequins ||= [];
      if (!saved.backdropChosen) state.backdrop = "paris";
      state.looks ||= [];
      if (old && (old.front || old.back)) {
        const m = { id: uid(), name: `Manken ${state.mannequins.length + 1}`, front: old.front || old.back, back: old.front ? old.back : null };
        state.mannequins.push(m);
        state.activeMannequin = m.id;
        persist(true);
      }
    }
  } catch {}
  // Tarayıcıdan verileri kalıcı saklamasını iste (yer açmak için otomatik silinmesin)
  navigator.storage?.persist?.().catch(() => {});
  hydrateIcons();
  loadAIDraft();
  dedupeDemos();
  syncView();
  bindView();
  bindStage();
  bindAdjust();
  bindSettings();
  bindDrop();
  watchAdjustPanel();
  $("#btn-demo").onclick = addDemo;
  $("#btn-demo-2").onclick = addDemo;
  $("#ld-close").onclick = () => $("#links-dialog").close();
  $("#links-dialog").addEventListener("click", (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }); // dışına tıklayınca kapan
  $("#ld-wear").onclick = () => { $("#links-dialog").close(); if (dialogLook) restoreLook(dialogLook); };
  $("#btn-undress").onclick = () => {
    if (!Object.values(state.worn).some(Boolean)) { toast("Manken zaten boş."); return; }
    const prev = { ...state.worn };
    for (const k of Object.keys(state.worn)) state.worn[k] = null;
    select(null);
    renderAll();
    persist();
    toast("Her şey çıkarıldı.", 4000, {
      label: "Geri al",
      run: () => { state.worn = { ...state.worn, ...prev }; renderAll(); persist(); },
    });
  };
  $("#btn-save").onclick = () => saveLook().catch((e) => { console.error(e); toast("Kombin kaydedilemedi"); });
  $("#btn-download").onclick = () => exportPNG().catch((e) => { console.error(e); toast("PNG oluşturulamadı"); });
  renderAll();
  bindModePick();
  // İlk açılışta örnek ürünleri bir kez ekle (hazır atkı dolabı "dolu" saydırmasın)
  if (!state.demoSeeded) {
    if (!state.items.some((i) => !i.builtin)) await addDemo();
    state.demoSeeded = true;
    persist();
  }
}

init();
