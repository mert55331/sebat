// Kur'an ayet numaraları ve ses adresleri (AlQuran Cloud / islamic.network CDN, Mişari Alafasy).
// CDN ayetleri Kur'an genelindeki sıra numarasıyla ister (1 = Fatiha 1, 6236 = Nâs 6).

/** Her surenin ayet sayısı (Hafs, 114 sure; toplam 6236). */
export const AYAH_COUNTS=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
const START=AYAH_COUNTS.reduce((a,n,i)=>(a.push(a[i]+n),a),[1]); // START[s-1] = s. surenin ilk ayetinin sıra no'su

/** Sure:ayet → Kur'an geneli sıra numarası. */
export function globalAyah(surah,ayah){
  if(!(surah>=1&&surah<=114)||!(ayah>=1&&ayah<=AYAH_COUNTS[surah-1]))throw new RangeError(`Geçersiz ayet: ${surah}:${ayah}`);
  return START[surah-1]+ayah-1;
}
export const AUDIO_BASE="https://cdn.islamic.network/quran/audio/128/ar.alafasy/";
export const ayahUrl=(surah,ayah)=>`${AUDIO_BASE}${globalAyah(surah,ayah)}.mp3`;
/** Bir surenin tamamı (ilk..son ayet) ses adresleri. Fatiha dışındaki sureler namazdaki gibi Besmele ile başlar. */
export function surahUrls(surah,{from=1,to=AYAH_COUNTS[surah-1],besmele=surah!==1&&surah!==9}={}){
  const out=besmele?[ayahUrl(1,1)]:[];for(let a=from;a<=to;a++)out.push(ayahUrl(surah,a));return out;
}

/* ===== AlQuran Cloud API yanıtı ===== */
export const API_BASE="https://api.alquran.cloud/v1/";
export const surahApiUrl=(surah,edition="ar.alafasy")=>`${API_BASE}surah/${surah}/${edition}`;
const BESMELE_RE=/^﻿?بِسْمِ\s+\S+\s+\S+\s+\S+\s*/;
/**
 * /surah/{n}/{okuyucu} yanıtını uygulama biçimine çevirir.
 * Fatiha ve Tevbe dışındaki surelerde 1. ayet metninin başındaki Besmele ayrılır; Besmele sesi
 * aynı okuyucunun Fatiha 1. ayetidir (namazdaki gibi sure Besmele ile başlar).
 */
export function parseSurah(json,surah){
  const d=json&&json.data;if(!d||!Array.isArray(d.ayahs))throw new Error("Beklenmeyen API yanıtı");
  const ayahs=d.ayahs.map(a=>({n:a.numberInSurah,g:a.number,text:String(a.text||""),audio:a.audio||(a.audioSecondary||[])[0]||null}));
  const withBesmele=surah!==1&&surah!==9;
  if(withBesmele&&ayahs[0])ayahs[0].text=ayahs[0].text.replace(BESMELE_RE,"");
  const first=ayahs.find(a=>a.audio);
  return{surah,ayahs,besmele:withBesmele&&first?first.audio.replace(/\/\d+\.mp3$/,"/1.mp3"):null};
}
/** API'ye ulaşılamazsa Alafasy için metinsiz yedek: adresler sıra numarasından hesaplanır. */
export function fallbackSurah(surah){
  const ayahs=[];for(let a=1;a<=AYAH_COUNTS[surah-1];a++)ayahs.push({n:a,g:globalAyah(surah,a),text:"",audio:ayahUrl(surah,a)});
  return{surah,ayahs,besmele:surah!==1&&surah!==9?ayahUrl(1,1):null,offline:true};
}
