# Sebat

66 günlük kişisel namaz koçu. Vite + sade JavaScript ile yazılmış web uygulaması.
Onaylanmış tıklanabilir prototip `sebat-v10.html` dosyasında referans olarak duruyor; yol haritası `CLAUDE-CODE-BRIEF.md` içinde.

## Komutlar

```bash
npm install
npm run dev      # geliştirme sunucusu
npm test         # birim testleri (Vitest)
npm run test:emulator  # Firestore güvenlik kuralı testleri (Firebase emülatörü, Java gerekir)
npm run test:e2e       # hesap akışı uçtan uca (emülatör + Playwright: npm i -D playwright && npx playwright install chromium)
npm run emulators      # geliştirme için yerel Firebase (auth + firestore)
npm run lint     # ESLint
npm run build    # dist/ içine üretim derlemesi (service worker dahil)
npm run preview  # derlenmiş sürümü yerelde aç (PWA ve çevrimdışı denemek için)
node scripts/make-icons.mjs   # scripts/icon.svg'den ikonları yeniden üret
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
  platform.js         iPhone/Android/uygulama içi tarayıcı algılama
  figure.js           hareket figürü: duruşlar, eklem çözümü, adım dizileri
src/state/
  store.js            durum (S) ve localStorage'a kaydetme
  logic.js            alan mantığı: vakit durumu, kaza, özel gün, dersler, kilometre taşları
src/ui/               ortak arayüz: katman/kart/toast, ikonlar, hareket oynatıcısı,
                      pwa.js: service worker kaydı ve "Ana ekrana ekle" yönlendirmesi
src/cloud/            hesap: Firebase ayarları, oturum, giriş ve eşitleme (account.js gerektiğinde yüklenir)
src/screens/          ekranlar: giriş, satış, kurulum, Bugün, Yolum, Öğren, Profil, araçlar, ders, vakit kartı
tests/                Vitest testleri
public/icons/         PWA ve iOS ikonları (scripts/make-icons.mjs üretir)
```

## PWA

- Manifest ve service worker `vite-plugin-pwa` ile üretilir (`vite.config.js`). Uygulama kabuğu, yazı tipi ve ikonlar önbellekte; internet olmadan açılır.
- Nunito yazı tipi Google Fonts yerine pakete gömülü (`@fontsource/nunito`): çevrimdışı çalışır, kullanıcı IP'si Google'a gitmez.
- Yeni sürüm yayınlanınca kullanıcıyı bölmeden, uygulamadan çıktığında etkinleşir.
- "Ana ekrana ekle": Android/Chrome'da tarayıcının kendi penceresi; açılamıyorsa menü talimatı. iPhone'da Paylaş → Ana Ekrana Ekle talimatı. Instagram/Facebook gibi uygulama içi tarayıcılarda önce tarayıcıda açma talimatı.

## Hesap ve veri (Firebase)

- Giriş e-posta linkiyle (şifresiz). Uygulama durumu `users/{uid}/data/state` belgesinde JSON olarak saklanır; cihazda da önbellek olarak tutulur, internetsiz açılır ve değişiklikler bağlanınca gönderilir. Başka cihazdaki değişiklik canlı gelir.
- Cihaza özel alanlar (seçili sekme, büyük yazı, kurulum kartı) hesaba yazılmaz: `src/cloud/merge.js`.
- Güvenlik kuralları `firestore.rules`: herkes yalnız kendi belgesine erişir; profil belgesine (4. adımda ödeme bilgisi) istemci ilk oluşturmadan sonra yazamaz.
- Firebase ayarı girilmezse uygulama yalnız cihazda çalışır (giriş ekranı görünmez).

### Firebase projesini bağlama
1. Firebase konsolunda proje oluştur, bir **Web uygulaması** ekle; `firebaseConfig` değerlerini `.env.example`'ı `.env.local` olarak kopyalayıp doldur.
2. **Authentication > Sign-in method > Email/Password** aç ve **Email link (passwordless sign-in)** seçeneğini etkinleştir.
3. **Authentication > Settings > Authorized domains** listesine uygulamanın alan adını ekle (yayın adımında).
4. **Firestore Database** oluştur (bölge: `eur3` ya da `europe-west`), sonra kuralları yükle: `npx firebase deploy --only firestore:rules --project <proje-id>`.
5. İsteğe bağlı: **Authentication > Templates** içinde giriş e-postasının dilini Türkçe yap.

## Vakit bildirimleri

Uygulama kapalıyken de "vakit girdi" ve "vakit çıkmadan X dk önce" bildirimleri gelir (Web Push). Firebase gerekmez; her şey Netlify'da çalışır:
- `netlify/functions/push.mjs`: abonelik kaydı, iptal, "kılındı" işareti, test bildirimi (`/.netlify/functions/push?a=…`).
- `netlify/functions/push-cron.mjs`: 5 dakikada bir çalışan zamanlanmış görev; zamanı gelen bildirimleri gönderir, aynı bildirimi iki kez göndermez, geçersiz abonelikleri siler.
- `netlify/lib/push-core.mjs`: ortak sunucu mantığı.
- `src/lib/notify.js`: hangi bildirimin ne zaman gideceğinin hesabı (testli).
- **Depolama:** Abonelikler ve VAPID anahtarları Netlify Blobs'ta (`push` deposu). Anahtarlar ilk istekte kendiliğinden üretilir; ortam değişkeni gerekmez.
- **İstemci:** `src/ui/push.js` (izin, abonelik, ayar eşitleme) ve `public/push-sw.js` (servis çalışanında bildirimi göster / dokununca uygulamayı aç).
- **Kurallar:** Gece sessiz saatlerinde (23:00–06:00) bildirim gönderilmez; sabah vaktinin girişi hariç. "Kıldım" işaretlenen vakit için "çıkmasına az kaldı" bildirimi gitmez. Özel gün modunda hiç gönderilmez.
- **iPhone:** Bildirim yalnız ana ekrana eklenmiş uygulamaya gelir (iOS 16.4+).
- **KVKK:** Sunucuda yalnız konum (enlem/boylam), seçilen vakitler, son iki günün "kılındı" işaretleri ve push adresi tutulur. Bildirim kapatılınca kayıt silinir. Aydınlatma metninde belirtilmeli.

## Yayın ayarları (Netlify ortam değişkenleri)
Netlify > Site configuration > Environment variables. Değiştirince yeniden yayınla (Deploys > Trigger deploy).
- `VITE_SELLER_NAME`, `VITE_SELLER_ADDRESS`, `VITE_SELLER_EMAIL` (zorunlu), `VITE_SELLER_PHONE`, `VITE_SELLER_TAX_ID`, `VITE_SELLER_MERSIS`, `VITE_SELLER_KEP`: yasal metinlerdeki satıcı bilgileri. Boşsa metinlerde kırmızı "doldurulacak" görünür.
- `VITE_PRICE` (varsayılan 299 TL), `VITE_REFUND_DAYS` (varsayılan 14), `VITE_SHOP_URL` (satış sayfası linki).
- `VITE_META_PIXEL_ID`: Meta pikseli. Boşsa piksel ve çerez sorusu hiç çıkmaz. Doluysa ilk açılışta çerez onayı sorulur; yalnız onay verenlerde, yalnız `CompleteRegistration` (plan başladı) gönderilir. Satın alma olayını ödeme sayfasının kendi pikseli gönderir.
- `VITE_ADMIN_EMAILS`: demo araçlarını görecek hesaplar. Hesapsız kullanımda Profil'in en altındaki sürüm satırına 7 kez dokunmak o cihazda yönetici modunu açar/kapatır.
- `STATS_KEY`: anonim sayaç okuma anahtarı. Son 30 gün: `https://<site>/api/stats?key=<STATS_KEY>`.

## Yasal sayfalar
`/yasal/kvkk`, `/yasal/riza`, `/yasal/satis`, `/yasal/iade`, `/yasal/cerez`, `/yasal/hesap-silme` (metinler: `src/content/legal.js`). Kurulumun ilk adımında aydınlatma + açık rıza onayı alınır (namaz verisi KVKK m.6 özel nitelikli veri). Profil > Yasal ve gizlilik > "Verilerimi sil": cihaz verisi, bildirim aboneliği ve (varsa) Firebase hesabı silinir. **Metinler taslaktır; avukat kontrolünden geçmeden satışa çıkma.**

## Ölçüm
`src/lib/track.js` → `netlify/functions/stats.mjs`: yalnız olay adı ve gün (landing, buy_click, code_used, onboard_start, plan_start, lesson_done, push_on, delete). Kimlik, IP ya da ibadet verisi saklanmaz.

## Erişim ve ödeme (Firebase gerekmez)
Kimlik ve satın alma ayrıdır. **Yalnız e-posta adresi hiçbir şeyi açmaz.** Bir cihazın erişimi şu üç kanıttan biriyle açılır (`netlify/lib/access-core.mjs` claim):
1. E-posta doğrulama kodu (`/api/auth`, `netlify/lib/auth-core.mjs`): 6 hane, 10 dk, 5 yanlışta kilit, 15 dk'da en fazla 3 kod, kod yalnız özetiyle saklanır. Gönderim için Cloudflare secret'ları: `RESEND_API_KEY`, `MAIL_FROM` (ör. `Sebat <destek@alanadin>`; Resend'de alan adı doğrulaması gerekir). Tanımlı değilse e-posta yolu kapalıdır (503) ve kullanıcı aktivasyon koduna yönlendirilir.
2. Satıcının aktivasyon kodu: Profil › Yönetim › "Erişim ver" ya da "Yeni aktivasyon kodu" (12 karakter, tek kullanımlık, 30 gün).
3. Ödemeyi bu cihaz başlattıysa sipariş no + aynı cihaz kimliği.
Ardından sunucu ödeme kaydını (paid, iade değil, en fazla 2 cihaz) ayrıca kontrol eder. Testler: `tests/security.test.js`.

**Bulut yedek uçtan uca şifreli:** cihazda kurtarma kodundan (20 karakter) PBKDF2-SHA256 210.000 tur → AES-GCM 256. Sunucu yalnız şifreli zarfı kabul eder (düz metin 422). Yeni cihazda geri yükleme = doğrulama + kurtarma kodu.

**Ödemesiz erişim yok:** önceki "herhangi bir ön erişim kodu" yolu kaldırıldı. Ödeme altyapısı kapalıyken ödeme ekranı bunu açıkça söyler ve isteğe bağlı ön kayıt (`/api/waitlist`, açık onayla) alır.

Yerel geliştirme: `.dev.vars` içine `OTP_DEV_ECHO=1` yazılırsa ve istek localhost'tan gelirse kod cevapta döner (canlıda asla).
- `ACCESS_ADMIN_KEY` (Netlify ortam değişkeni, uzun rastgele bir metin): Profil > Yönetim panelinden elle erişim ver / kapat / cihazları sıfırla ve son 7 günün istatistiği. Panel yönetici modunda görünür (sürüm satırına 7 dokunuş).
- `VITE_SHOP_URL` boşken "ön erişim kodu" kutusu da görünür (satış öncesi deneme). Satış linki girilince kod kutusu kalkar, yalnız satın alınan e-postayla açılır.

### Shopify bağlama (hesap açılınca, ~5 dk)
1. Shopify'da ürünü oluştur (dijital ürün, kargo yok), ürün/ödeme linkini `VITE_SHOP_URL` olarak gir.
2. Shopify Admin > Settings > Notifications > Webhooks: format JSON, URL `https://<site>/api/access?a=shopify`, olaylar: **Order payment** (orders/paid), **Refund create** (refunds/create), **Order cancellation** (orders/cancelled).
3. Aynı sayfadaki imza anahtarını ("Your webhooks will be signed with ...") Netlify'da `SHOPIFY_WEBHOOK_SECRET` olarak gir ve yeniden yayınla.
4. Shopify'ın sipariş onay e-postasına şunu ekle: "Uygulamayı açmak için <site> adresinde 'Satın aldım'a dokun ve bu e-postayı yaz."

## Cloudflare'e yayın (önerilen)
Site + `/api/push`, `/api/access`, `/api/stats` tek bir Cloudflare Worker'da çalışır (`worker/index.js`, ayarlar `wrangler.jsonc`). Kayıtlar Cloudflare D1 veritabanında (`kv` tablosu, ilk istekte kendiliğinden oluşur). Bildirim görevi 5 dakikada bir (`triggers.crons`). Bildirim şifrelemesi `worker/webpush.js` (WebCrypto, testli).

**Kurulum (bir kez):**
1. dash.cloudflare.com → Workers & Pages → Create → **Import a repository** → GitHub'ı bağla, `sebat` reposunu seç.
2. Build ayarları: Build command `npm run build`, Deploy command `npx wrangler deploy` (varsayılan), Root `/`.
3. Build variables (Settings → Build → Variables): `VITE_SELLER_*`, `VITE_PRICE`, `VITE_SHOP_URL`, `VITE_META_PIXEL_ID`, `VITE_ADMIN_EMAILS`, `VITE_SITE_URL` (bunlar derlemede sayfaya gömülür).
4. Worker secrets (Settings → Variables and Secrets → Add → Secret): `ACCESS_ADMIN_KEY`, `SHOPIFY_WEBHOOK_SECRET` (Shopify bağlanınca).
5. İlk yayında D1 veritabanı (`sebat`) kendiliğinden oluşturulur. Oluşmazsa: Storage & Databases → D1 → Create → ad `sebat`; çıkan Database ID'yi `wrangler.jsonc` içinde `"database_id"` olarak ekle.
6. Kendi alan adın: Worker → Settings → Domains & Routes → Add → Custom domain.

**Yerelde dene:** `.dev.vars` dosyasına `ACCESS_ADMIN_KEY=...` yaz, `npm run cf:dev` → http://localhost:8787. Bildirim görevini elle tetiklemek: `curl "http://localhost:8787/cdn-cgi/handler/scheduled"`.

**Netlify'dan geçiş:** İstemci her iki yerde de `/api/*` kullanır (Netlify'da `netlify.toml` yönlendirir). Bildirimi açık kullanıcılar uygulamayı yeni adreste açınca, sunucu anahtarı farklı olduğu için izin sorulmadan yeniden abone olur. Cloudflare çalışınca Netlify'da Site configuration → Build & deploy → **Stop builds**.

## Satış akışı ve PayTR
Reklam linki: `https://<site>/plan?utm_source=meta` → doğrudan ücretsiz kurulum ve kişisel plan (plan tipi `src/lib/plan.js > planProfile`). Plan ekranında "Planımı başlat · 299 TL" → ödeme ekranı (ad soyad, e-posta, telefon, mesafeli satış onayı) → PayTR iFrame → PayTR sunucumuza bildirir (`/api/pay?a=callback`) → e-posta yetkilenir → uygulama bu cihazı etkinleştirir ve planı başlatır. Satış sayfasındaki "Ücretsiz planımı oluştur" da aynı akışa girer.

**PayTR'yi bağlama:**
1. PayTR Mağaza Paneli → Destek & Kurulum → Entegrasyon Bilgileri: **Mağaza No, Mağaza Parola (key), Mağaza Gizli Anahtar (salt)**.
2. Cloudflare → sebat Worker → Settings → Variables and Secrets → **Secret** olarak ekle: `PAYTR_MERCHANT_ID`, `PAYTR_MERCHANT_KEY`, `PAYTR_MERCHANT_SALT`. Düz değişkenler (`PAYTR_PRICE_TL`, `PAYTR_TEST_MODE`) panele değil `wrangler.jsonc > vars` içine yazılır; panelde eklenenler bir sonraki yayında silinir. Denemede `PAYTR_TEST_MODE` "1", canlıda "0".
3. PayTR Paneli → Destek & Kurulum → Ayarlar → **Bildirim URL**: `https://<site>/api/pay?a=callback` (HTTPS).
4. Test kartıyla bir ödeme dene; Profil > Yönetim > istatistikte `purchase` sayısı artar.
İade: PayTR panelinden iade et, ardından Profil > Yönetim'den "Erişimi kapat".

## Ana ekrana ekleme ve planı taşıma
Plan başlayınca (ödemeden hemen sonra) tam ekran **"Son adım: Sebat’ı ana ekranına ekle"** gösterilir (`src/screens/install.js`).
- **Instagram/Facebook içindeki tarayıcı:** ana ekrana eklenemez. "Safari’de aç" / "Chrome’da aç" düğmesi ve yedek adımlar; adres çubuğuna taşıma kodu konur, böylece "Tarayıcıda aç" menüsü de planı taşır.
- **iPhone Safari:** Paylaş › Ana Ekrana Ekle adımları + 16 karakterlik taşıma kodu. iPhone’da ana ekran uygulamasının verisi Safari’den ayrıdır; ana ekrandan ilk açılışta bu kod sorulur (`renderMoveIn`).
- **Android:** tarayıcının kendi "Yükle" penceresi (varsa) ya da ⋮ › Ana ekrana ekle. Veri tarayıcıyla ortaktır, kod gerekmez.
- **Bilgisayar:** telefona gönderilecek taşıma bağlantısı.

**Taşıma kodu** (`src/ui/move.js`, sunucu `/api/access?a=move`): ilk 8 karakter sunucunun tek kullanımlık kodu (6 saat; yeni cihaz eskisinin yerine geçer, cihaz sayısı artmaz), son 8 karakter plan verisini şifreleyen anahtar — bu cihazda üretilir, sunucuya hiç gitmez; sunucu yalnız şifreli veriyi tutar ve kullanılınca siler.
