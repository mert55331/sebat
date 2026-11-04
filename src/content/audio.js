// Kayıtlı sesler: her anahtar bir ses adresi ya da sırayla çalınacak adres listesi.
// Sureler ve Kur'an'dan olan dualar AlQuran Cloud CDN'inden (Mişari Alafasy) ayet ayet çalınır.
// Kur'an'dan olmayan dualar (Sübhaneke, Ettehiyyâtü, Salli-Bârik, Kunut) için kayıt yoktur;
// hafız kaydı gelince public/audio/ altına konup buraya eklenir, ör. subhaneke:"/audio/subhaneke.mp3".
// "vakit": vakit girince çalan ses (yoksa uygulama zil sesi üretir).
import {surahUrls,ayahUrl} from "../lib/quran.js";

export const AUDIO={
  fatiha:surahUrls(1),
  ihlas:surahUrls(112),
  kevser:surahUrls(108),
  asr:surahUrls(103),
  felak:surahUrls(113),
  nas:surahUrls(114),
  // Rabbenâ âtinâ… (Bakara 201) + Rabbenağfirlî… (İbrahim 41)
  rabbena:[ayahUrl(2,201),ayahUrl(14,41)]
};
/** Kaynak gösterimi (Dinle düğmesinin altında) */
export const AUDIO_CREDIT="Okuyan: Mişari Raşid el-Afasi";
