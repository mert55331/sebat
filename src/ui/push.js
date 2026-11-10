// Vakit bildirimleri (uygulama kapalıyken de gelir): izin, abonelik ve tercihlerin sunucuya iletilmesi.
// Sunucu: /api/push (Cloudflare: worker/index.js; Netlify: functions/push.mjs) + 5 dakikalık gönderim görevi.
import {track} from "../lib/track.js";
import {S,save,onSave} from "../state/store.js";
import {PRAY} from "../content/vakit.js";
import {addDays} from "../lib/time.js";
import {today} from "../state/logic.js";
import {env} from "./pwa.js";

const API="/api/push";
const post=(a,body)=>fetch(`${API}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});

/** "ok" | "unsupported" | "install" (iPhone'da önce ana ekrana eklenmeli) | "denied" */
export function pushState(){
  const e=env();
  if(e.os==="ios"&&!e.standalone)return"install";
  if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))return"unsupported";
  if(Notification.permission==="denied")return"denied";
  return"ok";
}
export const pushOn=()=>!!S.push?.on;

/** Sunucuya gönderilen tercihler: konum, hangi vakitler, kaç dakika önce, sessiz saatler, son 2 günde kılınanlar. */
function prefs(){const n=S.notif||{},t=today();
  const mine=S.habits.map(h=>h.k),vakits=n.all||!mine.length?PRAY.map(v=>v.k):mine;
  const done={};for(const d of [addDays(t,-1),t])done[d]=Object.keys(S.log[d]||{});
  return{lat:S.city.lat,lng:S.city.lng,tz:S.city.tz,vakits,start:true,before:+(n.before??30),
    quiet:n.quiet===false?null:{from:n.qFrom||"23:00",to:n.qTo||"06:00"},done,pausedFrom:S.pauseFrom||null,plans:Object.fromEntries(vakits.filter(k=>S.plans?.[k]).map(k=>[k,S.plans[k]]))}}

const b64=s=>{const p="=".repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(r,c=>c.charCodeAt(0))};
let lastSent="";
async function upsert(sub){const body={subscription:sub.toJSON(),prefs:prefs()},j=JSON.stringify(body.prefs);
  const r=await post("subscribe",body);if(!r.ok)throw new Error("server "+r.status);lastSent=j}

/** Bildirimleri açar (bir dokunuşun içinde çağrılmalı: izin penceresi). Hata mesajını fırlatır. */
export async function enablePush(){
  const st=pushState();if(st!=="ok")throw new Error(st);
  const perm=await Notification.requestPermission();if(perm!=="granted")throw new Error("denied");
  const reg=await navigator.serviceWorker.ready;
  const kr=await fetch(`${API}?a=key`);if(!kr.ok)throw new Error("server "+kr.status);
  const {publicKey}=await kr.json();
  let sub=await reg.pushManager.getSubscription();
  if(sub&&S.push?.key!==publicKey){await sub.unsubscribe().catch(()=>{});sub=null} // sunucu anahtarı değişmiş
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(publicKey)});
  await upsert(sub);S.push={on:true,endpoint:sub.endpoint,key:publicKey};S.notif={...(S.notif||{}),on:true};save();track("push_on");
}
/** Açılışta: bildirim açıksa ve sunucu değiştiyse (yeni anahtar) izin sormadan yeniden abone olur. */
export async function syncPush(){
  if(!pushOn()||pushState()!=="ok"||Notification.permission!=="granted"||!navigator.onLine)return;
  try{const kr=await fetch(`${API}?a=key`);if(!kr.ok)return;const {publicKey}=await kr.json();
    if(S.push.key===publicKey)return;
    const reg=await navigator.serviceWorker.ready;const old=await reg.pushManager.getSubscription();if(old)await old.unsubscribe().catch(()=>{});
    const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(publicKey)});
    await upsert(sub);S.push={on:true,endpoint:sub.endpoint,key:publicKey};save();
  }catch(e){/* sonra tekrar denenir */}
}
export async function disablePush(){
  try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();
    if(sub){await post("unsubscribe",{endpoint:sub.endpoint}).catch(()=>{});await sub.unsubscribe()}}catch(e){}
  S.push={on:false};save();
}
export async function testPush(){const r=await post("test",{endpoint:S.push?.endpoint});const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error("test "+r.status)}
/** Kılındı işareti: o vaktin "çıkmasına az kaldı" bildirimi gitmesin. */
export function pushDone(date,k){if(pushOn()&&S.push.endpoint)post("done",{endpoint:S.push.endpoint,date,k}).catch(()=>{})}

/** Konum, vakitler ya da ayarlar değişince tercihler sunucuda güncellenir (birikmiş değişiklikler 2 sn sonra tek istekte). */
let timer=0;
onSave(()=>{if(!pushOn())return;clearTimeout(timer);timer=setTimeout(async()=>{
  if(JSON.stringify(prefs())===lastSent)return;
  try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await upsert(sub)}catch(e){}},2000)});
