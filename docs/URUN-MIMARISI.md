# Sebat · Ürün mimarisi ve alışkanlık motoru

## Ana döngü
Analiz (kurulum soruları) → kişisel plan (`src/lib/plan.js`: plan tipi, başlangıç vakitleri, yol) → **Bugünün adımı** (`nextStep`) → kullanıcı işaretler (`s.log`, yalnız kullanıcı) → değerlendirme (`evaluate`) → gerekçeli öneri (`proposals`, kullanıcı onaylar) → plan güncellenir ve geçmişe yazılır (`applyProposal` → `engine.history`).

## Uyarlanabilir Alışkanlık Motoru — `src/engine/habit-engine.js`
Saf, kural tabanlı, testli (`tests/engine.test.js`). Harici yapay zekâ servisi gerektirmez.

| Fonksiyon | Ne yapar |
|---|---|
| `adherence(s,k,t,n)` | k vaktinin son n günü (bugün hariç): uygun gün, kılınan, vaktinde, geç, art arda kaçan |
| `evaluate(s,t)` | vakit bazında 7/14 gün oranı; `steady` (14 günde ≥10 uygun gün ve ≥%80), `struggling` (7 günde ≥4 uygun gün ve <%45); hafta / önceki hafta; son işaretten beri gün; en sık kaçırma sebebi |
| `proposals(s,t)` | `plan` (zorlanan, planı yok) · `replan` (planı var, yine kaçıyor) · `focus` (planına rağmen kaçan en yeni vakit: takibi daralt) · `notify` / `remind` (çoğunlukla geç kılıyor) · `barrier` (aynı sebep ≥3) · `lesson` ("nasıl kılacağımdan emin değildim") · `add` (son vakit oturdu → sıradaki) |
| `applyProposal` / `dismissProposal` | Onaylanan değişiklik uygulanır, nedeni geçmişe yazılır; kimlik `tür:vakit:hafta` → aynı hafta tekrar gösterilmez, iki kez uygulanmaz |
| `recovery(s,t)` | ≥2 gün işaret yoksa suçlamadan "kaldığın yerden" akışı, tek vakitle dönüş |
| `nextStep(s,t,st)` | Bugün için tek adım: açık vakit → plan seçimi → sıradaki vakit → kaza → tamam (öğrenme yolunda bugünün dersi) |
| `dailyRun(s,t)` | Gün değişince geçmiş günlerin özetini kalıcı yazar (`engine.days`), kapalı geçen günleri de doldurur, idempotent |
| `weeklySeries` | 8 haftalık oran (Yolum grafiği) |
| `chooseFocus` / `ensureFocus` / `focusProgress` | **Haftalık odak** (Pazartesi başlar): öğrenme → "temel dersleri tamamla"; zorlanan vakit → kademeli hedef (geçen hafta 3/7 → bu hafta 5/7, asla bir anda 7/7) + gün düzenine göre taktik (ör. iş: "öğle arasının ilk 10 dakikası"); geç kılma → "vaktinde"; yeni eklenen vakit → alışma haftası; hepsi düzenli → sıradakine hazırlık; beş vakit → kalıcılık. Hafta değişince kendiliğinden yenilenir, gerekçesi geçmişe yazılır. İlerleme yalnız kullanıcının işaretlerinden. |

**Kesin kurallar:** Uygulama hiçbir namazı kendiliğinden kılınmış saymaz. Öneriler kullanıcı onayı olmadan uygulanmaz. "Takibi daraltmak" dini hükmü değiştirmez, kartta bu açıkça yazar.

**Eşikler bizim ürün kararımızdır** (araştırmadan gelmez) ve ölçülerek ayarlanmalıdır: steady ≥%80/14 gün, struggling <%45/7 gün, geç kılma ≥%50, toparlanma ≥2 gün.

## Bilim → özellik (kaynaklar: `/yasal/yaklasim`)
- Lally ve ark. 2010 (EJSP, doi:10.1002/ejsp.674): bağlamsal tekrarla otomatikleşme; medyan 66 gün (18–254); tek kaçırma belirgin bozmaz → 66 günlük yol, seri yok, toparlanma akışı.
- Gardner, Lally, Wardle 2012 (BJGP, doi:10.3399/bjgp12X659466); Wood ve Neal 2007 (Psych Review): sabit ipucu, küçük başlangıç → tek vakitle başlama, aynı plan.
- Gollwitzer ve Sheeran 2006 (AESP 38): eğer-o zaman planları → vakit planları, `plan`/`replan` önerileri, bildirimde planın metni.
- Harkin ve ark. 2016 (Psych Bull, doi:10.1037/bul0000025): ilerlemeyi izleme → kullanıcının kendi işareti, haftalık oran ve karşılaştırma.
- Michie ve ark. 2013 (Ann Behav Med, BCT v1): problem çözme, eylem planlama, öz-izleme, ipuçları → kaçırma sebebi ve strateji, hatırlatma önerisi.

Not: Kullanıcının daha önce paylaştığını belirttiği makaleler bu depoda ve oturum kayıtlarında bulunamadı; yalnız künyesi doğrulanabilen yukarıdaki çalışmalar kullanıldı.

## Güvenlik
- Kimlik ≠ satın alma. Erişim kanıtı: e-posta OTP (`auth-core.mjs`) | tek kullanımlık aktivasyon kodu | bu cihazın siparişi. Yalnız e-posta hiçbir şey açmaz.
- Jetonlar türlü ve imzalı (`auth` 30 gün, `lic` cihaz bağlı); çapraz kullanım reddedilir.
- Bulut yedek uçtan uca şifreli (cihazda PBKDF2-SHA256 210k + AES-GCM 256, kurtarma kodu sunucuya gitmez); sunucu düz metni 422 ile reddeder.
- Ödemesiz erişim yolu yok. Testler: `tests/security.test.js`, `tests/backup-crypto.test.js`.

## Veri
- Cihazda: `localStorage["sebat-v10"]` (durum `S`), `engine.{days,history,applied,dismissed,lastRun,sent}`.
- Sunucu (Cloudflare D1, `kv` tablosu): `push` (bildirim abonelikleri), `access` (ödenen e-posta özetleri, cihazlar, isteğe bağlı bulut yedek `state/<özet>`), `stats` (anonim günlük sayaçlar).
- Bulut yedek varsayılan kapalı; satın alma jetonuyla yalnız sahibine açık (`netlify/lib/sync-core.mjs`, testli). Yeni cihazda "Satın aldım" ile ilerleme geri gelir.
- Dışa/içe aktarma: Profil › Verilerim (JSON).

## Ölçüm (anonim, `src/lib/track.js` → `/api/stats`)
landing, buy_click, onboard_start, plan_start, checkout_open, pay_start, purchase, first_mark, lesson_done, push_on, active_d1/d7/d30, adjust_shown, adjust_applied, recovery_shown, backup_on, export, delete.
Hesaplanabilen oranlar: analiz tamamlama (plan_start/onboard_start), satın alma (purchase/checkout_open), ilk anlamlı eylem (first_mark/plan_start), D1/D7/D30 (active_dN/plan_start), öneri kabulü (adjust_applied/adjust_shown). Kişi bazında geri dönüş ve uzun dönem rutin devamlılığı, kimliksiz sayaçla ölçülemez; bunun için açık rızalı, takma adlı bir ölçüm gerekir (öneri).

## Bilinen eksikler / ek yapılandırma gerektirenler
- Ödeme sağlayıcısı (PayTR reddetti; Shopier/iyzico başvurusu ve entegrasyonu).
- Namaz eğitim figürleri: tek renkli piktogram (ara çözüm); ısmarlama illüstrasyon şartnamesi: `docs/EGITIM-GORSEL-SARTNAMESI.md`.
- E-posta OTP için Resend hesabı (`RESEND_API_KEY`, `MAIL_FROM`); yoksa yalnız aktivasyon kodu yolu açık.
- Ertele ("10 dk sonra") bildirim eylemi: yalnız Android'de destekli; henüz eklenmedi.
- Diyanet resmî vakit servisi (kayıt gerekiyor); şimdilik Diyanet yöntemiyle astronomik hesap.
- React tabanlı kütüphaneler (shadcn/ui, Radix, Vaul, Motion) bu sade JS projeye uymadığı için kurulmadı.
