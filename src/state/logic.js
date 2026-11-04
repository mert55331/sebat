// Alan mantığı: gün/vakit durumu, alışkanlıklar, kaza, dersler, kilometre taşları.
// DOM'a dokunmaz; ortak durum S üzerinden çalışır, saati Date.now()'dan alır.
import {S,save} from "./store.js";
import {prayerTimes,tzNow,ymd,parseYmd,addDays,diff} from "../lib/time.js";
import {qiblaBearing} from "../lib/qibla.js";
import {PRAY,VN,ORDER} from "../content/vakit.js";
import {LEARN,MORE,MILES} from "../content/coach.js";

export const LEN=66;
export const now=()=>tzNow(S.city?S.city.tz:3);
export const today=()=>{const n=now();return ymd(n.y,n.m,n.d)};
export const fem=()=>S.gender==="k";
export const habitOn=(k,d)=>S.habits.some(h=>h.k===k&&parseYmd(h.from)<=parseYmd(d));
export const habitKeys=d=>PRAY.map(v=>v.k).filter(k=>habitOn(k,d));
export const paused=d=>S.pauses.some(([a,b])=>parseYmd(d)>=parseYmd(a)&&parseYmd(d)<=parseYmd(b))||(S.pauseFrom&&parseYmd(d)>=parseYmd(S.pauseFrom));
export const lg=d=>S.log[d]||(S.log[d]={});
export const dayNo=()=>diff(S.start,today())+1;
export function timesFor(d){const[a,b,c]=d.split("-").map(Number);return prayerTimes(a,b,c,S.city.lat,S.city.lng,S.city.tz)}
/** Bugünün vakit aralıkları [başlangıç, bitiş) dakika olarak; yatsı ertesi günün imsakına kadar. */
export function win(){const T=timesFor(today()),Tn=timesFor(addDays(today(),1));return{sabah:[T.imsak,T.gunes],ogle:[T.ogle,T.ikindi],ikindi:[T.ikindi,T.aksam],aksam:[T.aksam,T.yatsi],yatsi:[T.yatsi,1440+Tn.imsak],T}}
export const stat=(k,W,m)=>m<W[k][0]?"wait":m<W[k][1]?"cur":"past";
export const planTxt=k=>S.plans[k]?S.plans[k].charAt(0).toLowerCase()+S.plans[k].slice(1):"";
export const qibla=()=>qiblaBearing(S.city.lat,S.city.lng);

/* kaza: alışkanlık vakitlerinden kaçırılanlar */
export function beforeStart(d,k,W){return d===S.start&&S.startMin!=null&&W[k][1]<=S.startMin}
export function kazaList(){const t=today(),W=win(),m=now().min,out=[];if(!S.start)return out;
  for(let i=0;i<=diff(S.start,t);i++){const d=addDays(S.start,i);if(paused(d))continue;
    for(const k of habitKeys(d)){if(lg(d)[k])continue;
      if(d===t){if(stat(k,W,m)==="past"&&!beforeStart(d,k,W))out.push([d,k])}
      else if(!(diff(d,t)===1&&k==="yatsi"&&m<W.T.imsak))out.push([d,k])}}return out}
/** Vakti işaretler ("v": vaktinde, "k": kaza) ve gösterilecek mesajı döndürür. */
export function logVakit(d,k,how){const was=lg(d)[k];lg(d)[k]=how;save();
  const hk=habitKeys(d),all=hk.length&&hk.every(x=>lg(d)[x]);
  return was?"Güncellendi.":all?`${VN[k].n} kaydedildi. Bugünkü vakitlerin tamam! 🌙`:`${VN[k].n} kaydedildi. Allah kabul etsin.`}

/* dersler */
export const ALL=[...LEARN,...MORE];
export const learning=()=>S.mode==="learn";
export const lessonsDone=()=>LEARN.filter((_,i)=>S.lessons[i]).length;
export function nextLesson(){const list=learning()?LEARN.map((x,i)=>[x,i]):MORE.map((x,i)=>[x,i+LEARN.length]);return list.find(([,i])=>!S.lessons[i])||null}
export const lessonToday=()=>!!S.lessonDay[today()];

/* alışkanlık ekleme ve haftalık değerlendirme */
export function nextSug(){return ORDER.find(k=>!S.habits.some(h=>h.k===k))}
/** Son 7 günde (bugün hariç) k vaktinin kılındığı gün sayısı. */
export function lastWeekCount(k){const t=today();let cons=0;for(let i=1;i<=7;i++)if(lg(addDays(t,-i))[k])cons++;return cons}
/** En sık seçilen kaçırma sebebi: [sebep, adet] ya da undefined. */
export function topMissReason(){const reasons={};Object.values(S.miss).forEach(o=>Object.values(o).forEach(r=>reasons[r]=(reasons[r]||0)+1));return Object.entries(reasons).sort((a,b)=>b[1]-a[1])[0]}

/* kilometre taşları: ilk kez ulaşılanı kaydeder ve döndürür */
export function milestone(id){if(S.miles[id])return null;S.miles[id]=today();save();return MILES.find(x=>x[0]===id)||null}
export function checkMiles(){const t=today(),days=Object.keys(S.log).filter(d=>Object.keys(S.log[d]).length).length,got=[];
  const hit=id=>{const m=milestone(id);if(m)got.push(m)};
  if(days>=1)hit("ilk");if(days>=7)hit("hafta");if(days>=21)hit("21");if(dayNo()>=66)hit("66");
  const hk=habitKeys(t);if(hk.length&&hk.every(k=>lg(t)[k]))hit("tam");if(PRAY.every(v=>lg(t)[v.k]))hit("bes");return got}
