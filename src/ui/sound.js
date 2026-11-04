// Sesler: kısa efektler (Web Audio ile üretilir, dosya gerekmez), kayıtlı sesler (public/audio) ve Türkçe sesli anlatım.
// Tarayıcılar ses için önce bir dokunuş ister; ilk dokunuşta ses motoru hazırlanır.
import {S} from "../state/store.js";
import {AUDIO} from "../content/audio.js";
import {ARABIC} from "../content/arabic.js";

let ctx=null;
const ac=()=>{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ctx=new A()}if(ctx.state==="suspended")ctx.resume().catch(()=>{});return ctx};
addEventListener("pointerdown",()=>ac(),{once:true,capture:true});
export const soundOn=()=>S.sound!==false;

/** Tek bir yumuşak nota: f (Hz), başlangıç gecikmesi, süre, ses düzeyi, dalga tipi. */
function tone(f,at=0,dur=.25,vol=.18,type="sine"){const a=ac();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.05)}
/** Zil: temel nota ve üst armonikleri (çan rengi). */
const bell=(f,at=0,vol=.16)=>{tone(f,at,1.6,vol);tone(f*2.01,at,1.1,vol*.35);tone(f*3.02,at,.7,vol*.15)};

export const sfx={
  tick(){if(soundOn())tone(1450,0,.045,.09,"triangle")},
  /** Zikirde 33'e ulaşınca, işaretlemede */
  done(){if(soundOn()){bell(659.3);bell(987.8,.14,.12)}},
  /** Vakit girdi: üç notalı sakin zil */
  vakit(){if(!soundOn())return;if(AUDIO.vakit){play(AUDIO.vakit);return}bell(523.3);bell(659.3,.35);bell(784,.7,.14)},
  /** Kıbleye dönüldü */
  aligned(){if(soundOn())bell(880,0,.12)},
  tap(){if(soundOn())tone(520,0,.06,.07,"sine")}
};
export const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};

/* ===== kayıtlı sesler ===== */
// Bir kez dinlenen ses telefondaki önbelleğe (Cache Storage) dosya olarak yazılır, sonra internetsiz de çalar.
// Önbellekten çalarken blob adresi kullanılır: iPhone Safari'de servis çalışanı üzerinden ses akışı güvenilir değil.
const CACHE="sebat-ses-v1";
const canCache=()=>typeof caches!=="undefined";
async function resolveSrc(url){
  if(!canCache()||!/^https?:/.test(url))return url;
  try{const c=await caches.open(CACHE),hit=await c.match(url);if(hit)return URL.createObjectURL(await hit.blob())}catch(e){}
  // Arka planda indir (sunucu izin verirse); başarısız olursa doğrudan akıştan çalmaya devam edilir.
  fetch(url,{mode:"cors"}).then(r=>{if(r.ok)return caches.open(CACHE).then(c=>c.put(url,r))}).catch(()=>{});
  return url;
}
// Tek bir ses öğesi yeniden kullanılır: iPhone, dokunuşla açılan öğenin sonraki ayetleri de çalmasına izin verir,
// her ayet için yeni öğe yaratılırsa ikinciden sonrasını engeller.
let el=null,seq=0,blob=null,unlocked=false;
const player=()=>el||(el=new Audio());
// iPhone: ses öğesi ancak bir dokunuşun içinde çalınırsa "açılır"; sonra dokunuşsuz da çalar (sure ayetleri,
// oynatıcıda anlatımdan sonra gelen okuma). İlk dokunuşlarda kısa bir sessizlik çalınarak öğe açılır.
const SILENT="data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";
addEventListener("pointerdown",()=>{if(unlocked)return;const a=player();if(!a.paused)return;a.src=SILENT;a.play().then(()=>{unlocked=true;a.pause()},()=>{})},{capture:true});
const freeBlob=()=>{if(blob){URL.revokeObjectURL(blob);blob=null}};
let rtok=0;
export function stopAudio(){seq++;rtok++;if(el){el.pause();el.onended=el.onerror=null}freeBlob();stopSpeech()}
/**
 * Kaydı (ya da kayıt listesini sırayla) çalar. Bitince onEnd(true); çalınamazsa onEnd(false).
 * opts.start: listede başlanacak sıra, opts.onItem(i): her öğe başlarken (vurgulama için).
 * Çalan öğenin sıradakini arka planda önbelleğe indirir, öğeler arası bekleme kısalır.
 */
export function play(src,onEnd,opts={}){stopAudio();playList(src,onEnd,opts)}
/** play'in durdurmadan çalan hâli (recite sırasının içinde kullanılır). */
function playList(src,onEnd,opts={}){seq++;const list=[].concat(src),my=seq,a=player();let i=opts.start||0;
  const fail=()=>{if(my===seq){a.onended=a.onerror=null;onEnd?.(false)}};
  const next=async()=>{if(my!==seq)return;freeBlob();if(i>=list.length){a.onended=a.onerror=null;onEnd?.(true);return}
    const k=i++,url=await resolveSrc(list[k]);if(my!==seq){if(url.startsWith("blob:"))URL.revokeObjectURL(url);return}
    if(url.startsWith("blob:"))blob=url;
    a.onended=next;a.onerror=fail;a.src=url;opts.onItem?.(k);a.play().catch(fail);
    if(i<list.length)resolveSrc(list[i]).then(u=>{if(u.startsWith("blob:"))URL.revokeObjectURL(u)});
  };
  next();
}
export const pauseAudio=()=>el?.pause();
export const resumeAudio=()=>el?.play().catch(()=>{});
export const audioPaused=()=>!el||el.paused;
export const hasRecording=k=>!!AUDIO[k];

/* ===== cihaz sesi: Türkçe anlatım ve Arapça okuma ===== */
const synth=typeof speechSynthesis!=="undefined"?speechSynthesis:null;
const voices={tr:null,ar:null};
const PREF=/yelda|maged|tarik|laila|majed|google|enhanced|premium|natural/i;
function pickVoice(){if(!synth)return;const all=synth.getVoices();
  for(const l of ["tr","ar"]){const vs=all.filter(v=>v.lang.toLowerCase().startsWith(l));voices[l]=vs.find(v=>PREF.test(v.name))||vs[0]||null}}
synth?.addEventListener?.("voiceschanged",pickVoice);pickVoice();
export const canSpeak=()=>!!synth;
export const hasTurkishVoice=()=>{pickVoice();return !!voices.tr};
export const hasArabicVoice=()=>{pickVoice();return !!voices.ar};
export function stopSpeech(){synth?.cancel()}
/** Metni cihaz sesiyle okur (lang: "tr" ya da "ar"); bitince (ya da okunamazsa) onEnd çağrılır. */
export function speak(text,onEnd,lang="tr"){
  if(!synth){onEnd?.();return}
  synth.cancel();const t=lang==="tr"?String(text).replace(/[“”"’']/g,"").replace(/·/g,","):String(text);
  const u=new SpeechSynthesisUtterance(t);u.lang=lang==="ar"?"ar-SA":"tr-TR";if(voices[lang])u.voice=voices[lang];
  u.rate=lang==="ar"?.85:.95;let done=false;const fin=()=>{if(!done){done=true;onEnd?.()}};
  u.onend=fin;u.onerror=fin;synth.speak(u);
  // Bazı tarayıcılar onend'i hiç tetiklemez: metin uzunluğuna göre güvenlik süresi.
  setTimeout(fin,2000+t.length*(lang==="ar"?110:95));
}

/* ===== okuma: hafız kaydı varsa kayıt, yoksa Arapça metin cihazın Arapça sesiyle ===== */
/** Bu anahtar için Arapça okunabilir bir şey var mı? */
export const canRecite=k=>!!AUDIO[k]||(!!ARABIC[k]&&canSpeak());
/**
 * Karışık sırayı seslendirir: {ar:"anahtar"} Arapça okuma (hafız kaydı ya da Arapça ses), {tr:"metin"} Türkçe.
 * opts.onItem(i,öğe): her öğe başlarken (vurgulama). Bitince onEnd(ok); bir kayıt çalınamadıysa ok=false.
 */
export function sayAll(list,onEnd,opts={}){stopAudio();const my=rtok;let i=0,failed=false;
  const next=()=>{if(my!==rtok)return;if(i>=list.length){onEnd?.(!failed);return}const it=list[i++];opts.onItem?.(i-1,it);
    if(it.tr!=null){speak(it.tr,next,"tr");return}
    const k=it.ar;
    if(AUDIO[k]){playList(AUDIO[k],ok=>{if(my!==rtok)return;if(!ok&&ARABIC[k])speak(ARABIC[k],next,"ar");else{if(!ok)failed=true;next()}});return}
    if(ARABIC[k])speak(ARABIC[k],next,"ar");else next()};
  next();
}
/** Arapça okumaları sırayla seslendirir (["tekbir","ruku","ruku","ruku"] gibi). */
export const recite=(keys,onEnd,opts)=>sayAll(keys.map(k=>({ar:k})),onEnd,opts);
