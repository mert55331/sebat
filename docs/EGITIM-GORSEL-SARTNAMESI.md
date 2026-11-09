# Namaz eğitimi görselleri — durum ve ihtiyaç şartnamesi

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
