// Vakit bildirimleri sunucusu: abonelik kaydı ve zamanı gelen bildirimlerin gönderimi.
// Depo (Netlify Blobs) ve gönderici (web-push) dışarıdan verilir; testler sahteleriyle çalıştırır.
import {createHash} from "node:crypto";
import {dueNotifications,notifId,VAKITLER} from "../../src/lib/notify.js";

const KEYS=VAKITLER.map(v=>v.k);
const subKey=endpoint=>"sub/"+createHash("sha256").update(String(endpoint)).digest("hex").slice(0,40);
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json","cache-control":"no-store"}});
const isHHMM=s=>typeof s==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** VAPID anahtarları: ilk istekte üretilip depoda saklanır (ortam değişkeni gerekmez). */
export async function vapid(store,webpush){
  let k=await store.get("vapid",{type:"json"});
  if(!k){k=await webpush.generateVAPIDKeys();await store.setJSON("vapid",k)}
  return k;
}
/** İstemciden gelen tercihleri doğrular; bilinmeyen alanlar atılır. */
export function cleanPrefs(p){
  if(!p||typeof p!=="object")return null;
  const lat=+p.lat,lng=+p.lng,tz=+p.tz;
  if(!(Math.abs(lat)<=90&&Math.abs(lng)<=180&&Math.abs(tz)<=14))return null;
  const vakits=Array.isArray(p.vakits)?p.vakits.filter(k=>KEYS.includes(k)):[];
  const before=[0,15,30,60].includes(+p.before)?+p.before:30;
  const quiet=p.quiet&&isHHMM(p.quiet.from)&&isHHMM(p.quiet.to)?{from:p.quiet.from,to:p.quiet.to}:null;
  const done={};if(p.done&&typeof p.done==="object")for(const[d,ks]of Object.entries(p.done).slice(-3))if(/^\d{4}-\d\d-\d\d$/.test(d)&&Array.isArray(ks))done[d]=ks.filter(k=>KEYS.includes(k));
  const pausedFrom=typeof p.pausedFrom==="string"&&/^\d{4}-\d\d-\d\d$/.test(p.pausedFrom)?p.pausedFrom:null;
  // Kişisel plan metinleri (ör. "Eve girince"): bildirimde gösterilir; kısa, düz metin.
  const plans={};if(p.plans&&typeof p.plans==="object")for(const k of KEYS){const v=p.plans[k];if(typeof v==="string"&&v.trim())plans[k]=v.replace(/[<>]/g,"").trim().slice(0,40)}
  return{lat,lng,tz,vakits,start:p.start!==false,before,quiet,done,pausedFrom,plans};
}

/** HTTP uç noktası: ?a=key | subscribe | unsubscribe | done | test */
export function makePushApi({store,webpush}){
  return async req=>{
    const a=new URL(req.url).searchParams.get("a");
    if(a==="key"&&req.method==="GET")return json({publicKey:(await vapid(store,webpush)).publicKey});
    if(req.method!=="POST")return json({error:"method"},405);
    let body;try{body=await req.json()}catch(e){return json({error:"json"},400)}
    const endpoint=body?.subscription?.endpoint||body?.endpoint;
    if(typeof endpoint!=="string"||!/^https:\/\//.test(endpoint)||endpoint.length>1000)return json({error:"endpoint"},400);
    const key=subKey(endpoint);
    if(a==="subscribe"){
      const s=body.subscription,prefs=cleanPrefs(body.prefs);
      if(!s?.keys?.p256dh||!s?.keys?.auth||!prefs)return json({error:"invalid"},400);
      const old=await store.get(key,{type:"json"});
      await store.setJSON(key,{subscription:{endpoint,keys:{p256dh:s.keys.p256dh,auth:s.keys.auth}},prefs,sent:old?.sent||[],updatedAt:Date.now()});
      return json({ok:true});
    }
    if(a==="unsubscribe"){await store.delete(key);return json({ok:true})}
    const rec=await store.get(key,{type:"json"});if(!rec)return json({error:"not_found"},404);
    if(a==="done"){const{date,k}=body;if(!/^\d{4}-\d\d-\d\d$/.test(date)||!KEYS.includes(k))return json({error:"invalid"},400);
      const done={...rec.prefs.done};done[date]=[...new Set([...(done[date]||[]),k])];
      rec.prefs.done=Object.fromEntries(Object.entries(done).sort().slice(-3));await store.setJSON(key,rec);return json({ok:true})}
    if(a==="test"){const r=await send(webpush,await vapid(store,webpush),rec.subscription,{title:"Sebat",body:"Bildirimler açık. Vakit girince burada haber vereceğim.",tag:"test"});
      if(r.gone)await store.delete(key);return json({ok:r.ok,status:r.status})}
    return json({error:"action"},400);
  };
}

async function send(webpush,keys,subscription,payload){
  try{await webpush.sendNotification(subscription,JSON.stringify({...payload,url:"/"}),{vapidDetails:{subject:"mailto:sebatnamaz@gmail.com",publicKey:keys.publicKey,privateKey:keys.privateKey},TTL:3600,urgency:"high"});return{ok:true}}
  catch(e){const st=e?.statusCode;return{ok:false,status:st,gone:st===404||st===410}}
}

/**
 * Zamanlanmış görev (5 dakikada bir): son çalışmadan bu yana zamanı gelen bildirimleri gönderir.
 * Aynı bildirim iki kez gitmez (kayıttaki "sent"); artık geçersiz abonelikler (404/410) silinir.
 */
export function makeCron({store,webpush}){
  return async now=>{
    const last=(await store.get("cron-last",{type:"json"}))?.at;
    const from=Math.max(last||now-6*60e3,now-20*60e3),keys=await vapid(store,webpush);let sent=0,removed=0;
    const {blobs}=await store.list({prefix:"sub/"});
    for(const b of blobs){const rec=await store.get(b.key,{type:"json"});if(!rec)continue;
      const due=dueNotifications(rec.prefs,from,now).filter(n=>!(rec.sent||[]).includes(notifId(n)));if(!due.length)continue;
      let gone=false;
      for(const n of due){const r=await send(webpush,keys,rec.subscription,{title:n.title,body:n.body,tag:notifId(n)});
        if(r.gone){gone=true;break}if(r.ok){sent++;rec.sent=[...(rec.sent||[]),notifId(n)].slice(-40)}}
      if(gone){await store.delete(b.key);removed++}else await store.setJSON(b.key,rec);
    }
    await store.setJSON("cron-last",{at:now});
    return{from,to:now,subscribers:blobs.length,sent,removed};
  };
}
