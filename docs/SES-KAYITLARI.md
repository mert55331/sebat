# Hafız ses kayıtları

Uygulamada Arapça okumalar yalnız gerçek hafız sesiyle çalınır. Telefonun konuşma sesi (TTS) hiçbir yerde kullanılmaz.

## Şu an çalanlar
- **Kur'an'dan olanlar:** Fatiha, İhlâs, Kevser, Asr, Felak, Nâs ve Rabbenâ (Bakara 201 + İbrahim 41).
- **Okuyan:** Mişari Raşid el-Afasi (AlQuran Cloud). Kayıtlar resmî API'den ayet numarasıyla alınır; üzerinde kesme ya da düzenleme yapılmaz.

## Kayıt gerekenler
Aşağıdakiler Kur'an ayeti olmadığı için hazır, güvenilir ve izinli bir kaynakta bulunamadı. Kaydı gelene kadar uygulamada Arapça yazısı ve "Hafız kaydı yakında" görünür, ses çalınmaz.

Daha önce Hisnü'l-Müslim kayıtlarından (rn0x/Adhkar-json) kesilerek eklenen sesler kaldırıldı. Bu kayıtlar dinlenerek doğrulanamamıştı ve bazılarında yanlış bölüm çalıyordu (ör. secde tesbihi yerine başka bir okuma). Lisansları da belirsizdi.

## Nasıl eklenir
Kayıtları `src/assets/audio/` klasörüne aşağıdaki dosya adlarıyla koyup commit etmek yeterli. Uygulama dosyaları kendiliğinden kullanır:
- namaz oynatıcısında,
- dua ekranlarında ve derslerde,
- zikirmatikte.

**Tek ses için:** Hoca Fatiha ve sureleri de okursa (`fatiha.mp3`, `ihlas.mp3` …), uygulama Afasi yerine onun kaydını çalar. Böylece namaz baştan sona tek bir hocanın sesiyle okunur.

| Dosya | Okunacak | Not |
|---|---|---|
| `tekbir.mp3` | اللَّهُ أَكْبَرُ (Allâhu ekber) | Bir kez; zikirmatikteki "Allâhu ekber" de bu kayıtla çalar |
| `euzu.mp3` | أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ | Yalnız Eûzü; Besmele Fatiha kaydının başında |
| `subhaneke.mp3` | Sübhâneke | Tamamı |
| `ruku.mp3` | سُبْحَانَ رَبِّيَ الْعَظِيمِ | **Bir kez** okunur; uygulama 3 kez çalar |
| `kavme.mp3` | سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ. رَبَّنَا لَكَ الْحَمْدُ | İkisi art arda |
| `secde.mp3` | سُبْحَانَ رَبِّيَ الْأَعْلَى | **Bir kez** okunur; uygulama 3 kez çalar |
| `ettehiyyatu.mp3` | Ettehiyyâtü | Tamamı |
| `salli.mp3` | Allâhümme salli + Allâhümme bârik | İkisi art arda |
| `kunut1.mp3` | Kunut 1 (Allâhümme innâ neste'înüke…) | |
| `kunut2.mp3` | Kunut 2 (Allâhümme iyyâke na'büdü…) | |
| `selam.mp3` | السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ | Bir kez; uygulama sağa ve sola iki kez çalar |
| `subhanallah.mp3` | سُبْحَانَ اللَّهِ | Zikirmatik, bir kez |
| `elhamdulillah.mp3` | الْحَمْدُ لِلَّهِ | Zikirmatik, bir kez |

Arapça metinlerin tamamı `src/content/arabic.js` dosyasında. Kayıttan önce din görevlisine kontrol ettirilmeli. Ekrandaki "Doğrulurken" metni şu an "Rabbenâ ve leke'l-hamd, hamden kesîran…" şeklinde. Hoca yalnız "Rabbenâ leke'l-hamd" okuyacaksa bu metin de ona göre düzeltilmeli.

## Kayıt önerileri
- **Ortam:** Sessiz bir oda. Telefonla çekilecekse ağzın 20–30 cm yakınında tutulmalı.
- **Format:** MP3, mono, 44.1 kHz, 96–128 kbps.
- **Kurgu:** Başta ve sonda en fazla 0,3 saniye sessizlik bırakılmalı (oynatıcı kayıtları art arda çalar). Bütün dosyalar aynı ses seviyesinde olmalı.
- **Okuyuş:** Namazdaki gibi sakin, tertilli. Kayıtta yalnız okunacak metin olmalı; başlık, numara ya da açıklama okunmamalı.
- **Kontrol:** Her dosya eklenmeden önce baştan sona dinlenmeli.
