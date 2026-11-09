// Sebat Uyarlanabilir Alışkanlık Motoru (kural tabanlı, saf fonksiyonlar; DOM ve saat yok → testli).
// Girdi: uygulama durumu (s) ve bugünün yerel tarihi (t: "YYYY-AA-GG"). Çıktı: değerlendirme, öneriler,
// toparlanma, sıradaki adım. Durumu değiştiren tek yerler: applyProposal, dismissProposal, dailyRun.
//
// Temel ilke: kullanıcının yapmadığı bir namaz asla kılınmış sayılmaz; motor yalnızca kullanıcının kendi
// işaretlerinden (s.log) okur. Öneriler açıklanabilir (neden), geri alınabilir ve kullanıcı onayı olmadan uygulanmaz.
//
// Davranış bilimi → kural eşlemesi (ayrıntı ve kaynaklar: src/content/approach.js):
//  - Bağlamsal tekrar ve otomatikleşme (Lally ve ark. 2010; Gardner ve ark. 2012) → aynı vakit, aynı plan; yeni vakit
//    ancak önceki düzenli olunca önerilir ("add").
//  - Eğer-o-zaman planı (Gollwitzer ve Sheeran 2006) → planı olmayan ya da planına rağmen kaçan vakit için plan önerisi ("plan").
//  - İlerlemeyi izleme ve geri bildirim (Harkin ve ark. 2016) → haftalık oran, önceki haftayla karşılaştırma.
//  - Tek bir kaçırmanın alışkanlığı belirgin bozmaması (Lally ve ark. 2010) → seri yok; aksamada "kaldığın yerden" akışı.
//  - Engelle baş etme planı (problem çözme; Michie ve ark. 2013 BCT taksonomisi) → tekrarlayan kaçırma sebebine özel öneri.
import {addDays,diff} from "../lib/time.js";

export const KEYS=["sabah","ogle","ikindi","aksam","yatsi"];
export const ADD_ORDER=["aksam","yatsi","ogle","ikindi","sabah"];
const NAMES={sabah:"Sabah",ogle:"Öğle",ikindi:"İkindi",aksam:"Akşam",yatsi:"Yatsı"};
/** Türkçe ekler: -(y)ı (belirtme) ve -(y)a (yönelme). */
const ACC={sabah:"Sabah’ı",ogle:"Öğle’yi",ikindi:"İkindi’yi",aksam:"Akşam’ı",yatsi:"Yatsı’yı"};
const DAT={sabah:"Sabah’a",ogle:"Öğle’ye",ikindi:"İkindi’ye",aksam:"Akşam’a",yatsi:"Yatsı’ya"};

/* ---------- yardımcılar ---------- */
const habitOn=(s,k,d)=>(s.habits||[]).some(h=>h.k===k&&h.from<=d);
export function isPaused(s,d){return (s.pauses||[]).some(([a,b])=>d>=a&&d<=b)||(!!s.pauseFrom&&d>=s.pauseFrom)}
const mark=(s,d,k)=>(s.log&&s.log[d]&&s.log[d][k])||null;
/** Bir günde takip edilen vakitler (başlangıçtan önce ve özel gün modunda boş). */
export function trackedOn(s,d){if(!s.start||d<s.start||isPaused(s,d))return[];return KEYS.filter(k=>habitOn(s,k,d))}

/** k vaktinin [t-n, t-1] günlerindeki durumu (bugün henüz bitmediği için sayılmaz). */
export function adherence(s,k,t,n){let eligible=0,done=0,ontime=0,late=0,missRun=0,run=true;
  for(let i=1;i<=n;i++){const d=addDays(t,-i);if(!trackedOn(s,d).includes(k))continue;eligible++;const m=mark(s,d,k);
    if(m){done++;m==="v"?ontime++:late++;run=false}else if(run)missRun++}
  return{eligible,done,ontime,late,missRun,rate:eligible?done/eligible:null,lateRate:done?late/done:0}}

/** Tüm takip edilen vakitler için [t-n-off, t-1-off] oranı. */
export function overallRate(s,t,n,off=0){let e=0,d=0;for(let i=1+off;i<=n+off;i++){const day=addDays(t,-i);for(const k of trackedOn(s,day)){e++;if(mark(s,day,k))d++}}return e?d/e:null}

/** Son işaretten bu yana geçen gün (takip edilen vakitlerde). Hiç yoksa başlangıçtan beri. */
export function daysSinceLastMark(s,t){for(let i=0;i<=400;i++){const d=addDays(t,-i);if(s.start&&d<s.start)return s.start?diff(s.start,t):i;
  if(Object.keys((s.log||{})[d]||{}).length)return i}return 400}

/** Son n günde en sık seçilen kaçırma sebebi. */
export function topReason(s,t,n=14){const c={};for(let i=0;i<=n;i++){const o=(s.miss||{})[addDays(t,-i)];if(o)for(const r of Object.values(o))c[r]=(c[r]||0)+1}
  const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];return top?{reason:top[0],count:top[1]}:null}

/* ---------- değerlendirme ---------- */
export function evaluate(s,t){
  const tracked=(s.habits||[]).map(h=>h.k);
  const per={};for(const k of tracked)per[k]={...adherence(s,k,t,7),r14:adherence(s,k,t,14)};
  const steady=tracked.filter(k=>per[k].r14.eligible>=10&&per[k].r14.rate>=0.8);
  const struggling=tracked.filter(k=>per[k].eligible>=4&&per[k].rate<0.45);
  return{tracked,per,steady,struggling,week:overallRate(s,t,7),prevWeek:overallRate(s,t,7,7),
    lapse:s.mode==="habit"&&tracked.length?daysSinceLastMark(s,t):0,reason:topReason(s,t)}}

/* ---------- öneriler (kullanıcı onaylar) ---------- */
const weekId=t=>{const d=diff("2024-01-01",t);return Math.floor(d/7)};
/** Bekleyen öneriler; en önemlisi başta. Aynı hafta reddedilen öneri tekrar gösterilmez (idempotent kimlik). */
export function proposals(s,t,ev=evaluate(s,t)){
  if(s.mode!=="habit"||!s.start||isPaused(s,t))return[];
  const out=[],eng=s.engine||{},wk=weekId(t),seen=id=>(eng.dismissed||{})[id]||(eng.applied||{})[id];
  const push=p=>{p.id=`${p.kind}:${p.k||"-"}:${wk}`;if(!seen(p.id))out.push(p)};
  const tracked=ev.tracked,newest=tracked[tracked.length-1],next=ADD_ORDER.find(k=>!tracked.includes(k));
  // 1) Zorlanılan vakit: önce plan (eğer-o-zaman), plan varsa ve yine kaçıyorsa odak daraltma
  for(const k of ev.struggling){const p=ev.per[k];
    if(!s.plans?.[k])push({kind:"plan",k,title:`${NAMES[k]} için bir plan kuralım`,why:`Son 7 günde ${p.done}/${p.eligible} gün kıldın. Vakti günün sabit bir anına bağlamak (ör. “eve girince”) unutmayı azaltır.`,cta:"Plan seç"});
    else if(tracked.length>1&&k===newest&&diff((s.habits.find(h=>h.k===k)||{}).from||t,t)>=7)push({kind:"focus",k,title:`Odağı daraltalım mı?`,why:`${NAMES[k]} son 7 günde ${p.done}/${p.eligible}. Takibi şimdilik önceki vakitlerine indirip onları sağlamlaştırmak, sonra ${ACC[k]} yeniden eklemek daha sürdürülebilir olabilir. (Namazın farz oluşu değişmez; bu yalnızca uygulamadaki takip odağı.)`,cta:`${ACC[k]} takipten çıkar`,apply:{remove:k}});
    else push({kind:"replan",k,title:`${NAMES[k]} planını değiştirelim mi?`,why:`Planın “${s.plans[k]}” ama ${NAMES[k]} son 7 günde ${p.done}/${p.eligible}. Günün başka bir anı daha uygun olabilir.`,cta:"Planı değiştir"});}
  // 2) Geç kılma eğilimi: hatırlatmayı öne çek
  for(const k of tracked){const p=ev.per[k];if(p.done>=3&&p.lateRate>=0.5){const cur=+(s.notif?.before??30);
    if(!s.push?.on)push({kind:"notify",k,title:"Bildirimleri açalım mı?",why:`${ACC[k]} çoğunlukla vakti çıktıktan sonra kılıyorsun (${p.late}/${p.done}). Vakit girince ve çıkmadan önce haber vermem yardımcı olabilir.`,cta:"Bildirimleri aç"});
    else if(cur<60)push({kind:"remind",k,title:"Hatırlatmayı öne alalım mı?",why:`${ACC[k]} çoğunlukla geç kılıyorsun (${p.late}/${p.done}). “Vakit çıkmadan” hatırlatmasını ${cur||"kapalı"}${cur?" dk":""} yerine 60 dk önceye alabilirim.`,cta:"60 dk önceye al",apply:{before:60}});
    break}}
  // 3) Tekrarlayan engel
  if(ev.reason&&ev.reason.count>=3)push({kind:"barrier",k:ev.reason.reason,title:"Tekrarlayan bir engel var",why:`Son iki haftada ${ev.reason.count} kez aynı sebebi seçtin. Buna özel bir strateji deneyelim.`,cta:"Stratejiyi gör"});
  if(ev.reason&&ev.reason.reason==="bilgi")push({kind:"lesson",k:"bilgi",title:"Kısa bir ders iyi gelebilir",why:"“Nasıl kılacağımdan emin değildim” dedin. 5 dakikalık bir ders bu kaygıyı azaltır.",cta:"Derse git"});
  // 4) Düzenli giden son vakit → bir sonrakini öner (haftalık değerlendirmeyi beklemeden)
  if(newest&&ev.steady.includes(newest)&&next&&!ev.struggling.length)push({kind:"add",k:next,title:`${NAMES[newest]} oturuyor gibi`,why:`Son 14 günün ${ev.per[newest].r14.done}’inde kıldın. Hazır hissediyorsan sıradaki vakit ${NAMES[next]}. Hazır değilsen acele yok.`,cta:`${ACC[next]} ekle`,apply:{add:next}});
  return out;
}

/** Öneriyi uygular ve gerekçesiyle plan geçmişine yazar (aynı kimlik iki kez uygulanmaz). */
export function applyProposal(s,t,p){const eng=s.engine||(s.engine={});eng.applied=eng.applied||{};if(eng.applied[p.id])return false;
  const a=p.apply||{};
  if(a.add&&!s.habits.some(h=>h.k===a.add))s.habits.push({k:a.add,from:t});
  if(a.remove&&s.habits.length>1)s.habits=s.habits.filter(h=>h.k!==a.remove);
  if(a.before!=null)s.notif={...(s.notif||{}),before:a.before};
  if(a.plan&&p.k)s.plans={...(s.plans||{}),[p.k]:a.plan};
  eng.applied[p.id]=t;(eng.history=eng.history||[]).push({d:t,kind:p.kind,k:p.k||null,title:p.title,why:p.why});
  if(eng.history.length>100)eng.history=eng.history.slice(-100);return true}
export function dismissProposal(s,t,p){const eng=s.engine||(s.engine={});(eng.dismissed=eng.dismissed||{})[p.id]=t;
  // eski kimlikleri temizle (8 haftadan eski)
  const wk=weekId(t);for(const id of Object.keys(eng.dismissed))if(+id.split(":")[2]<wk-8)delete eng.dismissed[id]}

/* ---------- toparlanma ---------- */
/** Bir süredir işaret yoksa: suçlamadan, kaldığı yerden küçük bir adımla dönüş. */
export function recovery(s,t,ev=evaluate(s,t),{fresh=null}={}){if(s.mode!=="habit"||isPaused(s,t)||ev.lapse<2)return null;
  const first=ADD_ORDER.find(k=>ev.tracked.includes(k))||ev.tracked[0];
  return{days:ev.lapse,k:first,title:ev.lapse>=7?"Tekrar hoş geldin":"Kaldığın yerden devam",
    text:`${fresh?fresh+" ":""}${ev.lapse} gündür işaret yok; olur böyle. Bugün yalnızca ${NAMES[first]} ile başla. Bir aksama, kurduğun alışkanlığı silmez.`}}
/** Taze başlangıç anı (Dai, Milkman ve Riis 2014): Cuma ya da hicrî ay başı. "Pazartesi başlarım" tuzağına karşı mesaj hep bugünü işaret eder. */
export function freshStart(t,hijriDay=null){const dow=new Date(t+"T12:00:00Z").getUTCDay();
  if(hijriDay===1)return"Bugün hicrî ayın ilk günü; yeni bir başlangıç için güzel bir an.";if(dow===5)return"Bugün Cuma; yeni bir başlangıç için güzel bir gün.";return null}

/* ---------- sıradaki adım ---------- */
/**
 * Bugün için tek ve net adım. st: {k:"wait"|"cur"|"past"} (vakit durumu), nowMin: dakika.
 * Dönüş: {kind, k?, title, text}
 */
export function nextStep(s,t,st,{lessonDue=false,nextLessonTitle=""}={}){
  if(isPaused(s,t))return{kind:"rest",title:"Bugün dinlenme günü",text:"Özel gün modundasın; kaza sayılmaz. Bittiğinde kaldığın yerden devam."};
  if(s.mode==="learn"){if(lessonDue)return{kind:"lesson",title:`Bugünün dersi: ${nextLessonTitle}`,text:"5 dakika. Bitirince yarının dersi açılır."};
    return{kind:"rest",title:"Bugünün dersi tamam",text:"Vakitlerin adına dokunup nasıl kılındığını izleyerek tekrar edebilirsin."}}
  const tr=trackedOn(s,t),open=tr.filter(k=>st[k]==="cur"&&!mark(s,t,k));
  if(open.length){const k=open[0];return{kind:"pray",k,title:`Şimdi ${NAMES[k]} vakti`,text:s.plans?.[k]?`Planın: ${s.plans[k].charAt(0).toLowerCase()+s.plans[k].slice(1)}. Kıldıysan işaretle.`:"Vakit girdi. Kıldıysan işaretle."}}
  const missed=tr.filter(k=>st[k]==="past"&&!mark(s,t,k));
  const upcoming=tr.filter(k=>st[k]==="wait");
  const noPlan=tr.find(k=>!s.plans?.[k]);
  if(noPlan&&(upcoming.includes(noPlan)||!upcoming.length))return{kind:"plan",k:noPlan,title:`${NAMES[noPlan]} için planını seç`,text:"Vakti günün bir anına bağla; ne zaman kılacağını önceden bilmek işi kolaylaştırır."};
  if(upcoming.length){const k=upcoming[0];return{kind:"upcoming",k,title:`Sıradaki: ${NAMES[k]}`,text:s.plans?.[k]?`Planın: ${s.plans[k].charAt(0).toLowerCase()+s.plans[k].slice(1)}.`:"Vakit girince haber vereceğim."}}
  if(missed.length)return{kind:"kaza",k:missed[0],title:`${NAMES[missed[0]]} kaçtı, sorun değil`,text:"Kaza olarak kılabilirsin. Yarın yeni bir gün."};
  return{kind:"done",title:"Bugünkü vakitlerin tamam",text:"Allah kabul etsin. Yarın aynı saatlerde, aynı planla."}}

/* ---------- günlük kayıt ---------- */
/**
 * Gün değişince bir kez: geçmiş günlerin özetini kalıcı yazar (alışkanlık listesi sonradan değişse de geçmiş korunur).
 * İdempotent: aynı gün için tekrar çağrılırsa bir şey değişmez. Kapalı kalan günler de (uygulama açılmasa bile) doldurulur.
 */
export function dailyRun(s,t){const eng=s.engine||(s.engine={});if(eng.lastRun===t||!s.start)return false;
  eng.days=eng.days||{};const from=eng.lastRun&&eng.lastRun>s.start?eng.lastRun:s.start;
  for(let d=from;d<t;d=addDays(d,1)){if(eng.days[d])continue;const tr=trackedOn(s,d);if(!tr.length)continue;
    eng.days[d]={n:tr.length,done:tr.filter(k=>mark(s,d,k)).length,ontime:tr.filter(k=>mark(s,d,k)==="v").length}}
  eng.lastRun=t;return true}

/** Haftalık oranlar (en eskiden yeniye): [{from, rate|null, done, eligible}] — grafik için. */
export function weeklySeries(s,t,weeks=8){const out=[];for(let w=weeks-1;w>=0;w--){let e=0,dn=0;
  for(let i=1+w*7;i<=7+w*7;i++){const d=addDays(t,-i);for(const k of trackedOn(s,d)){e++;if(mark(s,d,k))dn++}}
  out.push({from:addDays(t,-(7+w*7)),rate:e?dn/e:null,done:dn,eligible:e})}return out}

/* ---------- haftalık odak: uzun vadeli kişisel rehber ---------- */
// Her hafta (Pazartesi başlangıçlı) tek bir odak seçilir; hedef kişinin önceki haftasına göre küçük bir adım ileridir
// (ör. geçen hafta 3/7 → bu hafta 5/7; asla bir anda 7/7 değil). Odak rehberliktir: kendiliğinden güncellenir,
// gerekçesi kayda geçer; vakit ekleme/çıkarma gibi takip değişiklikleri yine kullanıcı onayıyla olur.
const ROUTINE_TACTIC={is:{ogle:"öğle arasının ilk 10 dakikası",ikindi:"çıkıştan önceki mola"},okul:{ogle:"ilk teneffüs",ikindi:"son dersten sonra"},
  ev:{},vardiya:{ogle:"vardiyadaki ilk mola",ikindi:"vardiyadaki ilk mola"}};
const BARRIER_TACTIC={unut:"bildirim + günün sabit bir anı",erte:"vakit girer girmez, ilk 10 dakika",is:"kısa ve net bir mola planı",sabah:"alarmı vakte göre kur, kalkınca önce sabah",
  abdest:"abdesti önceden almak",motiv:"nedenini hatırlamak ve küçük hedef",bilgi:"önce kısa bir ders"};
/** Pazartesi tarihi (hafta kimliği). */
export function weekStart(t){const dow=(new Date(t+"T12:00:00Z").getUTCDay()+6)%7;return addDays(t,-dow)}
function weekCount(s,ws,t,k){let e=0,d=0,v=0;for(let x=ws;x<t;x=addDays(x,1)){if(!trackedOn(s,x).includes(k))continue;e++;const m=mark(s,x,k);if(m){d++;if(m==="v")v++}}
  const today=trackedOn(s,t).includes(k)&&mark(s,t,k);return{done:d+(today?1:0),ontime:v+(today==="v"?1:0),elapsed:e}}

/** Bu haftanın odağını hesaplar (saf). */
export function chooseFocus(s,t,ev=evaluate(s,t)){
  const daysLeft=7-((new Date(t+"T12:00:00Z").getUTCDay()+6)%7);
  if(s.mode==="learn"){const done=Object.values(s.lessons||{}).filter(Boolean).length;
    return{kind:"learn",title:"Temel dersleri tamamla",goal:`Bu hafta ${Math.min(7,daysLeft)} ders`,target:Math.min(7,daysLeft),metric:"lessons",
      why:"Önce namazı rahatça öğrenmek, sonra tek vakitle başlamak en sürdürülebilir yol. Günde 5 dakika yeter.",base:done}}
  const tr=ev.tracked;if(!tr.length)return null;
  const tac=k=>ROUTINE_TACTIC[s.routine]?.[k]||(s.plans?.[k]?s.plans[k].charAt(0).toLowerCase()+s.plans[k].slice(1):null)||BARRIER_TACTIC[(s.barriers||[])[0]]||"günün sabit bir anı";
  const step=r=>Math.max(3,Math.min(7,Math.round((r??0.4)*7)+2));
  // 0) Çok düzensiz geçen hafta (programın yarısından azı): yeni bir şey ekleme, aynı planı bir hafta daha (Lally 2010)
  if(ev.week!=null&&ev.week<0.5&&tr.length>1){const target=step(ev.week);return{kind:"repeat",title:"Aynı plana bir hafta daha",goal:`7 günün ${target}’inde tüm vakitlerin`,target,metric:"all",
    why:`Geçen hafta vakitlerinin yarısından azı işaretlendi (%${Math.round(ev.week*100)}). Çok düzensiz tekrar alışkanlığı zorlaştırıyor; yeni vakit eklemeden aynı planı bu hafta biraz daha düzenli yapmayı deneyelim.`}}
  // 1) Zorlanılan vakit: kademeli hedef
  const hard=ev.struggling.slice().sort((a,b)=>(ev.per[a].rate??0)-(ev.per[b].rate??0))[0];
  if(hard){const p=ev.per[hard],target=step(p.rate);return{kind:"steady",k:hard,title:`${ACC[hard]} oturtmak`,goal:`7 günün ${target}’inde ${NAMES[hard]}`,target,metric:"done",
    why:`Geçen 7 günde ${p.done}/${p.eligible}. Bir anda her gün değil; bu hafta ${target} gün hedefi, sonra yukarı. Taktik: ${tac(hard)}.`}}
  // 2) Geç kılma eğilimi: vaktinde
  const late=tr.find(k=>ev.per[k].done>=3&&ev.per[k].lateRate>=0.5);
  if(late){const p=ev.per[late],target=Math.max(3,Math.min(7,p.ontime+2));return{kind:"ontime",k:late,title:`${ACC[late]} vaktinde kılmak`,goal:`7 günün ${target}’inde vaktinde`,target,metric:"ontime",
    why:`${ACC[late]} kılıyorsun ama çoğunlukla vakit çıktıktan sonra (${p.late}/${p.done}). Vaktinde kılmak rutini güçlendirir. Taktik: ${tac(late)}.`}}
  // 3) Yeni eklenen vakit (son 10 gün): alışma haftası
  const newest=(s.habits||[]).slice().sort((a,b)=>a.from<b.from?1:-1)[0];
  if(newest&&diff(newest.from,t)<10&&tr.length>1)return{kind:"new",k:newest.k,title:`Yeni vaktine alış: ${NAMES[newest.k]}`,goal:`7 günün 5’inde ${NAMES[newest.k]}`,target:5,metric:"done",
    why:`${NAMES[newest.k]} yeni eklendi. Önceki vakitlerini korurken bunu aynı ana bağla: ${tac(newest.k)}.`};
  // 4) Hepsi düzenli: sıradakine hazırlık ya da kalıcılık
  const next=ADD_ORDER.find(k=>!tr.includes(k));
  if(next)return{kind:"prepare",k:next,title:`${DAT[next]} hazırlık`,goal:`Vakitlerini korumak · 7 günün 6’sı`,target:6,metric:"all",
    why:`Takip ettiğin vakitler oturuyor. Bu hafta onları korurken ${NAMES[next]} için planını düşün (${tac(next)}); hazır olunca birlikte ekleriz.`};
  return{kind:"keep",title:"Beş vakti korumak",goal:"7 günün 6’sında beş vakit",target:6,metric:"all",why:"Beş vakti kılıyorsun. Amaç artık sürdürmek: aynı anlar, vaktinde ve huzurla. Aksarsa ertesi gün kaldığın yerden."}}

/** Odağın bu haftaki ilerlemesi. */
export function focusProgress(s,t,f){if(!f)return null;const ws=weekStart(t);
  if(f.metric==="lessons"){const n=Object.values(s.lessonDay||{}).length?Object.keys(s.lessonDay).filter(d=>d>=ws&&d<=t).length:0;return{value:n,target:f.target}}
  if(f.metric==="all"){let n=0;for(let x=ws;x<=t;x=addDays(x,1)){const tr=trackedOn(s,x);if(tr.length&&tr.every(k=>mark(s,x,k)))n++}return{value:n,target:f.target}}
  const c=weekCount(s,ws,t,f.k);return{value:f.metric==="ontime"?c.ontime:c.done,target:f.target}}

/** Haftanın odağı: hafta değişince ya da durum değişince (ör. vakit eklendi) yenilenir ve gerekçesiyle geçmişe yazılır. */
export function ensureFocus(s,t){const eng=s.engine||(s.engine={}),ws=weekStart(t),cur=eng.focus;
  if(cur&&cur.week===ws&&(!cur.k||(s.mode==="learn"||(s.habits||[]).some(h=>h.k===cur.k)||cur.kind==="prepare")))return cur;
  const f=chooseFocus(s,t);if(!f)return null;eng.focus={...f,week:ws,set:t};
  (eng.history=eng.history||[]).push({d:t,kind:"focus",k:f.k||null,title:`Haftanın odağı: ${f.title}`,why:f.why});if(eng.history.length>100)eng.history=eng.history.slice(-100);
  return eng.focus}

/* ---------- günün bağlamı: vakte göre kişisel özet ---------- */
/**
 * Dönem (sabah…yatsı) ve kişinin gerçek işaretlerinden bugüne dair kısa bağlam.
 * Sabah: günün başlangıç adımı · öğle/ikindi: şimdiki vakit ve plan · akşam: ilerleme ve kalanlar · yatsı: günün özeti.
 * Hiçbir vakit kendiliğinden kılınmış sayılmaz; "kalan" yalnız işaretlenmemiş vakitlerdir.
 */
export function dayContext(s,t,period,{focus=null,firstTomorrow=null}={}){
  if(isPaused(s,t))return{kind:"rest",title:"Bugün dinlenme günü",text:"Özel gün modundasın. Kaza sayılmaz; bittiğinde kaldığın yerden."};
  if(s.mode==="learn"){const done=!!(s.lessonDay||{})[t];
    return period==="yatsi"?{kind:"summary",title:"Günün özeti",text:done?"Bugünün dersini bitirdin. Yarın yeni bir ders seni bekliyor.":"Bugünün dersi hâlâ açık; 5 dakika yeter, yatmadan bakabilirsin."}
      :{kind:"start",title:period==="sabah"||period==="kusluk"?"Günaydın":"Bugün",text:done?"Bugünün dersi tamam. Vakitlerin adına dokunup tekrar izleyebilirsin.":"Bugünün kısa dersi hazır; günün en sakin anında 5 dakika ayır."}}
  const tr=trackedOn(s,t),L=(s.log||{})[t]||{},done=tr.filter(k=>L[k]),left=tr.filter(k=>!L[k]),ontime=tr.filter(k=>L[k]==="v").length;
  const nm=ks=>ks.map(k=>NAMES[k]).join(", "),pl=k=>s.plans?.[k]?` (planın: ${s.plans[k].charAt(0).toLowerCase()+s.plans[k].slice(1)})`:"";
  if(!tr.length)return null;
  if(period==="sabah"||period==="kusluk"){const first=left[0];
    return{kind:"start",title:"Günaydın",text:first?`Bugün ${tr.length} vaktin var. ${first==="sabah"&&period==="sabah"?"İlk adım şimdi: kalk, abdest al.":`İlk adımın ${NAMES[first]}${pl(first)}.`}`:"Bugünkü vakitlerin şimdiden tamam. Allah kabul etsin."}}
  if(period==="ogle"||period==="ikindi"){const cur=tr.includes(period)&&!L[period]?period:null;
    return{kind:"now",title:`Bugün ${done.length}/${tr.length}`,text:cur?`Şimdi ${NAMES[cur]} vakti${pl(cur)}. Kalkıp abdest almak ilk adım.`:left.length?`Sıradaki: ${NAMES[left[0]]}${pl(left[0])}.`:"Bugünkü vakitlerin tamam."}}
  if(period==="aksam")return{kind:"progress",title:`Bugün ${done.length}/${tr.length} vakit`,text:left.length?`Kalan: ${nm(left)}.${left.includes("aksam")?" Akşam vakti kısa; şimdi iyi bir an.":""}`:"Bugünkü vakitlerin tamam. Allah kabul etsin."};
  const fx=focus?` Haftalık hedef: ${focus.value}/${focus.target}.`:"";
  return{kind:"summary",title:"Günün özeti",text:`${done.length}/${tr.length} vakit${done.length?` (${ontime} vaktinde)`:""}.${fx}${left.length&&left.includes("yatsi")?" Yatsı vakti hâlâ açık.":""}${firstTomorrow?` Yarın ilk adım: ${NAMES[firstTomorrow]}.`:""}`};
}
