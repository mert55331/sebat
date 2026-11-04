import {describe,it,expect} from "vitest";
import {POSES,POSES_F,solve,stepsFor,buildKeys,figSVG,lerp,ease} from "../src/lib/figure.js";
import {PARTS} from "../src/content/vakit.js";
import {EZBER,TES} from "../src/content/texts.js";

describe("figür",()=>{
  it("her duruş sonlu koordinat üretir ve figür zemine oturur",()=>{
    for(const set of [POSES,POSES_F])for(const [k,p] of Object.entries(set)){
      const j=solve(p);for(const P of Object.values(j))P.forEach(v=>expect(Number.isFinite(v),k).toBe(true));
      const low=Math.max(j.HC[1]+8,j.W[1]+2.5,j.K[1]+2.5,j.A[1]+2.5,j.T[1]+2.5,j.H[1]+2.5);
      expect(low).toBeCloseTo(39,6);
    }
  });
  it("kadın duruşları erkeklerle aynı anahtarlara sahip",()=>{expect(Object.keys(POSES_F).sort()).toEqual(Object.keys(POSES).sort())});
  it("figSVG her çağrıda benzersiz clipPath kimliği verir",()=>{
    const id=s=>s.match(/clipPath id="(hc\d+)"/)[1];expect(id(figSVG(false))).not.toBe(id(figSVG(false)));
    expect(figSVG(true)).toContain('data-f="1"');
  });
  it("lerp ve ease uçlarda doğru",()=>{expect(lerp({a:0},{a:10},.5)).toEqual({a:5});expect(ease(0)).toBe(0);expect(ease(1)).toBe(1);expect(ease(.5)).toBe(.5)});
});

describe("namaz adımları",()=>{
  const count=(q,p)=>q.filter(s=>s.p===p).length;
  it("her bölümde rekât başına bir rükû ve iki secde",()=>{
    for(const parts of Object.values(PARTS))for(const part of parts){
      const q=stepsFor(part);expect(count(q,"ruku")).toBe(part.r);expect(count(q,"secde")).toBe(2*part.r);
      expect(q.at(-1).p).toBe("selam");expect(q[0].p).toBe("tekbir");
    }
  });
  it("farzın 3. ve 4. rekâtında yalnız Fatiha",()=>{
    const q=stepsFor({n:"Farz",r:4,t:"farz"}).filter(s=>s.p==="kiyam");
    expect(q[2].rd).toEqual(["fatiha"]);expect(q[3].rd).toEqual(["fatiha"]);expect(q[1].rd).toContain("kevser");
  });
  it("vitirin 3. rekâtında kunut tekbiri",()=>{
    const q=stepsFor({n:"Vitir",r:3,t:"vitir"});const i=q.findIndex(s=>s.n==="Kunut tekbiri");
    expect(i).toBeGreaterThan(0);expect(q[i].r).toBe(3);expect(q[i].rd).toEqual(["kunut1","kunut2"]);
  });
  it("dört rekâtlı namazda ilk oturuş var, iki rekâtlıda yok",()=>{
    expect(stepsFor({r:4,t:"farz"}).some(s=>s.n==="İlk oturuş")).toBe(true);
    expect(stepsFor({r:2,t:"farz"}).some(s=>s.n==="İlk oturuş")).toBe(false);
  });
  it("okunacakların hepsi içerikte var",()=>{
    for(const parts of Object.values(PARTS))for(const part of parts)for(const s of stepsFor(part))for(const k of s.rd)
      expect(k[0]==="@"?TES[k.slice(1)]:EZBER[k],k).toBeTruthy();
  });
  it("buildKeys alçak duruşa geçerken diz çökmeyi ekler, selamı iki yöne verir",()=>{
    const steps=stepsFor({r:2,t:"farz"}),keys=buildKeys(steps);
    expect(keys).toHaveLength(steps.length);
    const firstSecde=steps.findIndex(s=>s.p==="secde");expect(keys[firstSecde].segs).toEqual(["diz","secde"]);
    expect(keys.at(-1).segs).toEqual(["selamR","selamL"]);
    keys.forEach(k=>k.segs.forEach(s=>expect(POSES[s],s).toBeTruthy()));
  });
});

import {reciteKeys} from "../src/lib/figure.js";
import {ARABIC} from "../src/content/arabic.js";
import {AUDIO} from "../src/content/audio.js";
describe("adımlarda Arapça okunanlar",()=>{
  const two=stepsFor({r:2,t:"farz"}),rk=two.map(reciteKeys);
  it("1. rekât: tekbir, sonra Sübhaneke, Eûzü, Fatiha, sure",()=>{
    expect(rk[0]).toEqual(["tekbir"]);expect(rk[1]).toEqual(["subhaneke","euzu","fatiha","ihlas"]);
  });
  it("rükû ve secdede tekbir + 3 tesbih, doğrulurken Semiallâhü",()=>{
    expect(rk[two.findIndex(s=>s.p==="ruku")]).toEqual(["tekbir","ruku","ruku","ruku"]);
    expect(rk[two.findIndex(s=>s.p==="secde")]).toEqual(["tekbir","secde","secde","secde"]);
    expect(rk[two.findIndex(s=>s.p==="kavme")]).toEqual(["kavme"]);
  });
  it("2. rekâtta Sübhaneke ve Eûzü yok; son oturuşta dualar; selam iki yöne",()=>{
    const k2=two.findIndex((s,i)=>i>0&&s.r===2&&s.p==="kiyam");expect(rk[k2]).toEqual(["fatiha","kevser"]);
    expect(rk[two.findIndex(s=>s.n==="Son oturuş")]).toEqual(["tekbir","ettehiyyatu","salli","rabbena"]);
    expect(rk.at(-1)).toEqual(["selam","selam"]);
  });
  it("niyet okunmaz (Türkçe söylenir), vitirde kunut",()=>{
    expect(reciteKeys({n:"Niyet",p:"kavme",rd:[]})).toEqual([]);
    const v=stepsFor({r:3,t:"vitir"});expect(reciteKeys(v.find(s=>s.n==="Kunut tekbiri"))).toEqual(["tekbir","kunut1","kunut2"]);
  });
  it("her okunan için ya hafız kaydı ya Arapça metin var",()=>{
    for(const parts of Object.values(PARTS))for(const part of parts)for(const s of stepsFor(part))for(const k of reciteKeys(s))
      expect(!!(AUDIO[k]||ARABIC[k]),k).toBe(true);
  });
});
