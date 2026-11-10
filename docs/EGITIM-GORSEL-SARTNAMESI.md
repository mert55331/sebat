# Namaz eğitimi görselleri — durum ve ihtiyaç şartnamesi

## DURUM (güncel): Kodla çizilen 2D figür YAYINDA; ısmarlama illüstrasyon seti hâlâ isteğe bağlı üst seviye

### Kod tabanlı 2D figür (`src/lib/figure2d.js`, `src/ui/fig2d.js`)
- Teknoloji: çalışma anında üretilen **SVG**. Duruş verisi = eklem açıları (gövde 2 parça, boyun, baş, baş dönüşü; her iki kol ve bacak için üst/alt/el-ayak/parmak açıları). Kontak gereken yerlerde (eller dizde, eller yerde, alın yerde) iki kemikli ters kinematik ile hesaplanır.
- Çizim: katmanlı parçalar (uzak kol/bacak koyu tonla arkada; gövde, kıyafet, baş, yakın kol önde), birleşik kontur (dikiş izi yok), yukarıdan ışık gradyanı, sırt gölgesi, kıvrım çizgileri, zemin gölgesi ve seccade.
- Erkek: takke, kısa sakal, uyluk ortasına kadar uzun gömlek, bol pantolon. Kadın: yüzü açık başörtüsü (omuz ve göğsü örter), bileğe kadar elbise, çorap.
- Duruşlar (her ikisi için): niyet/ayakta, iftitah tekbiri, kıyam, rükû, doğrulma, secdeye iniş (diz), secde, celse, oturuş (kade), sağa selam, sola selam. Kadın farkları: tekbirde eller omuz hizası, kıyamda göğüs üzerinde, rükû daha az eğik, secde toplu (ön kollar yerde), oturuş teverrük.
- Geçiş: açıların yumuşak ara değeri (gerçek hareket), her karede zemine oturtma; hareket azaltmada geçişsiz. Kare çizimi ≈ 0,3 ms (masaüstü), ek dosya indirmez.
- Testler: `tests/figure2d.test.js` (secdede alın+diz+eller zeminde, rükûda eller dizde, oturuşta diz zeminde, NaN yok).
- Bilinen sınırlar: eller parmaksız (eldiven biçimi); yan görünüşte iki kol üst üste biner; kadın secde ve oturuşta elbise tek kütle görünür; yüzler sade. Profesyonel illüstratör işi düzeyinde değildir, ama eski piktogramdan belirgin biçimde daha öğreticidir.

### Geri dönüş (rollback)
- Anında, tek cihazda: adrese `?figur=eski` ekle (ya da `localStorage["sebat-figur"]="eski"`); `?figur=yeni` geri açar.
- Herkes için: derleme ortam değişkeni `VITE_FIG2D=0` (Cloudflare → Settings → Build variables) ve yeniden dağıt; ya da `src/config.js` içinde `FIG2D` satırını `false` yap.
- Eski figür kodu (`src/lib/figure.js`, `draw()`) silinmedi; yeni figür kurulurken hata olursa oynatıcı kendiliğinden eski figürle devam eder.
- Öncelik: illüstrasyon seti (varsa) > 3D model (varsa) > kodla 2D figür > eski piktogram.

## Eski durum notu: Görüntüleyici HAZIR, premium illüstrasyon seti EKSİK
Uygulama, aşağıdaki dosyalar konduğu anda ek kod gerekmeden illüstrasyonlu eğitime geçer (`src/ui/illus.js`).
Öncelik: illüstrasyon seti > lisanslı 3D model > basit figür (yalnız ikisi de yoksa).

### Dosya listesi (her karakter için 11 duruş × 2 çözünürlük = 22 dosya; toplam 44)
`public/egitim/erkek/` ve `public/egitim/kadin/` altına:
| Dosya | Duruş |
|---|---|
| niyet.webp | Ayakta duruş (eller yanda) |
| tekbir.webp | İftitah tekbiri |
| kiyam.webp | Kıyam (eller bağlı) |
| ruku.webp | Rükû |
| kavme.webp | Rükûdan doğrulma |
| diz.webp | Secdeye iniş (dizler yerde) |
| secde.webp | Secde |
| celse.webp | İki secde arası oturuş |
| oturus.webp | Tahiyyat oturuşu (kade) |
| selamR.webp | Selam — sağa |
| selamL.webp | Selam — sola |
Her biri için ayrıca `@2x` (ör. `kiyam@2x.webp`).

**Format:** WebP, 1x = 800×1000 px, 2x = 1600×2000 px (4:5), kalite ~82, şeffaf zemin (alfa) tercih; tek dosya ≤ 120 KB (2x). Karakter tüm karelerde aynı ölçek ve aynı zemin çizgisinde; aynı kamera açısı (önerilen: 3/4 ön-yan, kıble sağ). Uygulama arka planı açık/koyu temada yumuşak gradyan, gölge dosyada hafif (zemin teması) olmalı.

**Uygulamada doğrulandı (geçici test kareleriyle, yayında değil):** 11 duruş × 2 karakter yüklendi; duruşlar arası yumuşak geçiş (crossfade, gerçek iki çizim arasında, sahte ara hareket yok), "tekrar incele", hareket azaltmada geçişsiz; hareketin adı üstte, görsel ~40vh, açıklama ve kontroller altta.

### Temin yolları (önerilen sırayla)
1. **Isması illüstratör** (en kaliteli, lisansı net): bu şartnameyi ve dosya listesini ver; önce 1 karakter × 3 duruş (kıyam, rükû, secde) deneme çizimi iste, onaylanınca tamamı.
2. **Hazır lisanslı set**: araştırmada erkek+kadın, tüm adımları kapsayan, tek dilde ve lisansı açık bir set bulunamadı; IconScout / Envato Elements / Freepik Premium'da "salah / namaz positions" aranabilir — tutarlılık ve kıyafet uygunluğu tek tek kontrol edilmeli, lisansın "uygulama içinde ticari kullanım"ı kapsadığı yazılı olmalı.
3. **AI görsel aracıyla (sahibin hesabıyla)**: aynı karakter referansıyla tutarlı üretim mümkün ama eller, parmaklar ve secde duruşu sık bozulur; her kare aşağıdaki kontrol listesinden geçmeden kullanılmamalı. Aracın ticari kullanım şartları kontrol edilmeli.

### Kalite kontrol listesi (her kare)
- El sayısı/parmaklar doğru, eklemler doğal; ayaklar yere basıyor, zemine batma yok.
- Erkek: tekbirde baş parmaklar kulak memesine yakın; kıyamda eller göbek altı, sağ el sol bileğin üstünde; rükûda sırt ve baş düz, eller dizleri kavrar; secdede alın+burun yerde, dirsekler yerden ve yanlardan ayrık, ayak parmakları kıbleye; kadede sol ayak üstüne oturma, sağ ayak dik.
- Kadın: tekbirde eller omuz hizası; kıyamda eller göğüs üzerinde; rükûda hafif eğilme; secdede kollar yana yakın, karın uyluklara yakın; kadede teverrük (ayaklar sağ yana).
- Kıyafet: erkek diz altı örtülü, bol; kadın yüz ve eller dışında örtülü, başörtüsü düzgün (secdede de).
- 11 karede aynı yüz, aynı kıyafet, aynı ışık, aynı ölçek.
- Bir din görevlisinin onayı.

## Şu anki çözüm (geçici, yayında)
- Figür `src/lib/figure.js` içinde eklem açılarıyla (gövde, kol, ön kol, uyluk, baldır, ayak, baş) hesaplanan bir iskelettir; duruşlar arası geçiş bu açıların yumuşak ara değerleriyle yapılır (`src/ui/player.js`).
- Önceki görünüm (ten rengi, takke, göz noktası, turuncu seccade) amatör duruyordu. Hareket motoruna dokunmadan görünüm **tek renkli piktograma** çevrildi (`styles.css` › "Namaz eğitimi: piktogram figür"): yüz ve kıyafet ayrıntısı yok, tabela piktogramı dili; kadın figürde başörtüsü silüeti ve daha hafif rükû eğimi korunur.
- Bu bir ara çözümdür; anatomik ayrıntı (el, parmak, ayak parmakları secdede) gösteremez.

## Lisanslı hazır varlık araştırması
- Ücretsiz/açık lisanslı (CC0, CC-BY) karakter setleri (ör. genel amaçlı insan illüstrasyon kitleri) namaz duruşlarını (rükû, secde, tahiyyat oturuşu) içermez; kıyafet ve duruş doğruluğu tutarsızdır.
- Stok sitelerdeki "namaz kılan adam/kadın" vektörleri genelde tek kare, farklı çizerlerden, birbiriyle tutarsız ve çoğu zaman fıkhi olarak hatalı (ör. secdede dirsekler yerde, rükûda sırt eğri) — eğitim için uygun değil.
- **Sonuç:** Doğru ve tutarlı bir eğitim seti için ısmarlama illüstrasyon gerekir.

## İhtiyaç: ısmarlama 2D illüstrasyon seti
**Stil:** Düz (flat) vektör, sınırlı palet (marka çivit + nötr), yumuşak ışık-gölge en fazla 2 ton, yüz ayrıntısı minimal (ifadesiz, saygılı), doğru vücut oranları (8 baş boyu), eller ve ayaklar doğru.

**Karakterler:** 1 erkek (sade gömlek-pantolon ya da cübbe, takke isteğe bağlı), 1 kadın (başörtüsü, bol ve uzun kıyafet; avret mahalli kapalı).

**Bakış açısı:** Her duruş için **yan görünüş** (kıbleye dönük, sağ yan) — öğretim için en anlaşılır. Selam için ek olarak **ön görünüş** (baş sağa / sola).

**Duruşlar (her karakter için), Hanefî esas, kadın farkları ayrıca:**
1. Niyet / kıyama hazırlık (eller yanda)
2. İftitah tekbiri — erkek: eller kulak hizası, baş parmaklar kulak memesine; kadın: eller omuz hizası
3. Kıyam — erkek: eller göbek altında, sağ el sol bileğin üstünde; kadın: eller göğüs üzerinde
4. Rükû — erkek: sırt ve baş düz, dizler gergin, parmaklar açık dizleri kavrar; kadın: hafif eğilme, eller dizlerin üstünde
5. Kavme (rükûdan doğrulma)
6. Secdeye iniş ara pozu (dizler yerde)
7. Secde — alın + burun yerde, eller kulak hizasında, ayak parmakları kıbleye; erkek: dirsekler yerden ve yanlardan ayrık; kadın: kollar yanlara yakın, dirsekler yere yakın
8. Celse (iki secde arası oturuş)
9. Kade (oturuş) — erkek: sol ayak yatık üstüne oturma, sağ ayak dik; kadın: teverrük (ayaklar sağa)
10. Selam — ön görünüş baş sağa, baş sola
11. Kunut tekbiri (vitir, 3. rekât)

**Teslim formatı:** Her duruş ayrı SVG (tek `viewBox`, aynı ölçek ve zemin hizası), katmanlar adlı; PNG @3x (1170px genişlik) yedek. Toplam ≈ 2 karakter × 12 kare = 24 illüstrasyon.

**Dini doğrulama:** Teslimden önce bir din görevlisinin (tercihen Diyanet'ten) duruşları kontrol etmesi; mezhep farkları (Şafiî: ellerin konumu, kade) ayrı kare olarak ileride eklenebilir.

**Lisans:** Telif devri ya da sınırsız ticari kullanım lisansı (uygulama + reklam). Kaynak dosyalar (AI/Figma) dahil.

**Entegrasyon:** Varlıklar gelince `src/lib/figure.js` duruş adlarına (`tekbir, kiyam, ruku, kavme, diz, secde, celse, oturus, selamR, selamL`) eşlenir; oynatıcı ara kareler yerine yumuşak geçişli (opacity/scale, 200 ms) kare değişimi kullanır. Tahmini iş: 1 gün.

**Tahmini maliyet aralığı:** Türkiye'de serbest illüstratörle 24 tutarlı vektör kare için piyasada geniş bir aralık vardır; birkaç illüstratörden portfolyo + teklif almak önerilir (fiyat burada uydurulmamıştır).

## 3D seçeneği (önerilmez, şimdilik)
Rigged GLB karakter + Three.js mümkün; ancak doğru namaz animasyonu için motion-capture ya da özel animasyon gerekir, mobil performans ve paket boyutu (~2–6 MB) artar. Kaliteli 2D set öğretim açısından yeterli ve daha güvenlidir.
