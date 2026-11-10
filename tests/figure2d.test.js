import {describe,it,expect} from "vitest";
import {POSES2D,POSES2D_F,GEO,place,render2d,lerpPose} from "../src/lib/figure2d.js";
const NAMES=["niyet","kavme","tekbir","kiyam","ruku","diz","secde","celse","oturus","selamR","selamL"];
const headLow=(s,G)=>s.HC[1]+G.hr*1.1;
describe("kodla çizilen 2D figür",()=>{
  for(const[fem,P]of[[false,POSES2D],[true,POSES2D_F]]){const G=fem?GEO.f:GEO.m,g=fem?"kadın":"erkek";
    it(`${g}: tüm duruşlar var, çizim geçerli (NaN yok)`,()=>{for(const k of NAMES){expect(P[k],k).toBeTruthy();const r=render2d(P[k],fem,"t");expect(r.svg).not.toMatch(/NaN|undefined/)}});
    it(`${g}: ayakta duruşlarda ayak zeminde, baş en üstte`,()=>{for(const k of["niyet","kiyam","tekbir"]){const s=place(P[k],G);expect(s.H[1]).toBeLessThan(-80);expect(s.HC[1]).toBeLessThan(-150)}});
    it(`${g}: secdede alın ve dizler zeminde, kalça başın üstünde`,()=>{const s=place(P.secde,G);
      expect(Math.abs(headLow(s,G))).toBeLessThan(2.5);expect(Math.abs(s.lN.K[1]+G.rSh[0])).toBeLessThan(2.5);expect(s.H[1]).toBeLessThan(s.HC[1]-15);
      // eller yerde, başın yanında (kulak hizası)
      expect(Math.abs(s.aN.W[1])).toBeLessThan(6);expect(Math.abs(s.aN.W[0]-s.HC[0])).toBeLessThan(16)});
    it(`${g}: rükûda eller dizlerde, gövde öne eğik`,()=>{const s=place(P.ruku,G);
      const d=P=>Math.hypot(P[0]-s.lN.K[0],P[1]-s.lN.K[1]);expect(Math.min(d(s.aN.W),d(s.aN.T))).toBeLessThan(12);expect(P.ruku.t2).toBeGreaterThan(fem?55:80)});
    it(`${g}: oturuşta dizler zeminde, eller uyluk üstünde`,()=>{const s=place(P.oturus,G);expect(Math.abs(s.lN.K[1]+G.rSh[0])).toBeLessThan(fem?9:3);expect(s.HC[1]).toBeGreaterThan(-140)});
    it(`${g}: selamda baş sağa / sola döner`,()=>{expect(P.selamR.y).toBeGreaterThan(.5);expect(P.selamL.y).toBeLessThan(-.5)});
    it(`${g}: ara değer iki duruş arasında`,()=>{const m=lerpPose(P.kiyam,P.ruku,.5);expect(m.t2).toBeCloseTo((P.kiyam.t2+P.ruku.t2)/2);expect(render2d(m,fem,"t").svg).not.toMatch(/NaN/)});
  }
  it("erkek rükûda sırt yatay (Hanefî: sırt ve baş düz), kadında daha az eğik",()=>{expect(POSES2D.ruku.t2).toBeGreaterThan(85);expect(POSES2D_F.ruku.t2).toBeLessThan(POSES2D.ruku.t2)});
});
