# Hafız ses kayıtları

Uygulamada Arapça okumalar yalnız gerçek hafız sesiyle çalınır. Telefonun konuşma sesi (TTS) hiçbir yerde kullanılmaz.

## Şu an çalanlar
- **Kur'an'dan olanlar:** Fatiha, İhlâs, Kevser, Asr, Felak, Nâs ve Rabbenâ (Bakara 201 + İbrahim 41).
  - Okuyan: Mişari Raşid el-Afasi (AlQuran Cloud).
  - Resmî API'den ayet numarasıyla alınır; kesme ya da düzenleme yapılmaz.
- **Namaz duaları:** Tekbir, Eûzü, Sübhaneke, rükû tesbihi, rükûdan doğrulma (Semiallâhü + Rabbenâ ve leke'l-hamd…), secde tesbihi, Ettehiyyâtü, Salli-Bârik ve Kunut 2.
  - Okuyan: Hamad ed-Düreyhim (Hisnü'l-Müslim kayıtları, rn0x/Adhkar-json).
  - Ürün sahibi kayıtları cümle cümle dinleyip doğru parçaları kendisi seçti; dosyalar yalnız bu parçalardan oluşturuldu (tablo aşağıda).

| Dosya | Seçilen parça | Kaynak aralığı |
|---|---|---|
| `tekbir.mp3` | 241 · 1 | 0,00–1,94 sn |
| `euzu.mp3` | 193 · 2 | 3,43–9,23 sn |
| `subhaneke.mp3` | 28 · 1–4 | 0,61–12,23 sn |
| `ruku.mp3` | 33 · 3 | 5,33–9,44 sn (uygulama 3 kez çalar) |
| `kavme.mp3` | 38 · 3 + 39 · 1 | 5,44–8,03 sn + 0,29–7,23 sn |
| `secde.mp3` | 41 · 3 | 4,90–7,60 sn (uygulama 3 kez çalar) |
| `ettehiyyatu.mp3` | 52 · 1–5 | Kaydın tamamı |
| `salli.mp3` | 53 · 1–5 | Kaydın tamamı |
| `kunut2.mp3` | 118 · 1–11 | 0,92–36,60 sn |

Ardışık parçalar aradaki doğal duraklamayla tek aralık olarak alındı. İki kayıt arasına 0,45 sn boşluk kondu. Ses seviyesi eşitlendi (−16 LUFS), dosyalar 80 kbps mono MP3.

> **Lisans uyarısı:** Kaynak repoda lisans dosyası yok. Ücretli satıştan önce hisnmuslim.com'dan ya da hak sahibinden yazılı izin alınmalı. İzin alınamazsa aynı dosya adlarıyla hoca kayıtları konur; kod değişmez.

## Kayıt gerekenler
Aşağıdaki okumaların uygun parçası bulunamadı. Selam, Kunut 1 ve Elhamdülillâh kaynakta yok; Sübhânallah kaydında doğru parça yoktu. Kaydı gelene kadar uygulamada Arapça yazısı ve "Hafız kaydı yakında" görünür, ses çalınmaz.

## Nasıl eklenir
Kayıtları `src/assets/audio/` klasörüne aşağıdaki dosya adlarıyla koyup commit etmek yeterli. Uygulama dosyaları kendiliğinden kullanır:
- namaz oynatıcısında,
- dua ekranlarında ve derslerde,
- zikirmatikte.

**Tek ses için:** Hoca Fatiha ve sureleri de okursa (`fatiha.mp3`, `ihlas.mp3` …), uygulama Afasi yerine onun kaydını çalar. Böylece namaz baştan sona tek bir hocanın sesiyle okunur.

| Dosya | Okunacak | Not |
|---|---|---|
| `kunut1.mp3` | Kunut 1 (Allâhümme innâ neste'înüke…) | |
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
