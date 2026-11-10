// Kodla çizilen 2D namaz figürü için görüntüleyici (illus.js / viewer3d.js ile aynı arayüz).
// Duruşlar arası geçiş gerçek harekettir: eklem açıları yumuşakça ara değerlenir, figür her karede zemine oturtulur.
import {render2d,defs2d,POSES2D,POSES2D_F,lerpPose} from "../lib/figure2d.js";
import {CONFIG} from "../config.js";

/** Yeni figür açık mı? Geri dönüş: ?figur=eski (ya da localStorage "sebat-figur"="eski"), derlemede VITE_FIG2D=0. */
export function fig2dEnabled(){
  let o=null;try{o=new URLSearchParams(location.search).get("figur")||localStorage.getItem("sebat-figur")}catch(e){/* yok */}
  if(o==="eski")return false;if(o==="yeni")return true;return CONFIG.FIG2D}

const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const clone=o=>JSON.parse(JSON.stringify(o));
let N=0;
export function createFig2d(container,{female=false,reduce=false}={}){
  const id="g"+(++N)+"_",P=female?POSES2D_F:POSES2D,pick=n=>P[n]?n:n==="selam"?"selamR":"kavme";
  container.classList.add("stage2d","fig2d");
  container.insertAdjacentHTML("afterbegin",`<svg class="f2" viewBox="-88 -194 176 204" role="img" aria-label="Namaz hareketi">
<defs>${defs2d(id)}<linearGradient id="${id}rug" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3C7D72"/><stop offset="1" stop-color="#2A5E56"/></linearGradient></defs>
<g class="cam"><ellipse class="shd" cx="0" cy="1" rx="40" ry="4" fill="url(#${id}sh)"/>
<rect x="-160" y="0" width="420" height="5.5" rx="2" fill="url(#${id}rug)"/><rect x="-160" y="1.2" width="420" height=".9" fill="#D8B56A" opacity=".75"/>
<g class="fig"></g></g><text x="84" y="-184" text-anchor="end" class="kb">kıble →</text></svg>`);
  const svg=container.querySelector("svg.f2"),cam=svg.querySelector(".cam"),fig=svg.querySelector(".fig"),shd=svg.querySelector(".shd");
  let cur=clone(P.kavme),name="kavme",prev="kavme",raf=0,live=true,tm=0;
  const paint=p=>{const r=render2d(p,female,id),c=(r.x0+r.x1)/2;fig.innerHTML=r.svg;
    cam.setAttribute("transform",`translate(${(-c).toFixed(1)} 0)`);shd.setAttribute("cx",c.toFixed(1));shd.setAttribute("rx",((r.x1-r.x0)/2+14).toFixed(1))};
  paint(cur);
  const run=(from,to,dur,cb)=>{cancelAnimationFrame(raf);clearTimeout(tm);if(!live)return;const a=clone(from),b=P[to],t0=performance.now();
    if(reduce||!dur){cur=clone(b);paint(cur);if(cb)tm=setTimeout(cb,0);return}
    const step=t=>{if(!live||!container.isConnected)return;const k=Math.min(1,(t-t0)/dur);cur=lerpPose(a,b,ease(k));paint(cur);if(k<1)raf=requestAnimationFrame(step);else cb&&cb()};
    raf=requestAnimationFrame(step)};
  return{
    goto(n,dur=850,cb){const to=pick(n);if(to!==name){prev=name;name=to}run(cur,to,dur,cb)},
    /** Hareketi yeniden göster: bir önceki duruştan bu duruşa tekrar geçer. */
    replay(){const from=P[prev]||P.kavme;cur=clone(from);paint(cur);tm=setTimeout(()=>run(cur,name,reduce?0:1100),reduce?0:250)},
    dispose(){live=false;cancelAnimationFrame(raf);clearTimeout(tm);svg.remove();container.classList.remove("stage2d","fig2d")}};
}
