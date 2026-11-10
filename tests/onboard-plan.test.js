import {describe,it,expect} from "vitest";
import {reaction,preview,applyRemind,prepSteps,planIntro,howPersonalized,buildPlan} from "../src/lib/onboard-plan.js";
const base={name:"A",gender:"e",city:{name:"Ankara",lat:39.9,lng:32.8,tz:3},know:"evet",prays:["aksam"],routine:"is",wake:"6",barriers:["unut"],why:"Huzur bulmak",plans:{},notif:{on:true,before:15}};
describe("kurulum karşılıkları",()=>{
  it("bilgi seviyesine göre üç farklı karşılık",()=>{const t=["hayir","biraz","evet"].map(k=>reaction("bilgi",{...base,know:k}).text);
    expect(new Set(t).size).toBe(3);expect(t[0]).toMatch(/En başından/);expect(t[1]).toMatch(/Bildiğin yerlerden/);expect(t[2]).toMatch(/düzenli/)});
  it("her soru ve seçenek için karşılık var",()=>{
    for(const g of["k","e"])expect(reaction("cins",{...base,gender:g})).toBeTruthy();
    for(const r of["is","okul","ev","vardiya"])expect(reaction("duzen",{...base,routine:r}).built).toMatch(/rutin/);
    for(const w of["5","6","7","8"])expect(reaction("uyanis",{...base,wake:w})).toBeTruthy();
    for(const b of["unut","erte","bilgi","is","sabah","abdest","motiv"])expect(reaction("engel",{...base,barriers:[b]}).text.length).toBeGreaterThan(10);
    for(const v of["iki","gir","yok"]){const a={...base};applyRemind(a,v);expect(reaction("hatir",a).built).toMatch(/Hatırlatıcı/)}
    expect(reaction("vakit",{...base,prays:[]}).text).toMatch(/akşam/);expect(reaction("vakit",{...base,prays:["sabah","ogle","ikindi","aksam","yatsi"]}).text).toMatch(/beş vakti/);
    expect(reaction("konum",base).text).toMatch(/Ankara/);expect(reaction("neden",base)).toBeTruthy();
    expect(reaction("bag",{...base,plans:{aksam:"Eve girince"}}).text).toMatch(/eve girince/)});
  it("cevap yoksa karşılık yok",()=>{expect(reaction("bilgi",{...base,know:null})).toBeNull();expect(reaction("engel",{...base,barriers:[]})).toBeNull()});
});
describe("canlı önizleme ve plan",()=>{
  it("cevap değişince önizleme değişir",()=>{const a=preview({...base,know:"biraz"}),b=preview({...base,know:"hayir"});
    expect(a.find(x=>x.k==="ogren").v).toMatch(/tekrar/i);expect(b.find(x=>x.k==="ogren").v).toMatch(/14/);
    expect(preview({...base,barriers:["sabah"]}).find(x=>x.k==="odak").v).toBe("Sabah rutinini güçlendirme")});
  it("hatırlatma tercihi gerçek bildirim ayarına yazılır",()=>{const a={...base};applyRemind(a,"yok");expect(a.notif.on).toBe(false);applyRemind(a,"iki");expect(a.notif).toMatchObject({on:true,before:30});applyRemind(a,"gir");expect(a.notif.before).toBe(0)});
  it("hazırlık adımları gerçek sonuçları gösterir",()=>{const s=prepSteps(base);expect(s).toHaveLength(5);expect(s[0].r).toMatch(/Planı/);expect(s.at(-1).r).toBe("66 gün")});
  it("açıklama kişiye göre değişir",()=>{const x=new Set(["hayir","biraz"].map(k=>planIntro({...base,know:k})).concat([planIntro(base),planIntro({...base,prays:[]})]));expect(x.size).toBe(4);
    expect(planIntro({...base,know:"biraz"})).toMatch(/aşinasın/)});
  it("kişiselleştirme listesi cevaplardan",()=>{const h=howPersonalized(base);expect(h.map(x=>x[0])).toContain("Çalışıyorum");expect(h.length).toBeGreaterThan(3)});
  it("kalıcı plan 66 gün ve 4 aşama",()=>{const p=buildPlan(base,"2026-11-10");expect(p.days).toBe(66);expect(p.phases).toHaveLength(4);expect(p.phases.at(-1).t).toBe(66);expect(p.start).toEqual(["aksam"])});
});
