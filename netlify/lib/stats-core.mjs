// Ölçüm çekirdeği (testli). İki katman:
//  1) Günlük sayaç: "gün/olay → sayı" (uygulama içi kullanım da dahil).
//  2) Anonim yolculuk: cihazda üretilen rastgele kimlik (sid) başına hangi adımlara gelindiği, kaynak (utm), cihaz türü.
//     Ad, e-posta, telefon, IP, konum, namaz verisi SAKLANMAZ; sid hiçbir kişisel bilgiyle eşleştirilmez. 90 gün sonra silinir.
// Yönetim paneli (/yonetim) GET ?a=dash ile toplu özeti alır.
import {EVENTS} from "../../src/lib/track.js";

const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
export const day=(t=Date.now())=>new Date(t+3*3600e3).toISOString().slice(0,10); // Türkiye günü
const clean=(v,n=40)=>String(v||"").toLowerCase().replace(/[^a-z0-9_.\-]/g,"").slice(0,n);
const KEEP_DAYS=90;

/** Satış hunisi: sıra önemli. */
export const FUNNEL=[["visit","Siteye girdi"],["welcome_start","İlk soruyu cevapladı"],["onboard_start","Adını yazdı"],["analysis_done","Planını gördü"],
  ["checkout_open","Ödeme ekranını açtı"],["pay_start","Kart ekranına geçti"],["purchase","Satın aldı"],["installed","Ana ekrana ekledi"]];
/** Kurulum soruları (sırasıyla) — hangi soruda bırakıldığını görmek için. */
export const QUESTIONS=[["ob_bilgi","Namaz bilgisi (ilk ekran)"],["ob_ad","Ad ve onay"],["ob_cins","Cinsiyet"],["ob_konum","Şehir"],["ob_vakit","Kıldığı vakitler"],["ob_duzen","Gün düzeni"],
  ["ob_uyanis","Kalkış saati"],["ob_engel","Zorluklar"],["ob_hatir","Hatırlatma"],["ob_neden","Neden"],["ob_bag","Vakti bağlama"]];
const has=(s,e)=>e==="installed"?!!(s.ev.install_done||s.ev.move_in):e==="welcome_start"?!!(s.ev.welcome_start||s.ev.buy_click):!!s.ev[e];
/** Bir yolculuğun ulaştığı son adım ve durumu (insan diliyle). */
export function journeyStatus(s){
  if(has(s,"purchase"))return{k:"purchase",t:has(s,"installed")?"Satın aldı · ana ekranda":"Satın aldı"};
  if(s.ev.pay_start)return{k:"pay_start",t:"Kart ekranında bıraktı"};
  if(s.ev.checkout_open)return{k:"checkout_open",t:"Ödeme formunda bıraktı"};
  if(s.ev.analysis_done)return{k:"analysis_done",t:"Planı gördü, ödemeye geçmedi"};
  const q=[...QUESTIONS].reverse().find(([e])=>s.ev[e]);
  if(q)return{k:"onboard",t:`Soruda bıraktı: ${q[1]}`};
  if(has(s,"welcome_start"))return{k:"welcome_start",t:"Analize başladı, ad yazmadı"};
  return{k:"visit",t:"Girdi, başlamadı"}}

/** Canlı görünümde ekran grupları. */
const STAGES=["Karşılama","Sorularda","Plan hazırlanıyor","Plan ekranında","Ödeme formunda","Kart ekranında","Son adım","Uygulamada","Tanıtım sayfası"];
const stage=at=>at.startsWith("Soru")?"Sorularda":at.startsWith("Uygulamada")?"Uygulamada":at==="Ana ekrana taşıma"?"Son adım":STAGES.includes(at)?at:"Tanıtım sayfası";
const clean2=v=>String(v||"").replace(/[^\p{L}\p{N} :·\-]/gu,"").slice(0,40);
/** Akışta gösterilen olay adları. */
const LABEL={welcome_start:"Analize başladı",buy_click:"Analize başladı",onboard_start:"Adını yazdı",analysis_done:"Planını gördü",checkout_open:"Ödeme ekranını açtı",pay_start:"Kart ekranına geçti",
  pay_fail:"Ödeme başarısız oldu",purchase:"🎉 Satın aldı",install_done:"Ana ekrana ekledi",move_in:"Ana ekrana taşıdı",plan_start:"Planı başladı",lesson_done:"Ders bitirdi",first_mark:"İlk namazını işaretledi",push_on:"Bildirimleri açtı",
  ob_ad:"Soru: Ad",ob_cins:"Soru: Cinsiyet",ob_konum:"Soru: Şehir",ob_bilgi:"Soru: Namaz bilgisi",ob_vakit:"Soru: Vakitler",ob_duzen:"Soru: Gün düzeni",ob_uyanis:"Soru: Kalkış",ob_engel:"Soru: Zorluklar",ob_hatir:"Soru: Hatırlatma",ob_neden:"Soru: Neden",ob_bag:"Soru: Vakti bağlama"};

export function makeStatsApi({store,key,now=()=>Date.now(),price=299}){
  // Toplu okuma (D1'de tek sorgu); yoksa (testteki bellek deposu) tek tek
  const entries=async prefix=>store.entries?store.entries({prefix}):Promise.all((await store.list({prefix})).blobs.filter(b=>b.key.startsWith(prefix)).map(async b=>({key:b.key,value:await store.get(b.key)})));
  /** Canlı kayıt (l/<sid>): son görülme, ekran, son olay. 30 dk görünmeyen silinir. */
  async function live(sid,t,x){const lk=`l/${sid}`;let l=null;try{l=JSON.parse(await store.get(lk)||"null")}catch(e){l=null}
    l={...(l||{f:t}),...Object.fromEntries(Object.entries(x).filter(([,v])=>v!==undefined&&v!=="")),t};
    if(x.ev){(l.feed||=[]).push(x.ev);l.feed=l.feed.slice(-6)}await store.set(lk,JSON.stringify(l))}
  return async req=>{
    const u=new URL(req.url);
    if(req.method==="POST"){
      let b;try{b=JSON.parse(await req.text())}catch(e){return json({error:"json"},400)}
      const t=now(),sid=String(b?.sid||""),okSid=/^[a-z0-9]{10,24}$/.test(sid);
      // Canlı görünüm nabzı: yalnız "şu an hangi ekranda" (sayaç ve yolculuğa yazılmaz)
      if(b?.e==="ping"){if(!okSid)return json({error:"sid"},400);await live(sid,t,{at:clean2(b.at),src:clean(b.src)||"direkt",cmp:clean(b.cmp,60),ad:clean(b.ad,60),dev:clean(b.dev,20)});return json({ok:true})}
      if(!EVENTS.includes(b?.e))return json({error:"event"},400);
      const k=`${day(t)}/${b.e}`,n=+(await store.get(k)||0);await store.set(k,String(n+1));
      // anonim yolculuk. Her olay AYRI bir satıra yazılır (e/<sid>/<olay>): aynı anda gelen iki olay birbirini ezmez.
      // s/<sid> yalnız ilk gelişte ya da kaynak reklama dönünce yazılır.
      if(okSid){
        const sk=`s/${sid}`,old=await store.get(sk);let s=null;try{s=old?JSON.parse(old):null}catch(e){s=null}
        const src=clean(b.src);let dirty=false;
        if(!s){s={f:t,src:src||"direkt",cmp:clean(b.cmp,60),ad:clean(b.ad,60),dev:clean(b.dev,20)};dirty=true}
        // önce kendiliğinden gelip sonra reklamla dönen: kaynak reklama güncellenir
        else if(src&&src!=="direkt"&&s.src==="direkt"){s.src=src;s.cmp=clean(b.cmp,60);s.ad=clean(b.ad,60);dirty=true}
        if(dirty)await store.set(sk,JSON.stringify(s));
        const ek=`e/${sid}/${b.e}`;if(!await store.get(ek))await store.set(ek,String(t));
        await live(sid,t,{src:s.src,cmp:s.cmp,ad:s.ad,dev:s.dev,f:s.f,ev:{e:b.e,t},buyer:b.e==="purchase"||undefined})}
      return json({ok:true});
    }
    if(req.method==="GET"){
      if(!key)return json({error:"not_configured"},503);
      if(u.searchParams.get("key")!==key)return json({error:"auth"},401);
      if(u.searchParams.get("a")==="dash")return json(await dash(+u.searchParams.get("days")||7));
      if(u.searchParams.get("a")==="live")return json(await liveView());
      const days=Array.from({length:30},(_,i)=>day(now()-i*864e5));const rows={};
      for(const {key:k,value} of await entries("20")){const [d,e]=k.split("/");if(days.includes(d))(rows[d]||={})[e]=+(value||0)}
      return json({events:EVENTS,days:days.map(d=>({day:d,...rows[d]}))});
    }
    return json({error:"method"},405);
  };

  /** Canlı görünüm: son 2 dk aktif ziyaretçiler, ekranlara göre dağılım, son 30 dk olay akışı. */
  async function liveView(){const t=now(),act=[],feed=[],stale=[];
    for(const {key:k,value} of await entries("l/")){let l;try{l=JSON.parse(value)}catch(e){continue}
      if(l.t<t-30*60e3){stale.push(k);continue}
      if(l.t>=t-120e3)act.push({at:l.at||"Sitede",src:l.src,cmp:l.cmp,ad:l.ad,dev:l.dev,since:l.f,seen:l.t,buyer:!!l.buyer});
      for(const ev of l.feed||[])if(ev.t>=t-30*60e3&&ev.e!=="visit")feed.push({e:ev.e,t:ev.t,src:l.src,cmp:l.cmp,ad:l.ad,dev:l.dev})}
    for(const k of stale.slice(0,60))await store.delete?.(k);
    const by={};for(const a of act){const g=stage(a.at);by[g]=(by[g]||0)+1}
    feed.sort((a,b)=>b.t-a.t);
    const c=e=>feed.filter(f=>f.e===e).length;
    return{now:t,active:act.length,stages:STAGES.map(g=>({g,n:by[g]||0})),visitors:act.sort((a,b)=>b.seen-a.seen).slice(0,80),
      feed:feed.slice(0,40).map(f=>({...f,t2:LABEL[f.e]||f.e})),last30:{analysis:c("analysis_done"),checkout:c("checkout_open"),pay:c("pay_start"),purchase:c("purchase"),revenue:c("purchase")*price}}}

  /** Panel özeti: seçilen günlerde İLK kez gelen ziyaretçilerin yolculukları (kohort). */
  /** Yolculukları birleştir: s/<sid> (kaynak, cihaz) + e/<sid>/<olay> (zaman). Eski biçimdeki s.ev de okunur. */
  async function journeys(){const m={};
    for(const {key:k,value} of await entries("s/")){let s;try{s=JSON.parse(value)}catch(e){continue}m[k.slice(2)]={...s,ev:{...(s.ev||{})}}}
    for(const {key:k,value} of await entries("e/")){const i=k.indexOf("/",2),sid=k.slice(2,i),e=k.slice(i+1),ts=+value;const s=m[sid];if(!s)continue;if(!s.ev[e]||ts<s.ev[e])s.ev[e]=ts}
    for(const s of Object.values(m))s.l=Math.max(s.l||0,s.f||0,...Object.values(s.ev));return m}
  async function dash(nd){nd=Math.max(1,Math.min(90,nd));const t=now(),start0=Date.parse(day(t)+"T00:00:00+03:00"),from=start0-(nd-1)*864e5,pfrom=from-nd*864e5,all=[],prevAll=[],old=[];
    for(const [sid,s] of Object.entries(await journeys())){if(s.l<t-KEEP_DAYS*864e5){old.push(sid);continue}if(s.f>=from)all.push(s);else if(s.f>=pfrom)prevAll.push(s)}
    // eski kayıtlar parça parça silinir
    for(const sid of old.slice(0,20)){await store.delete?.(`s/${sid}`);for(const {key} of await entries(`e/${sid}/`))await store.delete?.(key)}
    const isNew=s=>s.ev.visit||s.ev.welcome_start||s.ev.landing;
    // önceki dönem (karşılaştırma için, aynı uzunlukta)
    const P=prevAll.filter(isNew),pc=e=>P.filter(s=>has(s,e)).length;
    const prev={visit:P.length,welcome:pc("welcome_start"),analysis:pc("analysis_done"),checkout:pc("checkout_open"),purchase:pc("purchase"),revenue:pc("purchase")*price};
    const S=all.filter(s=>s.ev.visit||s.ev.welcome_start||s.ev.landing);   // yalnız yeni müşteri yolculuğu
    const funnel=FUNNEL.map(([e,t])=>({e,t,n:S.filter(s=>has(s,e)).length}));
    const started=S.filter(s=>has(s,"welcome_start")||s.ev.ob_ad);
    const questions=QUESTIONS.map(([e,t])=>({e,t,n:started.filter(s=>s.ev[e]).length})).filter(q=>q.n>0||q.e!=="ob_vakit"&&q.e!=="ob_bag");
    const group=f=>{const m={};for(const s of S){const g=f(s)||"—",r=m[g]||={g,visit:0,analysis:0,checkout:0,purchase:0};r.visit++;if(s.ev.analysis_done)r.analysis++;if(s.ev.checkout_open)r.checkout++;if(s.ev.purchase)r.purchase++}
      return Object.values(m).sort((a,b)=>b.visit-a.visit).slice(0,12)};
    // saatlik (yalnız "Bugün"): Türkiye saatiyle 0–23
    const hr=x=>new Date(x+3*3600e3).getUTCHours(),hours=nd===1?Array.from({length:24},(_,h)=>({h,visit:S.filter(s=>hr(s.f)===h).length,purchase:S.filter(s=>s.ev.purchase&&hr(s.ev.purchase)===h).length})):null;
    const series=Array.from({length:nd},(_,i)=>day(start0-(nd-1-i)*864e5)).map(d=>({d,visit:S.filter(s=>day(s.f)===d).length,purchase:S.filter(s=>s.ev.purchase&&day(s.ev.purchase)===d).length}));
    const recent=[...S].sort((a,b)=>b.l-a.l).slice(0,60).map(s=>({f:s.f,l:s.l,src:s.src,cmp:s.cmp,ad:s.ad,dev:s.dev,steps:Object.keys(s.ev).length,...journeyStatus(s)}));
    const buyers=S.filter(s=>s.ev.purchase).length;
    return{days:nd,price,total:S.length,buyers,revenue:buyers*price,funnel,questions,bySource:group(s=>s.src),byCampaign:group(s=>s.cmp||s.ad),byDevice:group(s=>s.dev),series,hours,prev,recent,
      generatedAt:t}}
}
