// Kurulum cevaplarından kişisel plan (DOM'a dokunmaz; testli). Ekran: screens/onboard.js
import {prayerTimes,hm} from "./time.js";

/** Yeni vakit ekleme sırası: kısa ve günün sonunda olandan, en zor olan sabaha. */
export const ADD_ORDER=["aksam","yatsi","ogle","ikindi","sabah"];
export const ROUTINES=[
  ["is","Çalışıyorum","İş yerinde ya da dışarıda"],
  ["okul","Öğrenciyim","Okul ya da üniversite"],
  ["ev","Çoğunlukla evdeyim","Ev, emekli, ev hanımı"],
  ["vardiya","Vardiyalı, düzensiz","Saatlerim değişiyor"]];
export const WAKES=[["5","05:00–06:00"],["6","06:00–07:00"],["7","07:00–08:00"],["8","08:00’den sonra"]];
const ROUTINE_TIP={
  is:"Öğle için öğle arasının ilk 10 dakikasını ayır: iş yerinde sessiz bir köşe ya da en yakın mescit. İkindiyi çıkıştan önceki molaya bağla.",
  okul:"Öğle ve ikindiyi teneffüs ya da ders arasına bağla; okulun mescidini şimdiden öğren.",
  ev:"Evdeyken en kolayı ezanla birlikte kalkmak: vakit girer girmez kıl, sonraya bırakma.",
  vardiya:"Vakitler geniş: vardiyandaki ilk molada kıl. Bildirim, vakit çıkmadan önce de hatırlatır."
};

/** Başlangıç vakitleri: namazı bilen için kıldıkları (yoksa akşam), bilmeyen için öğrenme (vakit yok). */
export function startVakits(a){if(a.know!=="evet")return[];return a.prays&&a.prays.length?ADD_ORDER.filter(k=>a.prays.includes(k)):["aksam"]}
/** İlk vakit: başlangıç vakitlerinden ekleme sırasında ilk gelen (öğrenen için 15. gün akşam). */
export const firstVakit=a=>startVakits(a)[0]||"aksam";

/**
 * Tahmini yol: hafta hafta ne eklenecek. Öğrenen: 1–2. hafta dersler, 3. hafta ilk vakit; sonra yaklaşık
 * iki haftada bir yeni vakit (gerçekte haftalık değerlendirmede "hazırım" deyince eklenir).
 */
export function roadmap(a){
  const learn=a.know!=="evet",start=startVakits(a),rest=ADD_ORDER.filter(k=>!start.includes(k)),out=[];
  if(learn){out.push({w:1,to:2,kind:"learn"});rest.forEach((k,i)=>out.push({w:3+i*2,kind:"add",k}))}
  else{out.push({w:1,kind:"start",ks:start});rest.forEach((k,i)=>out.push({w:3+i*2,kind:"add",k}))}
  return out.filter(x=>x.w<=10);
}

/** Sabah önerisi: kalkış saati sabah vaktinin içinde mi, değilse alarm saati (güneşten ~35 dk önce, 5'e yuvarlı). */
export function sabahAdvice(a,y,m,d){const T=prayerTimes(y,m,d,a.city.lat,a.city.lng,a.city.tz);
  const wake=+a.wake*60,alarm=Math.floor((T.gunes-35)/5)*5,inWindow=wake+30<=T.gunes;
  return{imsak:hm(T.imsak),gunes:hm(T.gunes),alarm:hm(alarm),inWindow,
    text:inWindow?`Sabah vakti ${hm(T.imsak)}–${hm(T.gunes)} arası; kalkış saatin bu aralıkta. Kalkınca önce sabahı kıl.`
      :`Güneş ${hm(T.gunes)}’de doğuyor; sabah için alarmı ${hm(alarm)}’e kur, kıldıktan sonra istersen uyumaya devam et.`}}
export const routineTip=a=>ROUTINE_TIP[a.routine]||ROUTINE_TIP.ev;

/** Bugün ilk vaktin saati ve geçti mi (geçtiyse "yarın"). */
export function firstTime(a,y,m,d,nowMin){const T=prayerTimes(y,m,d,a.city.lat,a.city.lng,a.city.tz),k=firstVakit(a);
  const key={sabah:"imsak",ogle:"ogle",ikindi:"ikindi",aksam:"aksam",yatsi:"yatsi"}[k],t=T[key];
  return{k,time:hm(t),when:nowMin<t?"Bugün":"Yarın"}}
