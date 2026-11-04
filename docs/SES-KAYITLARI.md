# Hafız ses kayıtları

Uygulamada Arapça okumalar yalnız gerçek hafız sesiyle çalınır; telefonun konuşma sesiyle Arapça okunmaz.

- **Kur'an'dan olanlar:** Fatiha, sureler ve Rabbenâ Mişari Raşid el-Afasi'nin sesiyle çalıyor (AlQuran Cloud).
- **Namaz duaları (Hisnü'l-Müslim):** Tekbir, Eûzü, Sübhaneke, rükû ve secde tesbihleri, Semiallâhü + Rabbenâ, Ettehiyyâtü, Salli-Bârik, Kunut 2, Sübhânallah ve Allâhu ekber (zikir) için `src/assets/audio/` içinde kayıt var.
- **Kayıt gerekenler:** Selam, Kunut 1 ve Elhamdülillâh. Bunlar tek başına hiçbir kaynakta bulunamadı; kaydı gelene kadar uygulamada Arapça yazısı görünür, sesi çalınmaz. (Projede ses dosyası olmayan, yalnız metin içeren kaynaklar da incelendi: fitrahive/dua-dhikr.)

## Hisnü'l-Müslim kayıtları: kaynak ve lisans

- **Kaynak:** https://github.com/rn0x/Adhkar-json (son commit 93dc3fc). Repo, sesleri hisnmuslim.com'dan aldığını yazıyor.
- **Okuyan:** Hamad ed-Düreyhim (حمد الدريهم).

| Uygulama dosyası | Kaynak dosya | İşlem |
|---|---|---|
| `subhaneke.mp3` | 28 | Olduğu gibi |
| `ruku.mp3` | 33 | Yalnız ilk okunuş (~1,9 sn); uygulama 3 kez çalar |
| `secde.mp3` | 41 | Yalnız ilk okunuş (~2,1 sn); uygulama 3 kez çalar |
| `kavme.mp3` | 38 + 39 | 38'in ilk parçası ("Semiallâhü limen hamideh") + 39'un tamamı ("Rabbenâ ve leke'l-hamd, hamden kesîran tayyiben mübâreken fîh") |
| `ettehiyyatu.mp3` | 52 | Olduğu gibi |
| `salli.mp3` | 53 | Olduğu gibi |
| `kunut2.mp3` | 118 | Olduğu gibi |
| `tekbir.mp3` (zikirmatikte "Allâhu ekber" de bu) | 241 ("Allâhu ekber!", sevinç anındaki tekbir) | Olduğu gibi (1,9 sn) |
| `euzu.mp3` | 193 | Yalnız ilk parça (0–2,75 sn); arkasındaki, metinde olmayan parça atıldı |
| `subhanallah.mp3` | 240 ("Sübhânallah!") | Yalnız ilk parça (0–3,6 sn) |

Bütün dosyalarda baştaki ve sondaki sessizlik kesildi, ses seviyesi eşitlendi (loudnorm −16 LUFS) ve dosyalar 80 kbps mono MP3'e çevrildi.

> **Lisans uyarısı:** Kaynak repoda bir lisans dosyası yok. Bu kayıtlar ücretli bir uygulamada kullanılmadan önce hisnmuslim.com'dan ya da hak sahibinden yazılı izin alınmalı. İzin alınamazsa aynı dosya adlarıyla kendi kayıtlarınızı koymanız yeterli; kod değişmez.
>
> 33, 41, 193 ve 240 numaralı kayıtlarda, metinde olmayan ek konuşma parçaları var (muhtemelen "üç kere" gibi notlar okunmuş). Uygulamada yalnız ilk parça kullanılıyor. Doğru kesildiğini bir kez dinleyerek kontrol edin. 241 ve 240 numaralı kayıtlar hayret/sevinç anındaki zikirlerdir; tonlamanın namaz için uygun olduğu dinlenerek onaylanmalı.

## Nasıl eklenir

Kayıtları `src/assets/audio/` klasörüne, aşağıdaki dosya adlarıyla koyup commit etmek yeterli. Uygulama dosyaları kendiliğinden bulur:

- namaz oynatıcısında,
- dua ekranlarında ve derslerde,
- zikirmatikte kullanır.

**Tek ses için:** Hoca Fatiha ve sureleri de okursa (`fatiha.mp3`, `ihlas.mp3` …), uygulama Afasi yerine onun kaydını çalar. Böylece namaz baştan sona tek bir hocanın sesiyle okunur.

## Dosya listesi

| Dosya | Okunacak | Not |
|---|---|---|
| `tekbir.mp3` | اللَّهُ أَكْبَرُ (Allâhu ekber) | Bir kez |
| `euzu.mp3` | أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ | Yalnız Eûzü; Besmele Fatiha'nın başında |
| `subhaneke.mp3` | Sübhâneke | Tamamı |
| `ruku.mp3` | سُبْحَانَ رَبِّيَ الْعَظِيمِ | **Bir kez** okunur, uygulama 3 kez çalar |
| `kavme.mp3` | سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ. رَبَّنَا وَلَكَ الْحَمْدُ… | İkisi art arda (şu an Hisnü'l-Müslim kaydı) |
| `secde.mp3` | سُبْحَانَ رَبِّيَ الْأَعْلَى | **Bir kez** okunur, uygulama 3 kez çalar |
| `ettehiyyatu.mp3` | Ettehiyyâtü | Tamamı |
| `salli.mp3` | Allâhümme salli + Allâhümme bârik | İkisi art arda |
| `kunut1.mp3` | Kunut 1 (Allâhümme innâ neste'înüke…) | |
| `kunut2.mp3` | Kunut 2 (Allâhümme iyyâke na'büdü…) | |
| `selam.mp3` | السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ | Bir kez; uygulama sağa ve sola iki kez çalar |
| `subhanallah.mp3` | سُبْحَانَ اللَّهِ | Zikirmatik, bir kez |
| `elhamdulillah.mp3` | الْحَمْدُ لِلَّهِ | Zikirmatik, bir kez |
| `allahuekber.mp3` | اللَّهُ أَكْبَرُ | Zikirmatik; `tekbir.mp3` ile aynı kayıt olabilir |

İsteğe bağlı, tek ses için: `fatiha.mp3`, `ihlas.mp3`, `kevser.mp3`, `asr.mp3`, `felak.mp3`, `nas.mp3`, `rabbena.mp3` (Rabbenâ âtinâ… ve Rabbenağfirlî…).

Arapça metinlerin tamamı `src/content/arabic.js` dosyasında. Kayıttan önce din görevlisine kontrol ettirilmeli.

## Kayıt önerileri

- **Ortam:** Sessiz bir oda. Telefonla çekilecekse ağzın 20–30 cm yakınında tutulmalı.
- **Format:** MP3, mono, 44.1 kHz, 96–128 kbps.
- **Kurgu:** Başta ve sonda en fazla 0,3 saniye sessizlik bırakılmalı (oynatıcı kayıtları art arda çalar). Bütün dosyalar aynı ses seviyesinde olmalı.
- **Okuyuş:** Namazdaki gibi sakin, tertilli. Tesbih ve zikirler kısa ve net.
