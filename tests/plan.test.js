import {describe,it,expect} from "vitest";
import {startVakits,firstVakit,roadmap,sabahAdvice,firstTime,routineTip} from "../src/lib/plan.js";
const city={lat:41.0082,lng:28.9784,tz:3};

describe("kişisel plan",()=>{
  it("bilen: kıldığı vakitler ekleme sırasında; hiç kılmıyorsa akşam",()=>{
    expect(startVakits({know:"evet",prays:["ogle","aksam"]})).toEqual(["aksam","ogle"]);
    expect(startVakits({know:"evet",prays:[]})).toEqual(["aksam"]);
    expect(startVakits({know:"hayir",prays:["aksam"]})).toEqual([]);
    expect(firstVakit({know:"biraz"})).toBe("aksam");
  });
  it("yol: öğrenen 2 hafta ders, 3. hafta akşam, sonra iki haftada bir",()=>{
    expect(roadmap({know:"hayir"}).map(x=>x.kind==="add"?`${x.w}:${x.k}`:x.kind)).toEqual(["learn","3:aksam","5:yatsi","7:ogle","9:ikindi"]);
  });
  it("yol: akşam ve yatsıyı kılan için sıradaki öğle (3. hafta)",()=>{
    const r=roadmap({know:"evet",prays:["aksam","yatsi"]});expect(r[0]).toMatchObject({w:1,kind:"start",ks:["aksam","yatsi"]});expect(r[1]).toMatchObject({w:3,k:"ogle"});
  });
  it("sabah: geç kalkana alarm önerisi, erken kalkana vakit içinde",()=>{
    const late=sabahAdvice({wake:"8",city},2026,11,5),early=sabahAdvice({wake:"6",city},2026,11,5);
    expect(late.inWindow).toBe(false);expect(late.text).toContain("alarmı");expect(late.alarm<late.gunes).toBe(true);
    expect(early.inWindow).toBe(true);
  });
  it("ilk vaktin saati; geçtiyse yarın",()=>{
    const a={know:"evet",prays:[],city};expect(firstTime(a,2026,11,5,9*60)).toMatchObject({k:"aksam",when:"Bugün"});
    expect(firstTime(a,2026,11,5,23*60).when).toBe("Yarın");
  });
  it("düzen önerisi",()=>{expect(routineTip({routine:"is"})).toContain("öğle arası");expect(routineTip({})).toContain("ezanla")});
});

import {planType,planProfile} from "../src/lib/plan.js";
describe("plan tipi",()=>{
  const base={know:"evet",prays:[],barriers:[],routine:"is",wake:"6"};
  it("cevaplara göre farklı plan",()=>{
    expect(planType({...base,know:"hayir"})).toBe("temel");expect(planType({...base,know:"biraz"})).toBe("tazele");
    expect(planType(base)).toBe("ilk");expect(planType({...base,prays:["aksam"]})).toBe("genis");
    expect(planType({...base,prays:["aksam","yatsi","ogle"]})).toBe("tamam");expect(planType({...base,prays:["sabah","ogle","ikindi","aksam","yatsi"]})).toBe("kalici");});
  it("odaklar engellerden ve düzenden gelir, her zaman 3 tane",()=>{
    const p=planProfile({...base,prays:["aksam","yatsi"],barriers:["sabah","unut","motiv"]});
    expect(p.name).toBe("Adım Adım Genişleme Planı");expect(p.label).toBe("Akşam-Yatsı");expect(p.focus).toHaveLength(3);
    expect(p.focus.map(f=>f[1])).toEqual(["Sabah en sona","Hatırlatma + anına bağlama","Mesai düzenine göre"]);
    const r=planProfile({...base,prays:["aksam"],barriers:["is","unut"]});expect(r.focus.map(f=>f[1])).toEqual(["İş/okul arası namaz","Hatırlatma + anına bağlama","Küçük ve sürekli"]);
    expect(planProfile({...base,prays:["aksam","yatsi","ogle"]}).label).toBe("");
    const q=planProfile({...base,know:"hayir",routine:"ev",wake:"8"});expect(q.focus).toHaveLength(3);expect(q.label).toBe("");
    expect(q.focus.map(f=>f[1])).toContain("Geç kalkan için sabah");});
});
