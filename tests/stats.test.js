import {describe,it,expect} from "vitest";
import {makeStatsApi} from "../netlify/lib/stats-core.mjs";

const mem=()=>{const m=new Map();return{get:async k=>m.get(k)??null,set:async(k,v)=>{m.set(k,v)},delete:async k=>{m.delete(k)},list:async()=>({blobs:[...m.keys()].map(key=>({key}))}),m}};
const post=b=>new Request("https://x/s",{method:"POST",body:JSON.stringify(b)});
describe("stats",()=>{
  it("bilinen olayları günlük sayar, bilinmeyeni reddeder",async()=>{const store=mem(),api=makeStatsApi({store,key:"k",now:()=>Date.UTC(2026,10,5,10)});
    expect((await api(post({e:"landing"}))).status).toBe(200);await api(post({e:"landing"}));
    expect((await api(post({e:"aksam_kildi"}))).status).toBe(400);
    expect(store.m.get("2026-11-05/landing")).toBe("2");});
  it("okuma anahtar ister",async()=>{const store=mem(),api=makeStatsApi({store,key:"k",now:()=>Date.UTC(2026,10,5,10)});await api(post({e:"plan_start"}));
    expect((await api(new Request("https://x/s?key=yanlis"))).status).toBe(401);
    const j=await (await api(new Request("https://x/s?key=k"))).json();expect(j.days[0]).toEqual({day:"2026-11-05",plan_start:1});
    expect((await api(new Request("https://x/s"))).status).toBe(401);});
});

describe("yönetim paneli: anonim yolculuk",()=>{
  const T0=Date.UTC(2026,10,13,9);
  const mk=()=>{let t=T0;const store=mem(),api=makeStatsApi({store,key:"k",now:()=>t,price:299});
    const send=(sid,e,x={})=>api(post({e,sid,...x}));return{store,api,send,tick:ms=>{t+=ms}}};
  it("ziyaretçi başına adımları, kaynağı ve cihazı tutar; kişisel bilgi tutmaz",async()=>{const w=mk();
    await w.send("aaaaaaaaaa1","visit",{src:"meta",cmp:"Kasim_Lansman",ad:"video-1",dev:"iphone-instagram",email:"x@y.co",name:"Ali"});
    await w.send("aaaaaaaaaa1","welcome_start");await w.send("aaaaaaaaaa1","ob_ad");
    const s=JSON.parse(w.store.m.get("s/aaaaaaaaaa1"));expect(s).toMatchObject({src:"meta",cmp:"kasim_lansman",ad:"video-1",dev:"iphone-instagram"});
    expect(Object.keys(s.ev)).toEqual(["visit","welcome_start","ob_ad"]);expect(JSON.stringify(s)).not.toMatch(/x@y|Ali/);
    expect((await w.api(post({e:"visit",sid:"KISA"}))).status).toBe(200);expect(w.store.m.has("s/KISA")).toBe(false);});
  it("huni, soru kaybı, kaynak kırılımı ve son ziyaretçiler",async()=>{const w=mk();
    const path=async(sid,evs,x)=>{for(const e of evs){await w.send(sid,e,x);w.tick(1000)}};
    await path("u000000001",["visit"],{src:"meta"});
    await path("u000000002",["visit","welcome_start","onboard_start","ob_ad","ob_cins","ob_konum"],{src:"meta"});
    await path("u000000003",["visit","welcome_start","onboard_start","ob_ad","ob_cins","ob_konum","ob_bilgi","analysis_done","checkout_open","pay_start"],{src:"meta"});
    await path("u000000004",["visit","welcome_start","onboard_start","ob_ad","analysis_done","checkout_open","pay_start","purchase","install_done"],{src:"instagram"});
    const r=await (await w.api(new Request("https://x/s?a=dash&days=7&key=k"))).json();
    expect(r.funnel.map(f=>f.n)).toEqual([4,3,3,2,2,2,1,1]);expect(r.buyers).toBe(1);expect(r.revenue).toBe(299);
    expect(r.questions.find(q=>q.e==="ob_konum").n).toBe(2);
    expect(r.bySource.find(g=>g.g==="meta")).toMatchObject({visit:3,analysis:1,checkout:1,purchase:0});
    const st=Object.fromEntries(r.recent.map(x=>[x.steps,x.t]));
    expect(r.recent.map(x=>x.t)).toEqual(expect.arrayContaining(["Girdi, başlamadı","Soruda bıraktı: Şehir","Kart ekranında bıraktı","Satın aldı · ana ekranda"]));void st;
    expect((await w.api(new Request("https://x/s?a=dash&key=yanlis"))).status).toBe(401);});
  it("90 günden eski yolculuklar silinir",async()=>{const w=mk();await w.send("eskieskies1","visit");w.tick(91*864e5);await w.send("yeniyeniye1","visit");
    await w.api(new Request("https://x/s?a=dash&key=k"));expect(w.store.m.has("s/eskieskies1")).toBe(false);expect(w.store.m.has("s/yeniyeniye1")).toBe(true);});
});
