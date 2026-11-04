// Kayıtlı sesler: her anahtar bir ses adresi ya da sırayla çalınacak adres listesi. Uygulamada tek hoca okur.
// - Sureler ve Kur'an'dan olan dualar: Mişari Raşid el-Afasi, AlQuran Cloud CDN'inden ayet ayet.
// - Kur'an'dan olmayanlar (tekbir, Sübhaneke, tesbihler, Ettehiyyâtü, Salli-Bârik, Kunut, selam, zikirler):
//   hocanın kaydı src/assets/audio/<anahtar>.mp3 olarak konunca kendiliğinden kullanılır (liste ve kayıt
//   rehberi: docs/SES-KAYITLARI.md). Kaydı olmayanın sesi yoktur; cihazın konuşma sesi kullanılmaz.
// - "vakit": vakit girince çalan ses (yoksa uygulama zil sesi üretir).
import {surahUrls,ayahUrl} from "../lib/quran.js";

const local=Object.fromEntries(Object.entries(import.meta.glob("../assets/audio/*.mp3",{eager:true,query:"?url",import:"default"}))
  .map(([path,url])=>[path.split("/").pop().replace(/\.mp3$/,""),url]));

export const AUDIO={
  fatiha:surahUrls(1),
  ihlas:surahUrls(112),
  kevser:surahUrls(108),
  asr:surahUrls(103),
  felak:surahUrls(113),
  nas:surahUrls(114),
  // Rabbenâ âtinâ… (Bakara 201) + Rabbenağfirlî… (İbrahim 41)
  rabbena:[ayahUrl(2,201),ayahUrl(14,41)],
  // Hocanın kaydı varsa her şeyde o okur (Fatiha ve sureler dahil): namaz baştan sona tek sesle.
  ...local
};
// Zikirmatikteki "Allâhu ekber" ayrı kaydı yoksa tekbir kaydıyla okunur.
if(!AUDIO.allahuekber&&AUDIO.tekbir)AUDIO.allahuekber=AUDIO.tekbir;
export const AUDIO_CREDIT="Okuyan: Mişari Raşid el-Afasi";
