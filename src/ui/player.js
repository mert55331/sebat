// Hareket oynatıcısı: figürü çizer, adımlar arasında canlandırır, okunacakları gösterir.
import {hasModel} from "./model3d.js";
import {hasIllustrations,createIllus} from "./illus.js";
import {fig2dEnabled,createFig2d} from "./fig2d.js";
import {POSES,POSES_F,solve,pts,figSVG,lerp,ease,buildKeys,reciteKeys} from "../lib/figure.js";
import {EZBER,TES} from "../content/texts.js";
import {ARABIC} from "../content/arabic.js";
import {S,save} from "../state/store.js";
import {ico} from "./icons.js";
import {toast} from "./dom.js";
import {stopAudio,sayAll,canRecite,primeAudio,audioErrorText} from "./sound.js";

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
<div class="pctl"><button class="pv" aria-label="Önceki">‹</button><button class="pp"></button><button class="nx" aria-label="Sonraki">›</button>${steps.some(st=>reciteKeys(st).some(canRecite))?`<button class="vo" aria-label="Hafız sesi" aria-pressed="${!!S.voice}">${ico(S.voice?"ses":"sessiz")}</button>`:""}</div><div class="prd"></div></div>`;
  const svg=el.querySelector("svg"),bars=[...el.querySelectorAll(".pbar i")],pp=el.querySelector(".pp");
  let cur={...PZ.kavme},i=0,play=!reduce,raf=0,tm=0,token=0,fig3d=null,curName="kavme";
  // Görsel öncelik: illüstrasyon seti > lisanslı 3D model > kodla çizilen 2D figür (açıksa) > eski piktogram figür
  const replayBtn=(box,fn)=>{const rp=document.createElement("button");rp.className="v3d-replay";rp.setAttribute("aria-label","Hareketi tekrar incele");rp.textContent="↻";rp.addEventListener("click",fn);box.appendChild(rp)};
  // Kod tabanlı 2D figür hemen kurulur (ağ beklemez); daha üst seviye bir görsel bulunursa onun yerini alır.
  let box2d=null;
  if(fig2dEnabled()){try{box2d=document.createElement("div");const fg=createFig2d(box2d,{female:f,reduce});svg.replaceWith(box2d);fig3d=fg;replayBtn(box2d,()=>fg.replay())}
    catch(e){box2d=null;fig3d=null}}   // hata olursa eski figür kalır
  const swapIn=box=>{fig3d?.dispose();(box2d||svg).replaceWith(box);box2d=null};
  hasIllustrations(f).then(async ok=>{if(!el.isConnected)return;
    if(ok){const box=document.createElement("div");swapIn(box);fig3d=createIllus(box,{female:f,reduce});fig3d.goto(curName,0);replayBtn(box,()=>fig3d.replay());return}
    if(!await hasModel(f)||!el.isConnected)return;const m=await import("./viewer3d.js");const box=document.createElement("div");box.className="stage3d";
    const keep=fig3d,old=box2d||svg;old.replaceWith(box);const v=await m.create3D(box,{female:f,reduce}).catch(()=>null);if(!v||!el.isConnected){v?.dispose();box.replaceWith(old);return}
    keep?.dispose();box2d=null;fig3d=v;fig3d.goto(curName,0);replayBtn(box,()=>fig3d.replay())}).catch(()=>{});
  const ui=()=>{const st=steps[i];el.querySelector(".prk").textContent=st.r?`${st.r}. rekât`:"";el.querySelector(".pn").textContent=st.n;el.querySelector(".ps").textContent=st.s;
    el.querySelector(".prd").innerHTML=readsHTML(st.rd);bars.forEach((b,k)=>b.className=k<i?"d":k===i?"c":"");pp.textContent=play?"❚❚ Durdur":"▶ Oynat";if(onStep)onStep(i)};
  const tween=(to,dur,cb)=>{curName=to;if(fig3d){fig3d.goto(to,dur,cb);return}const from={...cur},t0=performance.now();cancelAnimationFrame(raf);
    const s=t=>{if(!el.isConnected)return;const k=dur?Math.min(1,(t-t0)/dur):1;cur=lerp(from,PZ[to],ease(k));draw(svg,cur);if(k<1)raf=requestAnimationFrame(s);else cb&&cb()};raf=requestAnimationFrame(s)};
  // Ses açıksa o duruşta okunanların hafız kaydı çalınır; ilerleme hareket ve kayıt bitince olur
  // (Kur'an'dan olanlar hafız kaydıyla, diğerleri cihazın Arapça sesiyle). İlerleme ikisi de bitince olur.
  function goStep(n,auto){i=Math.max(0,Math.min(steps.length-1,n));ui();const my=++token;clearTimeout(tm);const segs=keys[i].segs.slice();
    let spoken=!S.voice,moved=false;if(S.voice)stopAudio();
    const next=()=>{if(my!==token||!el.isConnected||!moved||!spoken||!play||auto===false)return;
      tm=setTimeout(()=>{if(my!==token)return;if(i<steps.length-1)goStep(i+1);else{play=false;ui()}},S.voice&&reciteKeys(steps[i]).some(canRecite)?450:keys[i].hold)};
    if(S.voice){const st=steps[i],ks=reciteKeys(st);
      // O duruşta okunanların hafız kayıtları; kaydı olmayan adımda normal bekleme süresi uygulanır.
      const recs=ks.filter(canRecite);
      if(recs.length)sayAll(recs.map(k=>({ar:k})),()=>{if(my!==token)return;spoken=true;next()});else spoken=true}
    const run=()=>{if(my!==token||!el.isConnected)return;const nx=segs.shift();if(nx){tween(nx,reduce?0:850,()=>{if(segs.length)tm=setTimeout(run,nx==="selamR"?900:150);else run()})}
      else{moved=true;next()}};run()}
  pp.addEventListener("click",()=>{if(S.voice)primeAudio();play=!play;if(play&&i===steps.length-1)goStep(0);else if(play)goStep(i);else{token++;clearTimeout(tm);stopAudio();ui()}});
  el.querySelector(".vo")?.addEventListener("click",e=>{S.voice=!S.voice;save();if(S.voice)primeAudio();const b=e.currentTarget;b.setAttribute("aria-pressed",S.voice);b.innerHTML=ico(S.voice?"ses":"sessiz");
    if(S.voice){goStep(i)}else stopAudio()});
  el.querySelector(".pv").addEventListener("click",()=>{play=false;goStep(i-1,false)});
  el.querySelector(".nx").addEventListener("click",()=>{play=false;goStep(i+1,false)});
  if(S.voice)primeAudio();   // oynatıcı bir dokunuşla açılır
  draw(svg,cur);goStep(0);
  return{stop(){token++;clearTimeout(tm);stopAudio();fig3d?.dispose()}}
}
/** Okunacaklar kutusu. "Dinle" yalnız hafız kaydı olanlarda; diğerlerinde "Hafız kaydı yakında". */
export function readsHTML(rd){if(!rd||!rd.length)return"";return `<div class="readbox"><p class="lbl">OKUNACAK</p>${rd.map((k,i)=>{const e=k[0]==="@"?TES[k.slice(1)]:EZBER[k],key=k[0]==="@"?k.slice(1):k;
  const btn=canRecite(key)?`<button class="listen" data-listen="${key}">${ico("oynat")}Dinle</button>`:`<span class="soon">Hafız kaydı yakında</span>`;
  return `<div class="r"><b><span>${rd.length>1?(i+1)+". ":""}${e.t}</span>${btn}</b>${ARABIC[key]?`<p class="ar" style="font-size:22px;line-height:1.9;margin:2px 0 6px">${ARABIC[key]}</p>`:""}<p>${e.o}</p></div>`}).join("")}</div>`}
let listening=null;
document.addEventListener("click",e=>{const b=e.target.closest?.("[data-listen]");if(!b)return;
  const off=()=>{if(listening){listening.classList.remove("on");listening=null}};
  if(listening===b){stopAudio();off();return}
  off();listening=b;b.classList.add("on");const k=b.dataset.listen;
  sayAll(listenSeq(k),ok=>{if(!ok)toast(audioErrorText());if(listening===b)off()})});
/** Bir duanın dinleme sırası: hafız kaydı (tesbihler 3 kez); kaydı yoksa boş. */
export function listenSeq(k){const n={ruku:3,secde:3}[k]||1;return canRecite(k)?Array(n).fill({ar:k}):[]}
