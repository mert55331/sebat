// Sesler. Konuşma sentezi (TTS) yoktur.
// 1) Efektler (zikir tıkı, zil): uygulama kısa WAV dosyaları üretir ve HTML ses öğesiyle çalar. Web Audio
//    kullanılmaz: iPhone sessiz moddayken Web Audio susar, ses öğesi ise medya olarak çalar.
// 2) Hafız kayıtları (content/audio.js): tek bir ses öğesiyle, dokunuşun içinde hemen başlatılarak çalınır.
//    iPhone, dokunuşla başlamayan ilk çalmayı engeller; aynı öğe sonra dokunuşsuz da çalabilir (ayet ayet okuma).
import {S} from "../state/store.js";
import {AUDIO} from "../content/audio.js";

export const soundOn=()=>S.sound!==false;
export const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};

/* ===== efektler ===== */
/** fn(t) → [-1,1] örneklerinden mono 16 bit WAV üretir, blob adresi döndürür. */
function wav(fn,dur,rate=22050){const n=Math.floor(dur*rate),b=new ArrayBuffer(44+n*2),v=new DataView(b);
  const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,"RIFF");v.setUint32(4,36+n*2,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,fn(i/rate)))*32767,true);
  return URL.createObjectURL(new Blob([b],{type:"audio/wav"}))}
const TAU=2*Math.PI;
/** Çan: temel nota ve sönen üst armonikler. */
const bell=(f,t0,vol)=>t=>{if(t<t0)return 0;const x=t-t0,e=Math.min(1,x/.006)*Math.exp(-x/.5);
  return vol*e*(Math.sin(TAU*f*x)+.35*Math.exp(-x*1.5)*Math.sin(TAU*f*2.01*x)+.15*Math.exp(-x*3)*Math.sin(TAU*f*3.02*x))};
const mix=(...fs)=>t=>fs.reduce((s,f)=>s+f(t),0);
const SFX={
  tick:[t=>.55*Math.min(1,t/.002)*Math.exp(-t/.012)*Math.sin(TAU*1450*t),.07],
  done:[mix(bell(659.3,0,.32),bell(987.8,.14,.22)),1.9],
  vakit:[mix(bell(523.3,0,.3),bell(659.3,.35,.3),bell(784,.7,.26)),2.7],
  aligned:[bell(880,0,.28),1.4]
};
const pools={};
/** Efekti çalar; hızlı art arda dokunuşlar için her efektin 4 ses öğesi sırayla kullanılır. */
function fx(name){if(!soundOn())return;
  const p=pools[name]||(pools[name]={url:wav(...SFX[name]),els:[],i:0});
  let a=p.els[p.i];if(!a){a=p.els[p.i]=new Audio(p.url);a.preload="auto"}p.i=(p.i+1)%4;
  try{a.currentTime=0}catch(e){}a.play().catch(()=>{})}
export const sfx={
  tick:()=>fx("tick"),
  /** Zikirde 33'e ulaşınca, işaretlemede */
  done:()=>fx("done"),
  /** Vakit girdi (uygulama açıkken) */
  vakit(){if(!soundOn())return;if(AUDIO.vakit){play(AUDIO.vakit);return}fx("vakit")},
  /** Kıbleye dönüldü */
  aligned:()=>fx("aligned")
};

/* ===== hafız kayıtları ===== */
// Dinlenen kayıt arka planda telefona (Cache Storage) indirilir; sonraki çalmalarda oradan (blob adresiyle)
// çalınır, internetsiz de çalışır. Çalma hiçbir zaman önbelleği beklemez.
const CACHE="sebat-ses-v1",ready=new Map(),warming=new Set();
async function warm(url){
  if(ready.has(url)||warming.has(url)||typeof caches==="undefined"||!/^https?:/.test(url))return;warming.add(url);
  try{const c=await caches.open(CACHE);let r=await c.match(url);
    if(!r){const f=await fetch(url,{mode:"cors"});if(!f.ok)return;await c.put(url,f.clone());r=f}
    ready.set(url,URL.createObjectURL(await r.blob()))}catch(e){}finally{warming.delete(url)}}
let el=null,seq=0,rtok=0,silent=null,lastError=null;
const player=()=>el||(el=new Audio());
/**
 * Bir dokunuşun içinde çağrılır (Oynat, ses düğmesi): ortak ses öğesi kısa bir sessizlikle çalınıp hazırlanır.
 * Böylece birkaç saniye sonra dokunuşsuz başlayan okuma (oynatıcıda kıyam adımı) iPhone'da engellenmez.
 * Bir kayıt çalarken hiçbir şey yapmaz.
 */
export function primeAudio(){const a=player();if(!a.paused||a.onended)return;
  a.src=silent||(silent=wav(()=>0,.05));a.play().then(()=>{if(!a.onended)a.pause()},()=>{})}
/** Çalan her kaydı durdurur ve bekleyen okuma sıralarını iptal eder. */
export function stopAudio(){seq++;rtok++;if(el){el.onended=el.onerror=null;el.pause()}}
/**
 * Kaydı (ya da kayıt listesini sırayla) çalar. Bitince onEnd(true); çalınamazsa onEnd(false).
 * opts.start: listede başlanacak sıra, opts.onItem(i): her öğe başlarken (vurgulama için).
 */
export function play(src,onEnd,opts={}){stopAudio();playList(src,onEnd,opts)}
function playList(src,onEnd,opts={}){seq++;const list=[].concat(src),my=seq,a=player();let i=opts.start||0;
  const end=(ok,why)=>{if(my!==seq)return;a.onended=a.onerror=null;if(!ok)lastError=why;onEnd?.(ok)};
  const next=()=>{if(my!==seq)return;if(i>=list.length){end(true);return}
    const k=i++,u=list[k];a.onended=next;a.onerror=()=>end(false,{code:a.error?.code,url:u});a.src=ready.get(u)||u;opts.onItem?.(k);
    a.play().catch(e=>end(false,{name:e?.name,url:u}));
    warm(u);for(let j=i;j<Math.min(i+2,list.length);j++)warm(list[j]);
  };
  next();
}
/**
 * Son çalma hatasını kullanıcıya anlaşılır bir cümleyle anlatır (sebep + kod), hatayı tahminsiz bulmak için.
 * MediaError kodları: 2 ağ hatası, 3 çözümleme hatası, 4 dosya bulunamadı/desteklenmiyor.
 */
export function audioErrorText(){const e=lastError||{};
  if(!navigator.onLine)return"Bu ses için internet gerekiyor.";
  if(e.name==="NotAllowedError")return"Telefon sesi başlatmaya izin vermedi. Düğmeye tekrar dokun.";
  if(e.code===4||e.name==="NotSupportedError")return`Ses dosyasına ulaşılamadı (kod 4: ${short(e.url)}). Uygulamayı kapatıp yeniden aç.`;
  if(e.code===2)return"Ses indirilirken bağlantı koptu (kod 2). Tekrar dene.";
  return`Ses çalınamadı (${e.name||"kod "+(e.code??"?")}). Tekrar dene.`}
const short=u=>String(u||"").replace(/^https?:\/\/[^/]+/,"").slice(-40);
export const pauseAudio=()=>el?.pause();
export const resumeAudio=()=>el?.play().catch(()=>{});
export const audioPaused=()=>!el||el.paused;
export const hasRecording=k=>!!AUDIO[k];

/* ===== okuma sırası ===== */
/** Bu anahtarın hafız kaydı var mı? */
export const canRecite=k=>!!AUDIO[k];
/**
 * Okuma sırasını çalar: {ar:"anahtar"} hafız kaydı (kaydı yoksa atlanır).
 * opts.onItem(i,öğe): her öğe başlarken. Bitince onEnd(ok); bir kayıt çalınamadıysa ok=false.
 */
export function sayAll(list,onEnd,opts={}){stopAudio();const my=rtok;let i=0,failed=false;
  const next=()=>{if(my!==rtok)return;if(i>=list.length){onEnd?.(!failed);return}const it=list[i++];opts.onItem?.(i-1,it);
    if(AUDIO[it.ar]){playList(AUDIO[it.ar],ok=>{if(my!==rtok)return;if(!ok)failed=true;next()});return}
    next()};
  next();
}
/** Okumaları sırayla çalar (["fatiha","ihlas"] gibi). */
export const recite=(keys,onEnd,opts)=>sayAll(keys.map(k=>({ar:k})),onEnd,opts);
