// Vakit bildirimlerinin zamanlaması. Hem sunucu (Cloudflare worker/index.js, Netlify functions/push-cron.mjs) hem testler kullanır; DOM yok.
// Bir abonenin tercihleri (prefs) ve bir zaman aralığı verilince, o aralıkta gönderilmesi gereken bildirimleri döndürür.
import {prayerTimes,ymd,hm} from "./time.js";

export const VAKITLER=[
  {k:"sabah",n:"Sabah",start:"imsak",end:"gunes"},
  {k:"ogle",n:"Öğle",start:"ogle",end:"ikindi"},
  {k:"ikindi",n:"İkindi",start:"ikindi",end:"aksam"},
  {k:"aksam",n:"Akşam",start:"aksam",end:"yatsi"},
  {k:"yatsi",n:"Yatsı",start:"yatsi",end:null}   // yatsı ertesi günün imsakına kadar
];

/**
 * prefs: {lat,lng,tz, vakits:[anahtarlar], start:true, before:dakika (0 = kapalı),
 *         quiet:{from:"23:00",to:"06:00"}|null, done:{"YYYY-AA-GG":[anahtarlar]}, pausedFrom:"YYYY-AA-GG"|null}
 */
const toMin=s=>{const[h,m]=String(s).split(":").map(Number);return h*60+m};
/** Yerel dakika (0–1439) sessiz saat aralığında mı? Aralık gece yarısını geçebilir (23:00–06:00). */
export function inQuiet(min,quiet){if(!quiet)return false;const a=toMin(quiet.from),b=toMin(quiet.to);return a<=b?min>=a&&min<b:min>=a||min<b}

/** Bir günün (yerel tarih) bildirim adayları: [{at:ms(UTC), kind, k, date, title, body}] */
export function dayCandidates(prefs,y,m,d){
  const T=prayerTimes(y,m,d,prefs.lat,prefs.lng,prefs.tz),Tn=prayerTimes(...nextDay(y,m,d),prefs.lat,prefs.lng,prefs.tz);
  const date=ymd(y,m,d),base=Date.UTC(y,m-1,d)-prefs.tz*3600e3,out=[];
  for(const v of VAKITLER){if(!(prefs.vakits||[]).includes(v.k))continue;
    const s=T[v.start],e=v.end?T[v.end]:1440+Tn.imsak;
    const plan=prefs.plans?.[v.k],pl=plan?plan.charAt(0).toLowerCase()+plan.slice(1):"";
    if(prefs.start!==false)out.push({at:base+s*60e3,local:s,kind:"start",k:v.k,date,title:`${v.n} vakti girdi`,body:pl?`Kalk, abdest al: planın ${pl} kılmak. Vakit ${hm(e)}’e kadar.`:`Kalkıp abdest almak ilk adım. Vakit ${hm(e)}’e kadar.`});
    if(prefs.before>0&&e-prefs.before>s)out.push({at:base+(e-prefs.before)*60e3,local:(e-prefs.before)%1440,kind:"before",k:v.k,date,title:`${v.n} vaktinin çıkmasına ${prefs.before} dk`,body:`${v.n} vakti ${hm(e)}’de çıkıyor. Henüz kılmadıysan şimdi iyi bir an; kıldıysan uygulamada işaretle.`});
  }
  return out;
}
function nextDay(y,m,d){const t=new Date(Date.UTC(y,m-1,d)+864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()]}

/**
 * [fromMs, toMs) aralığında gönderilecek bildirimler.
 * Sessiz saatlerde gönderilmez; tek istisna sabah vaktinin girişi (imsak çoğu zaman sessiz saatin içindedir).
 * "Çıkmasına az kaldı" bildirimi, o vakit kılınmış olarak işaretlendiyse gönderilmez. Özel gün modunda hiç gönderilmez.
 */
export function dueNotifications(prefs,fromMs,toMs){
  if(!prefs||!prefs.vakits||!prefs.vakits.length)return[];
  const out=[];
  // Aralığı kapsayan yerel günler (yatsı "çıkmadan önce" ertesi güne taşabilir: bir gün öncesi de taranır)
  for(let t=fromMs-864e5;t<toMs+864e5;t+=864e5){const L=new Date(t+prefs.tz*3600e3);
    for(const c of dayCandidates(prefs,L.getUTCFullYear(),L.getUTCMonth()+1,L.getUTCDate())){
      if(c.at<fromMs||c.at>=toMs)continue;
      if(prefs.pausedFrom&&c.date>=prefs.pausedFrom)continue;
      if(inQuiet(c.local,prefs.quiet)&&!(c.kind==="start"&&c.k==="sabah"))continue;
      if(c.kind==="before"&&(prefs.done?.[c.date]||[]).includes(c.k))continue;
      if(!out.some(o=>o.at===c.at&&o.k===c.k&&o.kind===c.kind))out.push(c);
    }}
  return out.sort((a,b)=>a.at-b.at);
}
/** Aynı bildirimin iki kez gönderilmemesi için kimlik. */
export const notifId=n=>`${n.date}:${n.k}:${n.kind}`;
