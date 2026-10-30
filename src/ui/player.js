// Hareket oynatıcısı: figürü çizer, adımlar arasında canlandırır, okunacakları gösterir.
import {POSES,POSES_F,solve,pts,figSVG,lerp,ease,buildKeys} from "../lib/figure.js";
import {EZBER,TES} from "../content/texts.js";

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
<div class="pctl"><button class="pv" aria-label="Önceki">‹</button><button class="pp"></button><button class="nx" aria-label="Sonraki">›</button></div><div class="prd"></div></div>`;
  const svg=el.querySelector("svg"),bars=[...el.querySelectorAll(".pbar i")],pp=el.querySelector(".pp");
  let cur={...PZ.kavme},i=0,play=!reduce,raf=0,tm=0,token=0;
  const ui=()=>{const st=steps[i];el.querySelector(".prk").textContent=st.r?`${st.r}. rekât`:"";el.querySelector(".pn").textContent=st.n;el.querySelector(".ps").textContent=st.s;
    el.querySelector(".prd").innerHTML=readsHTML(st.rd);bars.forEach((b,k)=>b.className=k<i?"d":k===i?"c":"");pp.textContent=play?"❚❚ Durdur":"▶ Oynat";if(onStep)onStep(i)};
  const tween=(to,dur,cb)=>{const from={...cur},t0=performance.now();cancelAnimationFrame(raf);
    const s=t=>{if(!el.isConnected)return;const k=dur?Math.min(1,(t-t0)/dur):1;cur=lerp(from,PZ[to],ease(k));draw(svg,cur);if(k<1)raf=requestAnimationFrame(s);else cb&&cb()};raf=requestAnimationFrame(s)};
  function goStep(n,auto){i=Math.max(0,Math.min(steps.length-1,n));ui();const my=++token;clearTimeout(tm);const segs=keys[i].segs.slice();
    const run=()=>{if(my!==token||!el.isConnected)return;const nx=segs.shift();if(nx){tween(nx,reduce?0:850,()=>{if(segs.length)tm=setTimeout(run,nx==="selamR"?900:150);else run()})}
      else if(play&&auto!==false){tm=setTimeout(()=>{if(my!==token)return;if(i<steps.length-1)goStep(i+1);else{play=false;ui()}},keys[i].hold)}};run()}
  pp.addEventListener("click",()=>{play=!play;if(play&&i===steps.length-1)goStep(0);else if(play)goStep(i);else{token++;clearTimeout(tm);ui()}});
  el.querySelector(".pv").addEventListener("click",()=>{play=false;goStep(i-1,false)});
  el.querySelector(".nx").addEventListener("click",()=>{play=false;goStep(i+1,false)});
  draw(svg,cur);goStep(0);
  return{stop(){token++;clearTimeout(tm)}}
}
export function readsHTML(rd){if(!rd||!rd.length)return"";return `<div class="readbox"><p class="lbl">OKUNACAK</p>${rd.map((k,i)=>{const e=k[0]==="@"?TES[k.slice(1)]:EZBER[k];return `<div class="r"><b>${rd.length>1?(i+1)+". ":""}${e.t}</b><p>${e.o}</p></div>`}).join("")}</div>`}
