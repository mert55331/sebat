# Sebat

66 günlük kişisel namaz koçu. Vite + sade JavaScript ile yazılmış web uygulaması.
Onaylanmış tıklanabilir prototip `sebat-v10.html` dosyasında referans olarak duruyor; yol haritası `CLAUDE-CODE-BRIEF.md` içinde.

## Komutlar

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # birim testleri (Vitest)
npm run lint     # ESLint
npm run build    # dist/ içine üretim derlemesi
```

## Yapı

```
index.html            sayfa iskeleti ve sekme çubuğu
src/main.js           giriş: ekran seçimi, sekmeler, dakikalık yenileme
src/styles.css        tüm stiller (prototiple aynı)
src/config.js         fiyat, satış bağlantısı
src/content/          metin içerikleri: dersler, dualar, vakitler, koçluk metinleri
src/lib/              saf mantık, DOM'a dokunmaz
  time.js             yerel namaz vakti hesabı ve tarih yardımcıları
  qibla.js            kıble açısı
  figure.js           hareket figürü: duruşlar, eklem çözümü, adım dizileri
src/state/
  store.js            durum (S) ve localStorage'a kaydetme
  logic.js            alan mantığı: vakit durumu, kaza, özel gün, dersler, kilometre taşları
src/ui/               ortak arayüz: katman/kart/toast, ikonlar, hareket oynatıcısı
src/screens/          ekranlar: satış, kurulum, Bugün, Yolum, Öğren, Profil, araçlar, ders, vakit kartı
tests/                Vitest testleri
```
