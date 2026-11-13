// Anonim kullanım ölçümü. Sunucu: /api/stats (netlify/lib/stats-core.mjs). Yönetim paneli: /yonetim.
// Gönderilen: olay adı + cihazda üretilen rastgele kimlik (kişiyle eşleştirilmez) + ilk geliş kaynağı (utm) + cihaz türü.
// Ad, e-posta, telefon, konum ve namaz verisi ASLA gönderilmez.
import {detectEnv} from "./platform.js";

const OB=["ad","cins","konum","bilgi","vakit","duzen","uyanis","engel","hatir","neden","bag"].map(k=>"ob_"+k);
export const EVENTS=["visit","landing","welcome_start","analysis_done","install_screen","install_done","install_move","move_in","buy_click","code_used","onboard_start","plan_start","lesson_done","push_on","install_help","delete","checkout_open","pay_start","pay_fail","purchase","active_d1","active_d7","active_d30","first_mark","adjust_shown","adjust_applied","recovery_shown","backup_on","export","waitlist",...OB];

const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){/* yok */}}};
/** Cihaz başına rastgele, kalıcı kimlik (kişisel bilgi içermez). */
function sid(){let s=ls.get("sebat-sid");if(!s||!/^[a-z0-9]{10,24}$/.test(s)){const a=crypto.getRandomValues(new Uint8Array(12));s=[...a].map(x=>(x%36).toString(36)).join("");ls.set("sebat-sid",s)}return s}
/** Geliş kaynağı: adreste utm_source / utm_campaign / utm_content (ya da fbclid → meta) varsa o geçerli olur; yoksa önceki kaynak, o da yoksa "direkt". */
function attribution(){let a=null;try{a=JSON.parse(ls.get("sebat-src")||"null")}catch(e){a=null}
  if(typeof location!=="undefined"){const q=new URLSearchParams(location.search),src=q.get("utm_source")||(q.get("fbclid")?"meta":q.get("gclid")?"google":"");
    if(src||!a){a={src:src||"direkt",cmp:q.get("utm_campaign")||"",ad:q.get("utm_content")||""};ls.set("sebat-src",JSON.stringify(a))}}return a}
function device(){try{const e=detectEnv(navigator.userAgent,{platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints}),ua=navigator.userAgent;
  const app=/Instagram/.test(ua)?"-instagram":/FBAN|FBAV|FB_IAB/.test(ua)?"-facebook":/TikTok|musical_ly/.test(ua)?"-tiktok":e.inApp?"-uygulama":"";
  return(e.os==="ios"?"iphone":e.os==="android"?"android":"bilgisayar")+app}catch(e){return""}}
const A=typeof location!=="undefined"?attribution():null;   // açılışta kaynak hemen okunur (adres sonradan temizlense de)

const sent=new Set();
/** once: aynı oturumda bir kez say. */
export function track(e,{once=true}={}){
  if(!EVENTS.includes(e)||(once&&sent.has(e)))return;sent.add(e);
  if(typeof navigator==="undefined")return;
  const qa=ls.get("sebat-qa")==="1";if(!qa&&(import.meta.env?.DEV||navigator.webdriver))return;
  try{const a=A||{},body=JSON.stringify({e,sid:sid(),src:a.src,cmp:a.cmp,ad:a.ad,dev:device()});
    if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/stats",new Blob([body],{type:"application/json"}))))fetch("/api/stats",{method:"POST",body,keepalive:true}).catch(()=>{})}catch(err){/* ölçüm hiçbir zaman uygulamayı bozmaz */}
}

/** Canlı görünüm nabzı: yalnız "şu an hangi ekranda" (ör. "Soru: Şehir", "Ödeme formunda"). Kişisel bilgi yok. */
export function ping(at){if(typeof navigator==="undefined")return;const qa=ls.get("sebat-qa")==="1";if(!qa&&(import.meta.env?.DEV||navigator.webdriver))return;
  try{const a=A||{},body=JSON.stringify({e:"ping",sid:sid(),at,src:a.src,cmp:a.cmp,ad:a.ad,dev:device()});
    if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/stats",new Blob([body],{type:"application/json"}))))fetch("/api/stats",{method:"POST",body,keepalive:true}).catch(()=>{})}catch(err){/* yok */}}
