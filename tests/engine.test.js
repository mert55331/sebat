import {describe,it,expect} from "vitest";
import {addDays} from "../src/lib/time.js";
import {evaluate,proposals,applyProposal,dismissProposal,recovery,nextStep,dailyRun,weeklySeries,adherence,trackedOn} from "../src/engine/habit-engine.js";

const T="2026-11-20";
/** start'tan itibaren gün gün işaret üretir: f(dayIndex, k) → "v"|"k"|null */
function user({days=21,habits=["aksam"],f=()=> "v",plans={},extra={}}={}){const start=addDays(T,-days),log={};
  for(let i=0;i<days;i++){const d=addDays(start,i);for(const k of habits){const m=f(i,k,d);if(m)(log[d]=log[d]||{})[k]=m}}
  return{mode:"habit",start,habits:habits.map(k=>({k,from:start})),log,plans,miss:{},notif:{before:30},push:{on:true},checks:[],pauses:[],pauseFrom:null,...extra}}
const allPast={sabah:"past",ogle:"past",ikindi:"past",aksam:"past",yatsi:"past"};

describe("değerlendirme",()=>{
  it("bugün sayılmaz, sadece biten günler",()=>{const s=user({days:7});(s.log[T]=s.log[T]||{}).aksam="v";
    expect(adherence(s,"aksam",T,7)).toMatchObject({eligible:7,done:7,rate:1});});
  it("düzenli kullanıcı 'steady', zorlanan 'struggling'",()=>{
    expect(evaluate(user({days:20}),T).steady).toEqual(["aksam"]);
    const s=user({days:20,habits:["aksam","yatsi"],f:(i,k)=>k==="aksam"||i%4===0?"v":null});
    const ev=evaluate(s,T);expect(ev.steady).toEqual(["aksam"]);expect(ev.struggling).toEqual(["yatsi"]);});
  it("özel gün modundaki günler değerlendirmeye girmez",()=>{const s=user({days:10,f:(i)=>i<5?"v":null});s.pauses=[[addDays(T,-5),addDays(T,-1)]];
    expect(adherence(s,"aksam",T,7)).toMatchObject({eligible:2,done:2});});
});

describe("öneriler (her kullanıcıya farklı)",()=>{
  it("düzenli kullanıcıya sıradaki vakti önerir, uygulanınca geçmişe yazar ve tekrar etmez",()=>{const s=user({days:20});
    const p=proposals(s,T);expect(p[0]).toMatchObject({kind:"add",k:"yatsi"});
    expect(applyProposal(s,T,p[0])).toBe(true);expect(s.habits.map(h=>h.k)).toEqual(["aksam","yatsi"]);
    expect(s.engine.history[0]).toMatchObject({kind:"add",k:"yatsi"});expect(applyProposal(s,T,p[0])).toBe(false);
    expect(proposals(s,T).some(x=>x.kind==="add")).toBe(false);});
  it("zorlanan ve planı olmayan vakte plan önerir, sıradakini önermez",()=>{const s=user({days:14,habits:["aksam","yatsi"],f:(i,k)=>k==="aksam"?"v":i%5===0?"v":null});
    const p=proposals(s,T);expect(p.map(x=>x.kind)).toContain("plan");expect(p.some(x=>x.kind==="add")).toBe(false);});
  it("planı olduğu hâlde kaçan en yeni vakit için odak daraltma önerir; takipten çıkarmak kullanıcı onayıyla",()=>{
    const s=user({days:14,habits:["aksam","yatsi"],plans:{aksam:"Eve girince",yatsi:"Yemekten sonra"},f:(i,k)=>k==="aksam"?"v":null});
    const f=proposals(s,T).find(x=>x.kind==="focus");expect(f).toMatchObject({k:"yatsi"});expect(f.why).toContain("farz");
    expect(s.habits.length).toBe(2);applyProposal(s,T,f);expect(s.habits.map(h=>h.k)).toEqual(["aksam"]);});
  it("geç kılma eğiliminde hatırlatmayı öne almayı önerir",()=>{const s=user({days:10,f:()=> "k"});
    const r=proposals(s,T).find(x=>x.kind==="remind");expect(r.apply).toEqual({before:60});applyProposal(s,T,r);expect(s.notif.before).toBe(60);
    const s2=user({days:10,f:()=> "k",extra:{push:{on:false}}});expect(proposals(s2,T).some(x=>x.kind==="notify")).toBe(true);});
  it("tekrarlayan kaçırma sebebi ve 'bilmiyorum' için ders önerisi",()=>{const s=user({days:10,f:(i)=>i%2?"v":null});
    for(let i=1;i<=4;i++)s.miss[addDays(T,-i)]={aksam:"bilgi"};const kinds=proposals(s,T).map(x=>x.kind);
    expect(kinds).toContain("barrier");expect(kinds).toContain("lesson");});
  it("reddedilen öneri aynı hafta tekrar çıkmaz",()=>{const s=user({days:20});const p=proposals(s,T)[0];dismissProposal(s,T,p);
    expect(proposals(s,T).find(x=>x.id===p.id)).toBeUndefined();
    for(let i=0;i<7;i++)s.log[addDays(T,i)]={aksam:"v"};expect(proposals(s,addDays(T,7)).some(x=>x.kind==="add")).toBe(true);});
  it("öğrenme yolunda ve özel gün modunda öneri yok",()=>{expect(proposals({...user(),mode:"learn"},T)).toEqual([]);
    expect(proposals({...user(),pauseFrom:addDays(T,-1)},T)).toEqual([]);});
});

describe("toparlanma ve sıradaki adım",()=>{
  it("birkaç gün işaret yoksa suçlamadan geri dönüş önerir",()=>{const s=user({days:14,f:(i)=>i<10?"v":null});
    const r=recovery(s,T);expect(r.days).toBe(5);expect(r.k).toBe("aksam");expect(r.text).toContain("silmez");
    expect(recovery(user({days:14}),T)).toBeNull();});
  it("işaretlenmemiş vakti asla kılınmış saymaz; açık vakitte 'şimdi' der",()=>{const s=user({days:3,plans:{aksam:"Eve girince"}});
    const n=nextStep(s,T,{...allPast,aksam:"cur"});expect(n).toMatchObject({kind:"pray",k:"aksam"});expect(n.text).toContain("eve girince");
    expect(s.log[T]).toBeUndefined();
    expect(nextStep(s,T,allPast).kind).toBe("kaza");s.log[T]={aksam:"v"};expect(nextStep(s,T,allPast).kind).toBe("done");});
  it("planı olmayan vakit için önce plan adımı",()=>{expect(nextStep(user({days:3}),T,{...allPast,aksam:"wait"}).kind).toBe("plan");});
  it("öğrenme yolunda bugünün dersi",()=>{expect(nextStep({...user(),mode:"learn"},T,allPast,{lessonDue:true,nextLessonTitle:"Fatiha"}).title).toContain("Fatiha");});
});

describe("günlük kayıt",()=>{
  it("geçmiş günleri bir kez özetler, idempotent, kapalı günleri de doldurur",()=>{const s=user({days:5,f:(i)=>i===2?null:"v"});
    expect(dailyRun(s,T)).toBe(true);expect(Object.keys(s.engine.days)).toHaveLength(5);expect(s.engine.days[addDays(T,-3)]).toEqual({n:1,done:0,ontime:0});
    const snap=JSON.stringify(s.engine);expect(dailyRun(s,T)).toBe(false);expect(JSON.stringify(s.engine)).toBe(snap);
    expect(dailyRun(s,addDays(T,3))).toBe(true);expect(Object.keys(s.engine.days)).toHaveLength(8);});
  it("alışkanlık listesi sonradan değişse de geçmiş özet korunur",()=>{const s=user({days:5,habits:["aksam","yatsi"]});dailyRun(s,T);
    s.habits=[{k:"aksam",from:s.start}];expect(s.engine.days[addDays(T,-1)].n).toBe(2);});
  it("haftalık seri: 8 hafta, en eski önce",()=>{const w=weeklySeries(user({days:20}),T,8);expect(w).toHaveLength(8);expect(w[7].rate).toBe(1);expect(w[0].rate).toBeNull();});
  it("başlangıçtan önce takip yok",()=>{const s=user({days:3});expect(trackedOn(s,addDays(T,-10))).toEqual([]);});
});

import {chooseFocus,ensureFocus,focusProgress,weekStart} from "../src/engine/habit-engine.js";
describe("haftalık odak (uzun vadeli rehber)",()=>{
  it("hafta pazartesi başlar",()=>{expect(weekStart("2026-11-20")).toBe("2026-11-16");expect(weekStart("2026-11-16")).toBe("2026-11-16");expect(weekStart("2026-11-22")).toBe("2026-11-16");});
  it("zorlanan vakit için kademeli hedef ve gün düzenine göre taktik",()=>{
    const s=user({days:14,habits:["aksam","ogle"],f:(i,k)=>k==="aksam"||i%5===0?"v":null,extra:{routine:"is"}});
    const f=chooseFocus(s,T);expect(f).toMatchObject({kind:"steady",k:"ogle"});expect(f.target).toBeGreaterThanOrEqual(3);expect(f.target).toBeLessThan(7);
    expect(f.why).toContain("öğle arasının ilk 10 dakikası");});
  it("farklı kullanıcılar farklı odak alır",()=>{
    expect(chooseFocus({...user(),mode:"learn",lessons:{}},T).kind).toBe("learn");
    expect(chooseFocus(user({days:10,f:()=> "k"}),T).kind).toBe("ontime");
    expect(chooseFocus(user({days:20}),T)).toMatchObject({kind:"prepare",k:"yatsi"});
    const all=["sabah","ogle","ikindi","aksam","yatsi"];expect(chooseFocus(user({days:20,habits:all}),T).kind).toBe("keep");
    const s=user({days:20,habits:["aksam"]});s.habits.push({k:"yatsi",from:addDays(T,-3)});for(let i=1;i<=3;i++)s.log[addDays(T,-i)].yatsi="v";expect(chooseFocus(s,T)).toMatchObject({kind:"new",k:"yatsi"});});
  it("hafta içinde sabit kalır, yeni haftada kendiliğinden yenilenir ve gerekçesi geçmişe yazılır",()=>{const s=user({days:20});
    const a=ensureFocus(s,T);expect(ensureFocus(s,addDays(T,1))).toBe(a);expect(s.engine.history.filter(h=>h.kind==="focus")).toHaveLength(1);
    const b=ensureFocus(s,addDays(T,7));expect(b.week).not.toBe(a.week);expect(s.engine.history.filter(h=>h.kind==="focus")).toHaveLength(2);});
  it("ilerleme yalnız kullanıcının işaretlerinden sayılır",()=>{const s=user({days:20});const f=ensureFocus(s,T);
    const before=focusProgress(s,T,f).value;s.log[T]={aksam:"v"};expect(focusProgress(s,T,f).value).toBe(before+1);});
});

import {dayContext} from "../src/engine/habit-engine.js";
describe("günün bağlamı (vakte göre)",()=>{
  const s=()=>{const x=user({days:5,habits:["aksam","yatsi"],plans:{aksam:"Eve girince"}});delete x.log[T];return x};
  it("sabah: başlangıç adımı ve plan",()=>{const c=dayContext(s(),T,"sabah");expect(c.title).toBe("Günaydın");expect(c.text).toContain("Akşam (planın: eve girince)");});
  it("akşam: ilerleme ve kalanlar yalnız gerçek işaretlerden",()=>{const x=s();x.log[T]={aksam:"v"};const c=dayContext(x,T,"aksam");expect(c.title).toBe("Bugün 1/2 vakit");expect(c.text).toContain("Kalan: Yatsı");
    expect(dayContext(s(),T,"aksam").title).toBe("Bugün 0/2 vakit");});
  it("yatsı: günün özeti, haftalık hedef ve yarın",()=>{const x=s();x.log[T]={aksam:"k"};const c=dayContext(x,T,"yatsi",{focus:{value:3,target:5},firstTomorrow:"aksam"});
    expect(c.text).toContain("1/2 vakit (0 vaktinde)");expect(c.text).toContain("Haftalık hedef: 3/5");expect(c.text).toContain("Yatsı vakti hâlâ açık");expect(c.text).toContain("Yarın ilk adım: Akşam");});
  it("öğrenen ve özel gün modundaki kullanıcıya farklı mesaj",()=>{expect(dayContext({...s(),mode:"learn",lessonDay:{}},T,"sabah").text).toContain("dersi hazır");
    expect(dayContext({...s(),pauseFrom:T},T,"aksam").kind).toBe("rest");});
});

import {freshStart} from "../src/engine/habit-engine.js";
describe("araştırma belgesinden",()=>{
  it("taze başlangıç: Cuma ve hicrî ay başı, mesaj bugünü işaret eder",()=>{expect(freshStart("2026-11-20")).toContain("Cuma");expect(freshStart("2026-11-19")).toBeNull();expect(freshStart("2026-11-19",1)).toContain("hicrî");
    const s=user({days:14,f:(i)=>i<9?"v":null});expect(recovery(s,"2026-11-20",undefined,{fresh:freshStart("2026-11-20")}).text).toMatch(/^Bugün Cuma.*Bugün yalnızca Akşam/);});
  it("çok düzensiz geçen haftada yeni şey eklemeden aynı plan tekrarlanır",()=>{const s=user({days:14,habits:["aksam","yatsi"],plans:{aksam:"a",yatsi:"b"},f:(i)=>i%3===0?"v":null});
    const f=chooseFocus(s,T);expect(f.kind).toBe("repeat");expect(proposals(s,T).some(p=>p.kind==="add")).toBe(false);});
});
