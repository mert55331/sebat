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
    expect([...w.store.m.keys()].filter(k=>k.startsWith("e/aaaaaaaaaa1/")).map(k=>k.split("/")[2])).toEqual(["visit","welcome_start","ob_ad"]);
    expect(JSON.stringify([...w.store.m.values()])).not.toMatch(/x@y|Ali/);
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

describe("canlı görünüm",()=>{
  it("son 2 dk aktifleri ekranlara göre gruplar, akışı ve satışı gösterir; ping sayaca yazılmaz",async()=>{let t=Date.UTC(2026,10,13,9);const store=mem(),api=makeStatsApi({store,key:"k",now:()=>t,price:299});
    const send=b=>api(post(b));
    await send({e:"visit",sid:"canli000001",src:"meta",dev:"iphone-instagram"});await send({e:"ping",sid:"canli000001",at:"Soru: Şehir"});
    await send({e:"visit",sid:"canli000002",src:"meta",dev:"android"});await send({e:"checkout_open",sid:"canli000002"});await send({e:"ping",sid:"canli000002",at:"Ödeme formunda"});
    await send({e:"purchase",sid:"canli000003",src:"instagram",dev:"iphone"});
    await send({e:"ping",sid:"eskieski0001",at:"Karşılama"});t+=3*60e3;await send({e:"ping",sid:"canli000001",at:"Plan ekranında"});await send({e:"ping",sid:"canli000002",at:"Kart ekranında"});
    const r=await (await api(new Request("https://x/s?a=live&key=k"))).json();
    expect(r.active).toBe(2);expect(r.stages.find(s=>s.g==="Kart ekranında").n).toBe(1);expect(r.stages.find(s=>s.g==="Plan ekranında").n).toBe(1);
    expect(r.feed.map(f=>f.t2)).toEqual(expect.arrayContaining(["Ödeme ekranını açtı","🎉 Satın aldı"]));expect(r.last30).toMatchObject({checkout:1,purchase:1,revenue:299});
    expect([...store.m.keys()].some(k=>k.endsWith("/ping"))).toBe(false);
    expect((await send({e:"ping",sid:"x"})).status).toBe(400);expect((await api(new Request("https://x/s?a=live&key=yanlis"))).status).toBe(401);
    t+=31*60e3;await api(new Request("https://x/s?a=live&key=k"));expect(store.m.has("l/eskieski0001")).toBe(false);});
});

describe("aynı anda gelen olaylar",()=>{
  it("iki olay aynı anda gelse de ikisi de kaydedilir (önceden biri kayboluyordu)",async()=>{const store=mem(),api=makeStatsApi({store,key:"k",now:()=>Date.UTC(2026,10,14,9)});
    await api(post({e:"visit",sid:"yaris000001",src:"meta"}));
    await Promise.all(["onboard_start","ob_cins","ob_ad","welcome_start"].map(e=>api(post({e,sid:"yaris000001"}))));
    const r=await (await api(new Request("https://x/s?a=dash&days=1&key=k"))).json();
    expect(r.questions.find(q=>q.e==="ob_cins").n).toBe(1);expect(r.funnel.find(f=>f.e==="onboard_start").n).toBe(1);expect(r.funnel.find(f=>f.e==="welcome_start").n).toBe(1);});
});
