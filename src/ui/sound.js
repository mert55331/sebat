// Sesler: kısa efektler (Web Audio ile üretilir, dosya gerekmez), kayıtlı sesler (public/audio) ve Türkçe sesli anlatım.
// Tarayıcılar ses için önce bir dokunuş ister; ilk dokunuşta ses motoru hazırlanır.
import {S} from "../state/store.js";
import {AUDIO} from "../content/audio.js";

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
  vakit(){if(!soundOn())return;if(AUDIO.vakit)return play(AUDIO.vakit);bell(523.3);bell(659.3,.35);bell(784,.7,.14)},
  /** Kıbleye dönüldü */
  aligned(){if(soundOn())bell(880,0,.12)},
  tap(){if(soundOn())tone(520,0,.06,.07,"sine")}
};
export const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};

/* ===== kayıtlı sesler ===== */
let cur=null;
export function stopAudio(){if(cur){cur.pause();cur=null}stopSpeech()}
/** Kayıt varsa çalar; bittiğinde onEnd çağrılır. */
export function play(src,onEnd){stopAudio();const a=new Audio(src);cur=a;a.onended=()=>{if(cur===a)cur=null;onEnd?.()};a.onerror=()=>{if(cur===a)cur=null;onEnd?.()};a.play().catch(()=>onEnd?.());return a}
export const hasRecording=k=>!!AUDIO[k];

/* ===== sesli anlatım (cihazın Türkçe sesi) ===== */
const synth=typeof speechSynthesis!=="undefined"?speechSynthesis:null;
let voice=null;
function pickVoice(){if(!synth)return;const vs=synth.getVoices().filter(v=>/^tr/i.test(v.lang));voice=vs.find(v=>/yelda|google|enhanced|premium/i.test(v.name))||vs[0]||null}
synth?.addEventListener?.("voiceschanged",pickVoice);pickVoice();
export const canSpeak=()=>!!synth;
export const hasTurkishVoice=()=>{pickVoice();return !!voice};
export function stopSpeech(){synth?.cancel()}
/** Metni Türkçe okur; bitince (ya da okunamazsa) onEnd çağrılır. Tırnak ve özel işaretler sadeleştirilir. */
export function speak(text,onEnd){
  if(!synth){onEnd?.();return}
  synth.cancel();const u=new SpeechSynthesisUtterance(String(text).replace(/[“”"’']/g,"").replace(/·/g,","));
  u.lang="tr-TR";if(voice)u.voice=voice;u.rate=.95;let done=false;const fin=()=>{if(!done){done=true;onEnd?.()}};
  u.onend=fin;u.onerror=fin;synth.speak(u);
  // Bazı tarayıcılar onend'i hiç tetiklemez: metin uzunluğuna göre güvenlik süresi.
  setTimeout(fin,1500+String(text).length*95);
}
