import {describe,it,expect} from "vitest";
import {prayerTimes,hm,left,ymd,parseYmd,addDays,diff,fmtCount,julian} from "../src/lib/time.js";

// Yerel (yedek) hesabın bugünkü çıktısı. Algoritma değişirse bu test bilinçli olarak güncellenmeli.
// Diyanet'in resmî vakitleriyle karşılaştırma 5. adımda, servis bağlandığında eklenecek.
const SNAP=[
  ["İstanbul",41.0082,28.9784,2026,10,30,{imsak:"06:00",gunes:"07:26",ogle:"12:53",ikindi:"15:42",aksam:"18:10",yatsi:"19:31"}],
  ["Ankara",39.9334,32.8597,2026,6,21,{imsak:"03:17",gunes:"05:13",ogle:"12:55",ikindi:"16:53",aksam:"20:28",yatsi:"22:16"}],
  ["Van",38.4891,43.4089,2027,1,15,{imsak:"05:49",gunes:"07:15",ogle:"12:21",ikindi:"14:54",aksam:"17:16",yatsi:"18:38"}]
];

describe("prayerTimes",()=>{
  it.each(SNAP)("%s için yerel hesap değişmedi",(_,lat,lng,y,m,d,want)=>{
    const t=prayerTimes(y,m,d,lat,lng,3);
    expect(Object.fromEntries(Object.entries(t).map(([k,v])=>[k,hm(v)]))).toEqual(want);
  });
  it("vakitler gün içinde sıralı",()=>{
    for(const [m,d] of [[1,15],[3,21],[6,21],[9,23],[12,21]]){
      const t=prayerTimes(2026,m,d,39.9334,32.8597,3);
      const seq=[t.imsak,t.gunes,t.ogle,t.ikindi,t.aksam,t.yatsi];
      expect([...seq].sort((a,b)=>a-b)).toEqual(seq);
      seq.forEach(x=>{expect(Number.isInteger(x)).toBe(true);expect(x).toBeGreaterThan(0);expect(x).toBeLessThan(1440)});
    }
  });
  it("yazın gündüz kışın gündüzünden uzun",()=>{
    const s=prayerTimes(2026,6,21,41,29,3),w=prayerTimes(2026,12,21,41,29,3);
    expect(s.aksam-s.gunes).toBeGreaterThan(w.aksam-w.gunes+5*60);
  });
  it("julian bilinen bir tarih için doğru",()=>{expect(julian(2000,1,1)).toBe(2451544.5)});
});

describe("tarih ve süre yardımcıları",()=>{
  it("hm saati biçimler ve 24 saate sarar",()=>{
    expect(hm(0)).toBe("00:00");expect(hm(75)).toBe("01:15");expect(hm(1440+5)).toBe("00:05");expect(hm(-10)).toBe("23:50");
  });
  it("left ve fmtCount kalan süreyi yazar",()=>{
    expect(left(5)).toBe("5 dk");expect(left(125)).toBe("2 sa 5 dk");expect(left(-3)).toBe("0 dk");expect(left(4.2)).toBe("5 dk");
    expect(fmtCount(61)).toBe("1 sa 1 dk");expect(fmtCount(4.4)).toBe("4 dk");
  });
  it("ymd / addDays / diff ay ve yıl sınırlarını geçer",()=>{
    expect(ymd(2026,3,7)).toBe("2026-03-07");
    expect(addDays("2026-12-31",1)).toBe("2027-01-01");
    expect(addDays("2028-03-01",-1)).toBe("2028-02-29");
    expect(diff("2026-10-01","2026-12-05")).toBe(65);
    expect(parseYmd("1970-01-02")).toBe(864e5);
  });
});
