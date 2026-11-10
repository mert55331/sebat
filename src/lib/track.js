// Anonim kullanım sayacı: yalnız olay adı gönderilir (kimlik, IP kaydı, ibadet verisi yok). Sunucu: /api/stats
export const EVENTS=["landing","welcome_start","analysis_done","install_screen","install_done","install_move","move_in","buy_click","code_used","onboard_start","plan_start","lesson_done","push_on","install_help","delete","checkout_open","pay_start","purchase","active_d1","active_d7","active_d30","first_mark","adjust_shown","adjust_applied","recovery_shown","backup_on","export","waitlist"];
const sent=new Set();
/** once: aynı oturumda bir kez say. */
export function track(e,{once=true}={}){
  if(!EVENTS.includes(e)||(once&&sent.has(e)))return;sent.add(e);
  if(import.meta.env?.DEV||typeof navigator==="undefined"||navigator.webdriver)return;
  try{const body=JSON.stringify({e});if(!(navigator.sendBeacon&&navigator.sendBeacon("/api/stats",new Blob([body],{type:"application/json"}))))fetch("/api/stats",{method:"POST",body,keepalive:true}).catch(()=>{})}catch(err){/* sayaç hiçbir zaman uygulamayı bozmaz */}
}
