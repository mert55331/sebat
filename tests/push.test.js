import {describe,it,expect,beforeEach} from "vitest";
import {makePushApi,makeCron,cleanPrefs} from "../netlify/lib/push-core.mjs";
import {prayerTimes} from "../src/lib/time.js";

function fakeStore(){const m=new Map();return{m,
  async get(k){return m.has(k)?JSON.parse(m.get(k)):null},async setJSON(k,v){m.set(k,JSON.stringify(v))},async delete(k){m.delete(k)},
  async list({prefix}){return{blobs:[...m.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}}}}
function fakePush(){const sent=[];return{sent,gone:new Set(),generateVAPIDKeys:()=>({publicKey:"PUB",privateKey:"PRIV"}),
  async sendNotification(sub,payload){if(this.gone.has(sub.endpoint)){const e=new Error("gone");e.statusCode=410;throw e}sent.push({endpoint:sub.endpoint,...JSON.parse(payload)})}}}
const req=(a,body,method="POST")=>new Request("https://x/.netlify/functions/push?a="+a,{method,body:body?JSON.stringify(body):undefined});
const SUB={endpoint:"https://push.example/abc",keys:{p256dh:"P",auth:"A"}};
const PREFS={lat:41.0082,lng:28.9784,tz:3,vakits:["aksam"],before:30,quiet:{from:"23:00",to:"06:00"}};
const T=prayerTimes(2026,11,4,41.0082,28.9784,3);
const ist=min=>Date.parse("2026-11-04T00:00:00+03:00")+min*60e3;

let store,wp,api,cron;
beforeEach(()=>{store=fakeStore();wp=fakePush();api=makePushApi({store,webpush:wp});cron=makeCron({store,webpush:wp})});

describe("abonelik",()=>{
  it("anahtar ilk istekte üretilir ve sabit kalır",async()=>{
    expect(await (await api(req("key",null,"GET"))).json()).toEqual({publicKey:"PUB"});
    expect(JSON.parse(store.m.get("vapid")).privateKey).toBe("PRIV");
  });
  it("geçersiz girdiler reddedilir",async()=>{
    expect((await api(req("subscribe",{subscription:{endpoint:"http://kotu"},prefs:PREFS}))).status).toBe(400);
    expect((await api(req("subscribe",{subscription:SUB,prefs:{...PREFS,lat:999}}))).status).toBe(400);
    expect(cleanPrefs({...PREFS,vakits:["aksam","x"],before:7,quiet:{from:"25:00",to:"06:00"}})).toMatchObject({vakits:["aksam"],before:30,quiet:null});
  });
  it("kaydol, sonra iptal",async()=>{
    expect((await api(req("subscribe",{subscription:SUB,prefs:PREFS}))).status).toBe(200);
    expect([...store.m.keys()].filter(k=>k.startsWith("sub/"))).toHaveLength(1);
    await api(req("unsubscribe",{endpoint:SUB.endpoint}));
    expect([...store.m.keys()].filter(k=>k.startsWith("sub/"))).toHaveLength(0);
  });
});

describe("zamanlanmış gönderim",()=>{
  it("akşam girince bir kez gönderir, tekrar çalışınca göndermez",async()=>{
    await api(req("subscribe",{subscription:SUB,prefs:PREFS}));
    await store.setJSON("cron-last",{at:ist(T.aksam-3)});
    const r=await cron(ist(T.aksam+2));expect(r.sent).toBe(1);expect(wp.sent[0].title).toBe("Akşam vakti girdi");
    await store.setJSON("cron-last",{at:ist(T.aksam-3)});   // aynı aralık tekrar işlense bile
    expect((await cron(ist(T.aksam+2))).sent).toBe(0);
  });
  it("kıldım işaretlenince 'çıkmasına az kaldı' gitmez",async()=>{
    await api(req("subscribe",{subscription:SUB,prefs:PREFS}));
    await api(req("done",{endpoint:SUB.endpoint,date:"2026-11-04",k:"aksam"}));
    await store.setJSON("cron-last",{at:ist(T.yatsi-33)});
    expect((await cron(ist(T.yatsi-28))).sent).toBe(0);
  });
  it("geçersiz abonelik (410) silinir",async()=>{
    await api(req("subscribe",{subscription:SUB,prefs:PREFS}));wp.gone.add(SUB.endpoint);
    await store.setJSON("cron-last",{at:ist(T.aksam-3)});
    const r=await cron(ist(T.aksam+2));expect(r.removed).toBe(1);expect([...store.m.keys()].some(k=>k.startsWith("sub/"))).toBe(false);
  });
  it("uzun aradan sonra eski bildirimleri yığmaz (en fazla 20 dk geriye bakar)",async()=>{
    await api(req("subscribe",{subscription:SUB,prefs:PREFS}));
    await store.setJSON("cron-last",{at:ist(T.aksam-600)});
    // pencere: akşamdan 10–30 dk sonra; akşam girişi (20 dk önce) yığılmaz, yatsıya 30 dk kalası henüz gelmedi
    expect((await cron(ist(T.aksam+30))).sent).toBe(0);
  });
  it("test bildirimi",async()=>{
    await api(req("subscribe",{subscription:SUB,prefs:PREFS}));
    expect(await (await api(req("test",{endpoint:SUB.endpoint}))).json()).toEqual({ok:true});expect(wp.sent[0].tag).toBe("test");
  });
});
