# 7/B OYUNLARI 🎮

7/B sınıfının tarayıcıda oynanan oyunları.

| Oyun | Klasör |
|------|--------|
| 🏎️ Formula 1 (3D yarış, 6 pist) | `formula-1/` |
| 🐈‍⬛ Kedi Tarotu (sakin strateji) | `kedi-tarotu/` |
| 🛠️ Kendi Arabanı Tasarla! (tasarım + test sürüşü) | `araba-tasarla/` |
| ⚽ Şampiyonlar Ligi (3D futbol) | `sampiyonlar-ligi/` |

Yeni oyun eklemek için: oyunu kendi klasörüne `index.html` olarak koy ve ana sayfadaki `OYUNLAR` listesine bir satır ekle.

## Hesaplar ve anket

`js/site.js` hesapları, anketi ve futbol skor listesini Firebase ile çalıştırır. Ayar `js/ayar.js`, erişim kuralları `firestore.rules` dosyasında. Anketi kapatmak için `ANKET_ACIK = false` yap.

Yerel deneme: `firebase emulators:start --project demo-7b`, sonra siteyi `?emu` ile aç.
