// Anonim kullanım sayacı: yalnız olay adı gönderilir (kimlik, IP kaydı, ibadet verisi yok). Sunucu: netlify/functions/stats.mjs
export const EVENTS=["landing","buy_click","code_used","onboard_start","plan_start","lesson_done","push_on","install_help","delete"];
const sent=new Set();
/** once: aynı oturumda bir kez say. */
export function track(e,{once=true}={}){
  if(!EVENTS.includes(e)||(once&&sent.has(e)))return;sent.add(e);
  if(import.meta.env?.DEV||typeof navigator==="undefined"||navigator.webdriver)return;
  try{const body=JSON.stringify({e});if(!(navigator.sendBeacon&&navigator.sendBeacon("/.netlify/functions/stats",new Blob([body],{type:"application/json"}))))fetch("/.netlify/functions/stats",{method:"POST",body,keepalive:true}).catch(()=>{})}catch(err){/* sayaç hiçbir zaman uygulamayı bozmaz */}
}
