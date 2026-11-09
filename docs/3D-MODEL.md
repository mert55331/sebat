# 3D namaz eğitimi — durum: TAMAMLANMADI (model dosyası bekleniyor)

## Hazır olan (yayında, model gelince kendiliğinden açılır)
- `src/lib/prayer3d.js`: Standart insansı iskelette (Mixamo adlandırması) namaz pozları — niyet, tekbir, kıyam, rükû, kavme, diz çökme geçişi, secde, celse/oturuş, sağ/sol selam (baş dönüşü). Erkek ve kadın (Hanefî) ayrı: kadında tekbir omuz hizası, kıyam göğüste, rükû daha az eğik, secde toplu, oturuş teverrük.
- Pozlar uzuv YÖNÜ olarak tanımlı → farklı boy/orandaki modellerde de çalışır. Her karede modelin gerçek deri sınırına göre zemine oturtma (batma/havada kalma yok).
- `src/ui/viewer3d.js`: Three.js r180, yumuşak stüdyo ışığı + temas gölgesi, parmakla döndürme (sınırlı açı), "tekrar oynat", duruşlar arası yumuşak geçiş, yalnız hareket varken çizim (pil), hareket azaltma tercihine uyum.
- Yükleme: `/models/namaz-erkek.glb` ve `/models/namaz-kadin.glb` (`public/models/`). Dosya yoksa 3D kodu hiç indirilmez, eğitim mevcut 2D figürle sürer. 3D paketi ayrı dosya (≈153 KB gzip), çevrimdışı önbelleğe alınmaz.
- Doğrulama yalnız geliştirme ortamında, three.js örnek modelleriyle (Xbot, Michelle — Mixamo kaynaklı, lisansı uygulamaya gömmek için net değil, **yayına konmadı**): tüm pozlar çözüldü, zemine oturdu, uygulama içinde 12 adım oynatıldı, hata yok.

## Neden tamamlanmadı
Namaz için uygun kıyafetli (erkek: uzun, bol; kadın: başörtülü, örtülü), profesyonel, lisansı açık bir rigged insan modeli bu ortamdan indirilemedi:
- Ücretsiz/CC0: **Quaternius "Universal Base Characters"** (CC0, insansı rig, glTF; erkek/kadın, normal oranlar) — temel karakterler; namaz kıyafeti/başörtüsü yok, kıyafetin modellenmesi gerekir. İndirme itch.io/quaternius.com üzerinden (bu ortamda erişilemedi).
- Mixamo (Adobe): proje içinde kullanım serbest, ham dosyayı ürün olarak dağıtmak yasak; uygulama içine gömmek gri alan. Kıyafetler namaza uygun değil.
- Ücretli, başörtülü ve rigged örnekler (fiyatlar arama anındaki ilanlardan, sayfada doğrulanmalı):
  - CGTrader — "Arabic Hijab-Clad Female Character" (rigged, FBX, royalty-free) ~20 $
  - TurboSquid — "Sara – Muslim Girl with Hijab with Rig" (FBX + glTF) ~75 $
  - Fab — "ZINA Realistic Female in Hijab" (rigged; fiyat sayfada)
  - Super Hive Market — "Cartoon Muslim Family 3D Character Pack" (rigged, FBX+GLB; stilize)
  - Erkek için namaz kıyafetli (cübbe/uzun gömlek) rigged model ayrıca aranmalı.

## Gereken dosyalar (somut)
1. `namaz-erkek.glb` ve `namaz-kadin.glb` — tek dosya, gömülü doku, ≤ 4 MB (mobil), ≤ 30 bin üçgen önerilir.
2. İskelet: insansı, Mixamo uyumlu kemik adları (Hips, Spine, Spine1, Spine2, Neck, Head, Left/RightArm, ForeArm, Hand, UpLeg, Leg, Foot, ToeBase; parmaklar isteğe bağlı). Dinlenme pozu T ya da A.
3. Kıyafet: erkek — diz altını örten bol pantolon/cübbe; kadın — yüz ve eller dışında örtülü, başörtüsü kafa kemiğine bağlı (secdede kopmamalı).
4. Lisans: uygulama içinde ticari kullanım (gömülü, dosya olarak dağıtılmaz) açıkça izinli; "AI ile üretildi" ibaresi varsa lisans notu.
5. FBX gelirse GLB'ye dönüştürme (FBX2glTF) ve boyut optimizasyonu (gltf-transform: draco/meshopt, doku 1K) yapılır.

Dosyalar `public/models/` klasörüne konduğunda ek kod gerekmez; yine de her yeni modelde pozlar geliştirme aracıyla (`dev/pose-lab.html`) kontrol edilmeli (el-diz-zemin temasları, başörtüsü).

## 2D alternatif
`docs/EGITIM-GORSEL-SARTNAMESI.md`: ısmarlama 2D illüstrasyon seti (2 karakter × 12 duruş). 3D hedefinden vazgeçilmedi; yalnız ikinci seçenek olarak duruyor.
