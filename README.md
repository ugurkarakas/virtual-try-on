# Ebrulimin Kombini — Sanal Kabin

Şapka, üst, alt ve ayakkabı görsellerini yükle; kadın manken üzerinde kombinini oluştur.
Veritabanı ve sunucu yok: her şey tarayıcıda çalışır, görseller hiçbir yere yüklenmez.

## Özellikler

- **Otomatik arka plan silme:** Yüklenen ürün fotoğrafının beyaz/düz arka planı silinir, ürün kırpılır ve mankenin doğru bölgesine (baş, gövde, bel–bacak, ayak) oturtulur.
  - *Hızlı* mod: kenarlardan başlayan flood-fill. Sadece kenara bağlı fon silinir, beyaz ürünler korunur.
  - *Yapay zekâ* modu: karışık arka planlar için `@imgly/background-removal`, tarayıcıda çalışır.
  - Şeffaf PNG'ler olduğu gibi kullanılır.
- **Ön / arka görünüm:** Her ürüne isteğe bağlı arka görsel eklenebilir.
- **Dolap:** Her kategoride birden fazla ürün. Dokununca giyer, tekrar dokununca çıkarır.
- **Mobil uyumlu:** Tek parmakla sürükle, iki parmakla büyüt/döndür. Hızlı ayar butonları ve ince ayar sürgüleri var.
- **Masaüstü:** Sürükle-bırak ile yükleme, tekerlekle boyut, ok tuşlarıyla kaydırma.
- **Saç:** Çizim mankende köprücük boyu katlı saç (varsayılan), topuz ya da saçsız; siyah, kahve, kumral, sarı, kızıl. Önden tutamlar kıyafetin üstüne, şapkanın altına düşer; arkada saç sırtı örter.
- **Fon:** tüm sayfayı kaplayan, kodla çizilmiş bulanık Paris sahnesi (varsayılan; istenirse `config.js` → `SCENE_CAPTION` ile üstüne yazı eklenebilir), plaj, stüdyo ya da düz renk. Manken sahne ışığıyla öne çıkar.
- **Üstü içine sok**, manken tonu, kendi manken görselini yükleme.
- **Kombinlerim:** “Kaydet” ile kombin isim verilerek koleksiyona eklenir (✎ ile sonradan değiştirilir); dokununca tekrar mankene giydirilir, ⇩ ile indirilir. Sen silmedikçe kalır.
- **Mankenlerim:** Kendi manken fotoğraflarını dosyadan ya da **bağlantıdan (URL)** ön + arka olarak koleksiyona ekle, aralarında geçiş yap. Dolabı boşaltmak koleksiyonları silmez.
- **Ayakkabı:** Görselde tek ayakkabı varsa otomatik algılanır ve sağ/sol çift yapılır. Yandan çekimde burunlar dışa bakar; çapraz/üstten çekimde ayakkabı burnu öne gelecek şekilde döndürülüp perspektif verilir. Ayarla → “Ayakkabı: …” butonuyla tek / yandan çift / üstten çift arasında geçilir. Ayakkabılar paçanın önünde görünür.
- **Atkı:** Hazır bağlamalı atkı (boyna dolanır, önde düğüm, püsküllü uçlar); 10 hazır renk + özel renk, düz / çizgili / ekose desen. Kendi atkı görselini de yükleyebilirsin.
- **Hepsini çıkar:** Sağ kenardaki “Çıkar” ile manken tek dokunuşla boşalır; çıkan mesajdaki “Geri al” ile geri gelir.
- **Alışveriş linki ve fiyat:** Her ürüne link ve fiyat eklenir. “Fiyatı bul” linkteki sayfadan fiyatı okumayı dener (site izin verirse; çoğu mağaza tarayıcıdan okumaya izin vermez, o zaman elle girilir). Giyili ürünlerin toplamı sahnede “Kombin fiyatı” olarak, kayıtlı kombinlerde ve 🛒 listesinde de görünür.
- **YZ Kabin (ücretsiz yapay zekâ):** Kişi/manken fotoğrafı (veya sahnedeki manken) + en fazla 2 ürün görseli + açıklama → yapay zekâ ile yeni fotoğraf. Ücretsiz Hugging Face Space'i (açık kaynak Qwen-Image-Edit) tarayıcıdan çağrılır; günlük ücretsiz kota sınırlıdır, isteğe bağlı ücretsiz HF token'ı ile artar. Space `config.js` → `AI.space` ile değiştirilebilir.
- **Formatlar:** JPG, PNG, WebP, AVIF.
- **PNG indir:** Mobilde paylaşım menüsü, masaüstünde indirme.
- Dolap, kombinler ve mankenler tarayıcının IndexedDB'sinde kalıcı olarak saklanır (`navigator.storage.persist`). Not: veriler o cihaz/tarayıcıya özeldir.

## Çalıştırma

Derleme adımı yok. Statik bir sunucu yeterli:

```bash
npx serve .
# ya da
python3 -m http.server 8080
```

> `file://` ile açınca ES modülleri yüklenmez, mutlaka bir sunucu üzerinden aç.

## GitHub Pages

Repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`**.
Birkaç dakika sonra `https://<kullanıcı>.github.io/virtual-try-on/` adresinde yayında olur.

## Güncelleme yayınlarken

GitHub Pages JS/CSS dosyalarını ~10 dakika önbellekte tutar. Eski dosyaların yüklenmemesi için her push'tan önce:

```bash
./scripts/bump-version.sh
```

Bu, tüm dosya bağlantılarına yeni bir `?v=` sürümü yazar.

## Kendi mankenini kullanmak

`config.js` içinde `MANNEQUIN.front` / `MANNEQUIN.back` alanlarına kullanım hakkına sahip olduğun bir görselin yolunu yaz (4:9 oran önerilir).
Kıyafetlerin ilk yerleşim kutuları `ZONES` içinde, 400×900 koordinatlarına göre tanımlı.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `index.html` | Arayüz |
| `style.css` | Mobil öncelikli stiller |
| `app.js` | Durum, dolap, sahne etkileşimleri, dışa aktarma |
| `imaging.js` | Küçültme, arka plan silme, kırpma |
| `mannequin.js` | Gerçekçi gölgelendirmeli, tam boy SVG manken (varsayılan) |
| `demo.js` | Örnek ürünler |
| `scarf.js` | Hazır bağlamalı atkı (renk/desen) |
| `icons.js` | Tutarlı SVG çizgi ikon seti |
| `ai-studio.js` | YZ Kabin: Hugging Face Gradio istemcisiyle görsel üretimi |
| `storage.js` | IndexedDB kalıcılığı |
| `config.js` | Manken görseli ve yerleşim bölgeleri |
