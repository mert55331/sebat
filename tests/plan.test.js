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
