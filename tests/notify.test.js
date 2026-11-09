import {describe,it,expect} from "vitest";
import {dueNotifications,inQuiet,dayCandidates,notifId} from "../src/lib/notify.js";
import {prayerTimes} from "../src/lib/time.js";

const IST={lat:41.0082,lng:28.9784,tz:3};
const at=(s)=>Date.parse(s+"+03:00");   // İstanbul yerel saat → ms
const base={...IST,vakits:["aksam","yatsi"],start:true,before:30,quiet:{from:"23:00",to:"06:00"},done:{}};
const T=prayerTimes(2026,11,4,IST.lat,IST.lng,3);   // akşam/yatsı dakikaları
const hhmm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");

describe("sessiz saatler",()=>{
  it("gece yarısını geçen aralık",()=>{const q={from:"23:00",to:"06:00"};
    expect(inQuiet(23*60+30,q)).toBe(true);expect(inQuiet(5*60,q)).toBe(true);expect(inQuiet(6*60,q)).toBe(false);expect(inQuiet(12*60,q)).toBe(false)});
  it("aynı gün içindeki aralık ve kapalı",()=>{expect(inQuiet(13*60,{from:"12:00",to:"14:00"})).toBe(true);expect(inQuiet(13*60,null)).toBe(false)});
});

describe("vakit bildirimleri",()=>{
  it("akşam girince ve yatsıya 30 dk kala",()=>{
    const from=at(`2026-11-04T${hhmm(T.aksam-1)}:00`),to=from+5*60e3;
    const n=dueNotifications(base,from,to);expect(n.map(x=>x.title)).toEqual(["Akşam vakti girdi"]);
    const b=at(`2026-11-04T${hhmm(T.yatsi-30)}:00`);expect(dueNotifications(base,b,b+60e3).map(x=>x.title)).toEqual(["Akşam vaktinin çıkmasına 30 dk"]);
  });
  it("kılındı işaretlenen vaktin 'çıkmasına az kaldı' bildirimi gitmez",()=>{
    const b=at(`2026-11-04T${hhmm(T.yatsi-30)}:00`);
    expect(dueNotifications({...base,done:{"2026-11-04":["aksam"]}},b,b+60e3)).toEqual([]);
  });
  it("seçilmeyen vakit için bildirim yok",()=>{
    const o=at(`2026-11-04T${hhmm(T.ogle)}:00`);expect(dueNotifications(base,o-60e3,o+60e3)).toEqual([]);
  });
  it("sessiz saatte gitmez; sabah girişi istisna",()=>{
    const p={...base,vakits:["sabah","yatsi"]},Tn=prayerTimes(2026,11,5,IST.lat,IST.lng,3);
    const day=at("2026-11-04T00:00:00");const n=dueNotifications(p,day,day+2*864e5).filter(x=>x.date==="2026-11-04");
    expect(n.some(x=>x.k==="sabah"&&x.kind==="start")).toBe(true);           // imsak ~06:00 sessiz saatte bile
    // yatsıya çıkmadan önce (ertesi imsak − 30 dk) sessiz saatte → gönderilmez
    expect(n.some(x=>x.k==="yatsi"&&x.kind==="before")).toBe(Tn.imsak-30>=6*60);
  });
  it("özel gün modunda hiç gitmez; tekrarlanmaz",()=>{
    const from=at("2026-11-04T00:00:00");
    expect(dueNotifications({...base,pausedFrom:"2026-11-04"},from,from+864e5)).toEqual([]);
    const all=dueNotifications(base,from,from+864e5);expect(new Set(all.map(notifId)).size).toBe(all.length);
  });
  it("bir günde: her vakit için giriş + çıkmadan önce",()=>{
    const c=dayCandidates({...base,vakits:["sabah","ogle","ikindi","aksam","yatsi"]},2026,11,4);
    expect(c.filter(x=>x.kind==="start")).toHaveLength(5);expect(c.filter(x=>x.kind==="before")).toHaveLength(5);
  });
});

import {dayCandidates as dc2} from "../src/lib/notify.js";
import {cleanPrefs as cp2} from "../netlify/lib/push-core.mjs";
import {describe as d2,it as i2,expect as e2} from "vitest";
d2("kişisel bildirim metni",()=>{
  i2("plan varsa bildirim planı söyler; plan metni temizlenir",()=>{
    const p=cp2({lat:41,lng:29,tz:3,vakits:["aksam"],plans:{aksam:"Eve girince<script>",sabah:"x",bilinmeyen:"y"}});
    e2(p.plans).toEqual({aksam:"Eve girincescript",sabah:"x"});
    const c=dc2({...p,plans:{aksam:"Eve girince"}},2026,11,20).find(x=>x.kind==="start");e2(c.body).toMatch(/^Kalk, abdest al: planın eve girince kılmak\./);
    e2(dc2({...p,plans:{}},2026,11,20).find(x=>x.kind==="start").body).toMatch(/Kalkıp abdest almak/);});
});
