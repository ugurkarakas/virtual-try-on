// Yapay Zekâ Kabin: ücretsiz Hugging Face Space (açık kaynak Qwen-Image-Edit, çoklu görsel + açıklama).
// Space değişir/kapanırsa buraya benzer bir Space adı yazmak yeterli.
// Ücretsiz HF hesabıyla çalışan hızlı (Lightning) Qwen-Image-Edit-2511 Space'i (~30 sn)
export const AI = { space: "prithivMLmods/Qwen-Image-Edit-2511-LoRAs-Fast", endpoint: "/edit_image", lora: "Anything2Real", maxImages: 3, steps: 8, daily: 3,
  // "ebru" şifresiyle açılan şifreli HF token'ı
  locked: "" };

// Paris fonunda sahnenin üstünde görünen yazı (boş bırakılırsa gösterilmez)
export const SCENE_CAPTION = {}; // örn: { paris: "İstanbul ✈ Paris" }

// Hazır manken seçeneği: Penti "Kombinini Yarat" mankeni (Penti CDN'den doğrudan yüklenir).
// Varsayılan manken, kodla çizilmiş tam boy mankendir; bu manken "Mankenlerim" sekmesinden seçilebilir.
// isDefault: true yapılırsa açılışta bu manken seçili gelir.
// fit: "cover" => görsel 400x900 sahneyi doldurur (yanlardan hafif kırpılır), "contain" => tamamı görünür.
// zones: bu mankene özel kıyafet yerleşim bölgeleri (400x900 sahne koordinatları).
//   Penti görseli ağızdan uyluğa kadar kırpık olduğu için şapka ve ayakkabı sahnenin dışına düşer.
export const MANNEQUIN = {
  name: "Penti",
  isDefault: false,
  front: "https://file-penti.mncdn.com/pentiimages/createcombine/bikini/on_manken.png",
  back: "https://file-penti.mncdn.com/pentiimages/createcombine/bikini/back/arka_manken.png",
  fit: "cover",
  // Kıyafet giyilmeyen hassas bölgeler bulanıklaştırılır; ilgili parça giyilince bulanıklık kalkar.
  // Koordinatlar 400x900 sahneye göre, coveredBy: hangi kategori giyilince kalkacağı.
  censor: {
    front: [
      { x0: 55,  y0: 240, x1: 350, y1: 375, coveredBy: "top" },
      { x0: 135, y0: 595, x1: 280, y1: 735, coveredBy: "bottom" },
    ],
    back: [
      { x0: 45,  y0: 585, x1: 360, y1: 900, coveredBy: "bottom" },
    ],
  },
  zones: {
    hat:    { x0: 110, y0: -120, x1: 290, y1: 20,   anchor: "bottom" },
    top:    { x0: 0,   y0: 128,  x1: 400, y1: 700,  anchor: "top" },
    scarf:  { x0: 90,  y0: 70,   x1: 310, y1: 460,  anchor: "top" },
    bottom: { x0: 30,  y0: 470,  x1: 370, y1: 1400, anchor: "top" },
    shoes:  { x0: 120, y0: 900,  x1: 280, y1: 990,  anchor: "bottom" },
    shoesSide: { x0: 80, y0: 900, x1: 320, y1: 990, anchor: "bottom" },
    shoesTop:  { x0: 90, y0: 880, x1: 310, y1: 990, anchor: "bottom" },
  },
};

// Kodla çizilmiş SVG mankenin yerleşim bölgeleri (400x900 koordinatları).
// anchor: "top" => görselin üst kenarı y0'a oturur, "bottom" => alt kenarı y1'e oturur.
// Bölgeler eski (dönüşümsüz) çizim koordinatlarında yazılır; app.js gövde/baş oranına çevirir.
export const ZONES = {
  hat:    { x0: 135, y0: 4,   x1: 265, y1: 74,  anchor: "bottom" },
  top:    { x0: 84,  y0: 150, x1: 316, y1: 480, anchor: "top" },
  scarf:  { x0: 116, y0: 136, x1: 284, y1: 420, anchor: "top" },
  bottom: { x0: 112, y0: 356, x1: 288, y1: 858, anchor: "top" },
  shoes:  { x0: 160, y0: 836, x1: 240, y1: 884, anchor: "bottom" },
  // Yandan çekilmiş tek ayakkabıdan üretilen çift (burunlar dışa bakar)
  shoesSide: { x0: 112, y0: 824, x1: 288, y1: 884, anchor: "bottom" },
  // Çapraz/üstten çekilmiş tek ayakkabıdan üretilen çift (burunlar öne)
  shoesTop:  { x0: 128, y0: 812, x1: 272, y1: 888, anchor: "bottom" },
};
