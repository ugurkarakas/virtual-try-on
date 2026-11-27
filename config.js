// Varsayılan manken görselleri.
// null bırakılırsa uygulama kendi çizdiği SVG mankeni kullanır.
// Kendi (kullanım hakkına sahip olduğun) manken görselini kullanmak için
// dosyayı repoya ekleyip yolunu yaz, örn: "assets/manken-on.png".
// Görsel 400x900 (4:9) oranında olmalı; kıyafet bölgeleri bu orana göre hesaplanır.
export const MANNEQUIN = {
  front: null,
  back: null,
};

// Kıyafetlerin manken üzerinde ilk yerleşeceği bölgeler (400x900 koordinatları).
// Kendi manken görselini kullanıyorsan bu kutuları ona göre ince ayarlayabilirsin.
// anchor: "top" => görselin üst kenarı y0'a oturur, "bottom" => alt kenarı y1'e oturur.
export const ZONES = {
  hat:    { x0: 135, y0: 4,   x1: 265, y1: 74,  anchor: "bottom" },
  top:    { x0: 84,  y0: 150, x1: 316, y1: 480, anchor: "top" },
  bottom: { x0: 112, y0: 356, x1: 288, y1: 858, anchor: "top" },
  shoes:  { x0: 160, y0: 836, x1: 240, y1: 884, anchor: "bottom" },
};
