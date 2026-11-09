import {LESSONS} from "../content/texts.js";
import {PARTS,VN} from "../content/vakit.js";
import {stepsFor} from "../lib/figure.js";
import {hm,left} from "../lib/time.js";
import {fem,lg,now,paused,planTxt,stat,today,win} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {closeOv,closeSheet,markVakit,openOv,openSheet,render,toast} from "../ui/dom.js";
import {vIcon} from "../ui/icons.js";
import {mountPlayer} from "../ui/player.js";

export function watch(k,opts={}){
  const parts=PARTS[k],f=fem();let pi=parts.findIndex(p=>!p.opt);
  const foot=opts.foot||`<button class="btn ghost" id="oc">Kapat</button>`;
  openOv(`${VN[k].n} namazı`,`<div class="chips" style="margin-bottom:10px">${parts.map((p,j)=>`<button class="chip" data-pt="${j}" aria-pressed="${j===pi}">${p.r} rekât ${p.n.toLowerCase()}${p.opt?" · isteğe bağlı":""}</button>`).join("")}</div><div id="pl"></div>
<details class="card" style="margin-top:14px"><summary style="font-weight:600;cursor:pointer">Abdest nasıl alınır?</summary><ol style="padding-left:20px;margin:10px 0 0">${LESSONS.abdest.s.map(x=>`<li style="margin-bottom:6px">${x}</li>`).join("")}</ol></details>`,foot,o=>{
    const start=()=>{const p=parts[pi],nt=p.t==="vitir"?"vitir namazını":`bugünkü ${VN[k].n.toLowerCase()} namazının ${p.t==="farz"?"farzını":"sünnetini"}`;
      mountPlayer(o.querySelector("#pl"),[{r:0,p:"kavme",n:"Niyet",s:`Kıbleye dön, içinden niyet et: “Niyet ettim Allah rızası için ${nt} kılmaya.”`,rd:[]},...stepsFor(p)],f)};
    start();
    o.querySelectorAll("[data-pt]").forEach(b=>b.addEventListener("click",()=>{pi=+b.dataset.pt;o.querySelectorAll("[data-pt]").forEach(x=>x.setAttribute("aria-pressed",x===b));start()}));
    o.querySelector("#oc")?.addEventListener("click",closeOv);if(opts.mount)opts.mount(o)});
}

/* ===== vakit kartı (alttan açılan) ===== */
export function vakitSheet(k,d){
  d=d||today();const W=win(),m=now().min,isT=d===today(),s=isT?stat(k,W,m):"past",val=lg(d)[k],v=VN[k],p=paused(d);
  let main,note="";
  if(p){main=`<button class="btn" disabled>Özel gün</button>`;note="Özel gün modu açık; kaza sayılmaz."}
  else if(val){main=`<button class="btn line" id="un">İşareti kaldır</button>`;note=val==="v"?"Vaktinde kıldın. Allah kabul etsin.":"Kaza olarak kıldın."}
  else if(s==="wait"&&!S.lockOff){main=`<button class="btn" disabled>Kıldım</button>`;note=`Vakti ${hm(W[k][0])}’de girer. Kıldıktan sonra işaretle.`}
  else{main=`<button class="btn" id="mk">✓ ${s==="past"?"Kaza olarak kıldım":"Kıldım"}</button>`;note=s==="cur"?`Vaktin çıkmasına ${left(W[k][1]-m)}.`:"Vakti geçti, kaza olarak kaydedilir."}
  openSheet(`<div class="hd">${vIcon(k)}<div><b>${v.n}</b><span class="small">${hm(W.T[v.t])} · ${PARTS[k].filter(x=>!x.opt).map(x=>x.r+" rekât "+x.n.toLowerCase()).join(" + ")}</span></div></div>
<p class="small">${note}${S.plans[k]&&!val?` Planın: ${planTxt(k)}.`:""}</p>${main}<button class="btn ghost" id="hw">▶ Nasıl kılınır, izle</button><button class="link" id="cl">Kapat</button>`,bg=>{
    bg.querySelector("#mk")?.addEventListener("click",()=>{markVakit(d,k,s==="past"?"k":"v");closeSheet();render()});
    bg.querySelector("#un")?.addEventListener("click",()=>{delete lg(d)[k];save();closeSheet();render()});
    bg.querySelector("#hw").addEventListener("click",()=>watch(k));
    bg.querySelector("#cl").addEventListener("click",closeSheet)});
}
export function markTap(k,d){d=d||today();const W=win(),m=now().min,s=d===today()?stat(k,W,m):"past";
  if(lg(d)[k]){if(confirm(`${VN[k].n} işaretini kaldırmak istiyor musun?`)){delete lg(d)[k];save();render()}return}
  if(paused(d))return toast("Özel gün modu açık.");
  if(s==="wait"&&!S.lockOff)return toast(`${VN[k].n} vakti ${hm(W[k][0])}’de girer. Kıldıktan sonra işaretle.`);
  markVakit(d,k,s==="past"?"k":"v");render()}
