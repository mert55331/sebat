# Sebat – Claude Code için proje brief'i

Bu klasörde `sebat-v10.html` var: onaylanmış tıklanabilir prototip. Görevin, bunu **satılabilir bir web uygulamasına (PWA)** dönüştürmek. Ekranlar, akışlar, renkler ve metinler prototipteki gibi kalsın; sadece aşağıdaki gerçek altyapıyı ekle.

## Ürün (değişmeyecek kısım)
- 66 günlük kişisel namaz koçu. Girişte teşhis: ad, cinsiyet, şehir, "Namaz kılmayı biliyor musun?", şu an kılınan vakitler, engeller, "neden başlıyorsun". Sonunda kişiye özel plan ekranı (engellere karşı stratejiler, 4 aşamalı 66 günlük yol).
- **Öğrenme yolu** (bilmiyor / biraz): günde 1 ders, 14 ders bitince "Artık kılmaya hazırsın" ekranı → ilk vakit seçilir → alışkanlık yoluna geçilir.
- **Alışkanlık yolu** (biliyor): 5 vakit + "Kıldım" butonu, vakit girmeden işaretlenemez, geçmişse kaza olarak kaydedilir. Haftalık soru ("kendiliğinden geliyor mu?") → hazırsa sıradaki vakit önerilir (akşam → yatsı → öğle → ikindi → sabah).
- Koçluk: kaçırılan vakitte sebep sorulur ve sebebe göre çözüm önerilir; her vakit için "eğer-o zaman" planı; haftalık alışkanlık gücü değerlendirmesi; kilometre taşları.
- Araçlar: kıble pusulası, zikirmatik, kaza takibi, dualar (ezber takibi).
- Sekmeler: Bugün, Yolum, Öğren, Profil. Seri sayacı yok. Kadınlar için özel gün modu. Destekçi davet. Açık tema.

## Yapılacaklar (öncelik sırasıyla)
1. **Proje yapısı:** Prototipi Vite + React (veya sade JS) projesine böl. Mantığı (vakit hesabı, durum, dersler, figür animasyonu) ayrı modüllere ayır. Test ekle.
2. **PWA:** manifest, ikonlar, service worker ile çevrimdışı çalışma, "Ana ekrana ekle" yönlendirmesi (iPhone ve Android için ayrı).
3. **Hesap ve veri:** Firebase Auth (e-posta linki ile giriş) + Firestore. Şu an localStorage'da tutulan tüm durum kullanıcı hesabına taşınsın; telefon değişse de ilerleme kaybolmasın.
4. **Ödeme:** Shopify'da ürün. Shopify "orders/paid" webhook'u → Firebase Cloud Function → o e-postayı `paid: true` işaretler. Uygulama girişte bunu kontrol eder; ödemesiz e-posta satış sayfasına yönlenir. Erişim kodu sistemi kaldırılır. Aynı hesap en fazla 2 cihaz.
5. **Namaz vakitleri:** Diyanet'in resmî vakit servisi (kayıt gerekiyor). Sunucu her ilçe için aylık vakitleri çekip saklar. 81 il + ilçe seçimi. Mevcut yerel hesaplama sadece yedek olarak kalsın.
6. **Bildirimler:** Firebase Cloud Messaging. Kullanıcının vakitleri için "vakit girdi" ve "vakit çıkmadan 30 dk önce" bildirimi. Gece sessiz saatleri. Ayarlardan kapatılabilir.
7. **Demo araçlarını kaldır** (gün atlama, saat kilidi vb.); sadece yönetici hesabında kalsın.
8. **Yasal sayfalar:** KVKK aydınlatma + açık rıza, mesafeli satış sözleşmesi, iade politikası, çerez politikası, hesap silme.
9. **Ölçüm:** Meta pikseli (sadece satın alma ve kayıt olayları), uygulama içi temel analitik. İbadet verisi reklam sistemlerine gönderilmez.
10. **Yayın:** Vercel veya Netlify'a deploy, alan adı bağlama, HTTPS.

## Benim (ürün sahibi) tarafımda olanlar
- Firebase ve Shopify hesap erişimleri, Diyanet servis kaydı, alan adı
- Din görevlisi içerik kontrolü, hafız ses kayıtları
- Yasal metinlerin avukat/muhasebeci kontrolü

## Çalışma şekli
Her adımı ayrı yap, bitince bana neyi değiştirdiğini kısaca anlat ve onay al. Ekran tasarımını veya akışı değiştirmen gerekirse önce sor.
