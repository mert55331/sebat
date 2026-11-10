import {describe,it,expect} from "vitest";
import {periodAt,minutesToNext} from "../src/lib/atmosphere.js";
import {prayerTimes} from "../src/lib/time.js";

const T={imsak:330,gunes:410,ogle:760,ikindi:930,aksam:1080,yatsi:1160};
describe("vakte göre dönem",()=>{
  it("her dönem gerçek vakit sınırlarında başlar",()=>{
    expect(periodAt(T,330).k).toBe("sabah");expect(periodAt(T,409).k).toBe("sabah");
    expect(periodAt(T,410).k).toBe("kusluk");expect(periodAt(T,759).k).toBe("kusluk");
    expect(periodAt(T,760).k).toBe("ogle");expect(periodAt(T,930).k).toBe("ikindi");
    expect(periodAt(T,1080).k).toBe("aksam");expect(periodAt(T,1160).k).toBe("yatsi");});
  it("gece yarısından sonra imsaka kadar yatsı sürer",()=>{expect(periodAt(T,1439).k).toBe("yatsi");expect(periodAt(T,0).k).toBe("yatsi");expect(periodAt(T,329).k).toBe("yatsi");
    const p=periodAt(T,0);expect(p.progress).toBeGreaterThan(0);expect(p.progress).toBeLessThan(1);});
  it("ilerleme ve sonraki geçiş",()=>{expect(periodAt(T,845).progress).toBeCloseTo(0.5);expect(minutesToNext(T,900)).toBe(30);});
  it("konuma göre değişir: aynı saatte İstanbul'da akşam olmuşken Van'da yatsı (yazın) farklı olabilir",()=>{
    const ist=prayerTimes(2026,6,21,41.01,28.98,3),van=prayerTimes(2026,6,21,38.49,43.41,3);
    const m=ist.yatsi-5;expect(periodAt(ist,m).k).toBe("aksam");expect(periodAt(van,m).k).toBe("yatsi");});
});

import {skyOrb} from "../src/lib/atmosphere.js";
describe("gökyüzünde güneş/ay",()=>{
  it("güneş kuşlukta yükselir, öğlede tepede, ikindide iner; akşamda batar, yatsıda ay",()=>{
    expect(skyOrb("kusluk",0).y).toBeGreaterThan(skyOrb("kusluk",1).y);
    expect(skyOrb("ogle",.5).y).toBeLessThan(skyOrb("kusluk",.5).y);
    expect(skyOrb("ikindi",1).y).toBeGreaterThan(skyOrb("ikindi",0).y);
    expect(skyOrb("aksam",.5).kind).toBe("set");expect(skyOrb("yatsi",.5).kind).toBe("moon");expect(skyOrb("sabah",.5).kind).toBe("dawn");
    expect(skyOrb("ikindi",0).x).toBeGreaterThan(skyOrb("kusluk",0).x)});
  it("ilerleme 0–1 dışına taşmaz",()=>{expect(skyOrb("ogle",5)).toEqual(skyOrb("ogle",1));expect(skyOrb("ogle",-2)).toEqual(skyOrb("ogle",0))});
});
