// Hareket oynatıcısı: figürü çizer, adımlar arasında canlandırır, okunacakları gösterir.
import {POSES,POSES_F,solve,pts,figSVG,lerp,ease,buildKeys,reciteKeys} from "../lib/figure.js";
import {EZBER,TES} from "../content/texts.js";
import {ARABIC} from "../content/arabic.js";
import {S,save} from "../state/store.js";
import {ico} from "./icons.js";
import {toast} from "./dom.js";
import {stopAudio,sayAll,canSpeak,canRecite,hasArabicVoice,hasRecording} from "./sound.js";

export const reduce=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
export function draw(svg,p){const j=solve(p),f=svg.dataset.f==="1";
  const P=(c,pts2)=>svg.querySelector(c).setAttribute("d","M "+pts(pts2));
  const at=(c,x,y)=>{const e=svg.querySelector(c);if(!e)return;e.setAttribute("cx",x.toFixed(1));e.setAttribute("cy",y.toFixed(1))};
  P(".ft",[j.A,j.T]);P(".sh",[j.K,j.A]);P(".th",[j.H,j.K]);
  const hu=[j.HC[0]-j.S[0],j.HC[1]-j.S[1]],L=Math.hypot(hu[0],hu[1]),u=[hu[0]/L,hu[1]/L],fr=[-u[1],u[0]];
  const S2=[j.S[0]-u[0]*3,j.S[1]-u[1]*3];
  P(".bd",[j.H,S2]);P(".nk",[j.S,f?j.HC:j.N]);P(".ua",[S2,j.E]);P(".fa",[j.E,j.W]);at(".hn",j.W[0],j.W[1]);
  if(f){at(".sc",j.HC[0]-u[0]*.5,j.HC[1]-u[1]*.5);at(".fc",j.HC[0]+fr[0]*2.6-u[0]*.6,j.HC[1]+fr[1]*2.6-u[1]*.6)}
  else{at(".hd",j.HC[0],j.HC[1]);at(".hcc",j.HC[0],j.HC[1]);at(".cap",j.HC[0]+u[0]*6,j.HC[1]+u[1]*6)}
  svg.querySelector(".ey").style.opacity=p.ey<-.3?0:1;const ef=p.ey;at(".ey",j.HC[0]+fr[0]*ef*(f?6.5:5.2)+u[0]*.6,j.HC[1]+fr[1]*ef*(f?6.5:5.2)+u[1]*.6);
}
export function mountPlayer(el,steps,f,onStep){
  const PZ=f?POSES_F:POSES,keys=buildKeys(steps);
  el.innerHTML=`<div class="player">${figSVG(f)}<div class="pbar">${steps.map(()=>"<i></i>").join("")}</div>
<p class="prk"></p><h2 class="pn"></h2><p class="ps"></p>
<div class="pctl"><button class="pv" aria-label="Önceki">‹</button><button class="pp"></button><button class="nx" aria-label="Sonraki">›</button>${canSpeak()?`<button class="vo" aria-label="Sesli anlatım" aria-pressed="${!!S.voice}">${ico(S.voice?"ses":"sessiz")}</button>`:""}</div><div class="prd"></div></div>`;
  const svg=el.querySelector("svg"),bars=[...el.querySelectorAll(".pbar i")],pp=el.querySelector(".pp");
  let cur={...PZ.kavme},i=0,play=!reduce,raf=0,tm=0,token=0;
  const ui=()=>{const st=steps[i];el.querySelector(".prk").textContent=st.r?`${st.r}. rekât`:"";el.querySelector(".pn").textContent=st.n;el.querySelector(".ps").textContent=st.s;
    el.querySelector(".prd").innerHTML=readsHTML(st.rd);bars.forEach((b,k)=>b.className=k<i?"d":k===i?"c":"");pp.textContent=play?"❚❚ Durdur":"▶ Oynat";if(onStep)onStep(i)};
  const tween=(to,dur,cb)=>{const from={...cur},t0=performance.now();cancelAnimationFrame(raf);
    const s=t=>{if(!el.isConnected)return;const k=dur?Math.min(1,(t-t0)/dur):1;cur=lerp(from,PZ[to],ease(k));draw(svg,cur);if(k<1)raf=requestAnimationFrame(s);else cb&&cb()};raf=requestAnimationFrame(s)};
  // Sesli okuma açıksa: adımın Türkçe tarifi okunur, sonra o duruşta okunanlar Arapça okunur
  // (Kur'an'dan olanlar hafız kaydıyla, diğerleri cihazın Arapça sesiyle). İlerleme ikisi de bitince olur.
  function goStep(n,auto){i=Math.max(0,Math.min(steps.length-1,n));ui();const my=++token;clearTimeout(tm);const segs=keys[i].segs.slice();
    let spoken=!S.voice,moved=false;if(S.voice)stopAudio();
    const next=()=>{if(my!==token||!el.isConnected||!moved||!spoken||!play||auto===false)return;
      tm=setTimeout(()=>{if(my!==token)return;if(i<steps.length-1)goStep(i+1);else{play=false;ui()}},S.voice?450:keys[i].hold)};
    if(S.voice){const st=steps[i],ks=reciteKeys(st);
      // Önce Türkçe tarif (ne yapılacağı), sonra o duruşta okunanların Arapçası.
      sayAll([{tr:st.n==="Niyet"?st.s:`${st.n}. ${st.s}`},...ks.map(k=>({ar:k}))],()=>{if(my!==token)return;spoken=true;next()})}
    const run=()=>{if(my!==token||!el.isConnected)return;const nx=segs.shift();if(nx){tween(nx,reduce?0:850,()=>{if(segs.length)tm=setTimeout(run,nx==="selamR"?900:150);else run()})}
      else{moved=true;next()}};run()}
  pp.addEventListener("click",()=>{play=!play;if(play&&i===steps.length-1)goStep(0);else if(play)goStep(i);else{token++;clearTimeout(tm);stopAudio();ui()}});
  el.querySelector(".vo")?.addEventListener("click",e=>{S.voice=!S.voice;save();const b=e.currentTarget;b.setAttribute("aria-pressed",S.voice);b.innerHTML=ico(S.voice?"ses":"sessiz");
    if(S.voice){if(!hasArabicVoice())toast("Cihazında Arapça ses yok: sureler hafız sesiyle okunur, dualar için ayarlardan Arapça konuşma sesi eklenebilir.");goStep(i)}else stopAudio()});
  el.querySelector(".pv").addEventListener("click",()=>{play=false;goStep(i-1,false)});
  el.querySelector(".nx").addEventListener("click",()=>{play=false;goStep(i+1,false)});
  draw(svg,cur);goStep(0);
  return{stop(){token++;clearTimeout(tm);stopAudio()}}
}
/** Okunacaklar kutusu. "Dinle": hafız kaydı varsa kayıt, yoksa Arapça metin cihazın Arapça sesiyle. */
export function readsHTML(rd){if(!rd||!rd.length)return"";return `<div class="readbox"><p class="lbl">OKUNACAK</p>${rd.map((k,i)=>{const e=k[0]==="@"?TES[k.slice(1)]:EZBER[k],key=k[0]==="@"?k.slice(1):k;
  const btn=canRecite(key)?`<button class="listen" data-listen="${key}">${ico(hasRecording(key)?"oynat":"ses")}Dinle</button>`:"";
  return `<div class="r"><b><span>${rd.length>1?(i+1)+". ":""}${e.t}</span>${btn}</b>${ARABIC[key]?`<p class="ar" style="font-size:22px;line-height:1.9;margin:2px 0 6px">${ARABIC[key]}</p>`:""}<p>${e.o}</p></div>`}).join("")}</div>`}
let listening=null;
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-listen]");if(!b)return;
  const off=()=>{if(listening){listening.classList.remove("on");listening=null}};
  if(listening===b){stopAudio();off();return}
  off();listening=b;b.classList.add("on");const k=b.dataset.listen;
  if(!hasRecording(k)&&!hasArabicVoice())toast("Cihazında Arapça konuşma sesi yok; telefon ayarlarından Arapça ses eklenebilir.");
  sayAll(listenSeq(k),ok=>{if(!ok)toast(navigator.onLine?"Ses çalınamadı, tekrar dene.":"Bu ses için internet gerekiyor.");if(listening===b)off()})});
/** Bir duanın dinleme sırası: Arapçası (tesbihler 3 kez), ardından Türkçe anlamı. */
export function listenSeq(k){const e=EZBER[k]||TES[k],n={ruku:3,secde:3}[k]||1;
  return[...Array(n).fill({ar:k}),...(e&&e.a?[{tr:"Anlamı: "+e.a}]:[])]}
