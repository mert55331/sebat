import {describe,it,expect} from "vitest";
import {AYAH_COUNTS,globalAyah,ayahUrl,surahUrls} from "../src/lib/quran.js";

describe("Kur'an ayet numaraları",()=>{
  it("114 sure, toplam 6236 ayet",()=>{expect(AYAH_COUNTS).toHaveLength(114);expect(AYAH_COUNTS.reduce((a,b)=>a+b)).toBe(6236)});
  it.each([
    [1,1,1],[1,7,7],[2,1,8],[2,255,262],   // Ayetü'l-Kürsî = 262
    [2,201,208],[14,41,1791],[108,1,6205],[107,1,6198],[103,1,6177],
    [112,1,6222],[113,1,6226],[114,1,6231],[114,6,6236]
  ])("%i:%i → %i",(s,a,g)=>expect(globalAyah(s,a)).toBe(g));
  it("geçersiz ayet hata verir",()=>{expect(()=>globalAyah(1,8)).toThrow();expect(()=>globalAyah(115,1)).toThrow();expect(()=>globalAyah(2,0)).toThrow()});
  it("adres biçimi",()=>expect(ayahUrl(112,1)).toBe("https://cdn.islamic.network/quran/audio/128/ar.alafasy/6222.mp3"));
  it("sureler Besmele ile başlar, Fatiha başlamaz (Besmele onun 1. ayeti)",()=>{
    expect(surahUrls(112).map(u=>+u.match(/(\d+)\.mp3/)[1])).toEqual([1,6222,6223,6224,6225]);
    expect(surahUrls(1)).toHaveLength(7);
  });
});

import {parseSurah,fallbackSurah,surahApiUrl} from "../src/lib/quran.js";
describe("AlQuran Cloud yanıtı",()=>{
  const B="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
  const resp=(s,ayahs)=>({code:200,data:{number:s,ayahs}});
  it("İhlâs: 1. ayetten Besmele ayrılır, Besmele sesi aynı okuyucunun 1.mp3'ü",()=>{
    const r=parseSurah(resp(112,[{number:6222,numberInSurah:1,text:B+" قُلْ هُوَ ٱللَّهُ أَحَدٌ",audio:"https://cdn.islamic.network/quran/audio/192/ar.abdulbasitmurattal/6222.mp3"},{number:6223,numberInSurah:2,text:"ٱللَّهُ ٱلصَّمَدُ",audio:"https://cdn.islamic.network/quran/audio/192/ar.abdulbasitmurattal/6223.mp3"}]),112);
    expect(r.ayahs[0].text).toBe("قُلْ هُوَ ٱللَّهُ أَحَدٌ");
    expect(r.besmele).toBe("https://cdn.islamic.network/quran/audio/192/ar.abdulbasitmurattal/1.mp3");
    expect(r.ayahs.map(a=>a.n)).toEqual([1,2]);
  });
  it("Fatiha'nın 1. ayeti Besmele'dir, ayrılmaz",()=>{
    const r=parseSurah(resp(1,[{number:1,numberInSurah:1,text:B,audio:"x/1.mp3"}]),1);
    expect(r.ayahs[0].text).toBe(B);expect(r.besmele).toBeNull();
  });
  it("ses yoksa yedek adrese düşer, bozuk yanıt hata verir",()=>{
    expect(parseSurah(resp(114,[{number:6231,numberInSurah:1,text:"a",audioSecondary:["y/6231.mp3"]}]),114).ayahs[0].audio).toBe("y/6231.mp3");
    expect(()=>parseSurah({code:404},1)).toThrow();
  });
  it("internet yokken yedek: Alafasy adresleri hesaplanır",()=>{
    const r=fallbackSurah(114);expect(r.ayahs).toHaveLength(6);expect(r.ayahs[5].audio).toMatch(/\/6236\.mp3$/);expect(r.besmele).toMatch(/\/1\.mp3$/);
  });
  it("API adresi",()=>expect(surahApiUrl(36,"ar.husary")).toBe("https://api.alquran.cloud/v1/surah/36/ar.husary"));
});
