import {LEARN} from "../content/coach.js";
import {EZBER,LESSONS} from "../content/texts.js";
import {PRAY,VN} from "../content/vakit.js";
import {stepsFor} from "../lib/figure.js";
import {ALL,fem,learning,lessonsDone,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {closeOv,openOv,toast} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {sayAll,stopAudio,canSpeak} from "../ui/sound.js";
import {mountPlayer,readsHTML,listenSeq} from "../ui/player.js";

const TIMES=[["sabah","2 sünnet + 2 farz"],["ogle","4 sünnet + 4 farz + 2 sünnet"],["ikindi","4 sünnet + 4 farz"],["aksam","3 farz + 2 sünnet"],["yatsi","4 sünnet + 4 farz + 2 sünnet + 3 vitir"]];
export function openLesson(i){const[tp,key,title]=ALL[i];let body="",mount=null;
  const tag=`<p class="small">${i<LEARN.length?`Ders ${i+1} / ${LEARN.length}`:"Devam dersi"}</p><h1 style="margin:6px 0 12px">${title}</h1>`;
  if(tp==="e"){const e=EZBER[key];body=tag+readsHTML([key])+`<div class="card" style="margin-top:6px"><p class="small" style="font-weight:800;margin-bottom:4px">Anlamı</p><p>${e.a}</p></div><p style="margin-top:14px;font-weight:700">Bugün üç kez yüksek sesle oku.</p>`}
  else if(tp==="l"){const l=LESSONS[key];body=tag+(l.w?`<p id="lw" style="font-size:18px;margin-bottom:12px">${l.w}</p>`:"")+`<ol style="padding-left:22px;font-size:18px">${l.s.map((x,j)=>`<li data-st="${j}" style="margin-bottom:10px">${x}</li>`).join("")}</ol>`}
  else if(tp==="p"){body=tag+`<p style="margin-bottom:10px">${key==="deneme"?"Figürle birlikte, adım adım kendin de dene. İstediğin yerde durdur.":"Hareketleri bir kez baştan sona izle."}</p><div id="pl"></div>`;mount=o=>mountPlayer(o.querySelector("#pl"),stepsFor({n:"Farz",r:2,t:"farz"}),fem())}
  else if(tp==="t")body=tag+`<div class="card">${TIMES.map(([k,t])=>`<div class="row2"><span style="display:flex;align-items:center;gap:10px"><span style="width:30px;height:30px;display:inline-block">${vIcon(k)}</span><b>${VN[k].n}</b></span><span class="small">${t}</span></div>`).join("")}</div><p style="margin-top:12px">Yeni başlarken farzlara odaklan; sünnetleri zamanla eklersin.</p>`;
  else if(tp==="r")body=tag+readsHTML(["subhaneke","fatiha","ihlas","ettehiyyatu","salli","rabbena"]);
  // Dersi dinle: anlatım dersleri Türkçe (okunan adım vurgulanır); dualar önce Arapça, sonra Türkçe anlamı.
  let seq=[];
  if(tp==="l"){const l=LESSONS[key];seq=[{tr:title},...(l.w?[{tr:l.w,el:"#lw"}]:[]),...l.s.map((x,j)=>({tr:x,el:`[data-st="${j}"]`}))]}
  else if(tp==="e")seq=[{tr:title},...listenSeq(key)];
  else if(tp==="r")seq=["subhaneke","fatiha","ihlas","ettehiyyatu","salli","rabbena"].flatMap(k=>[{tr:EZBER[k].t},{ar:k}]);
  else if(tp==="t")seq=[{tr:"Vakitler ve rekât sayıları."},...TIMES.map(([k,t])=>({tr:`${VN[k].n}: ${t}.`})),{tr:"Yeni başlarken farzlara odaklan; sünnetleri zamanla eklersin."}];
  if(seq.length&&canSpeak())body=body.replace("</h1>",`</h1><button class="btn ghost" id="lsn" style="margin-bottom:14px">${ico("ses")}Dersi dinle</button>`);
  const done=S.lessons[i];
  openOv("Ders",body,`<button class="btn" id="dn">${done?"Kapat":"Tamamladım ✓"}</button>`,o=>{if(mount)mount(o);
    const lb=o.querySelector("#lsn");let on=false;
    const hl=sel=>{o.querySelectorAll(".lhl").forEach(e=>e.classList.remove("lhl"));const e=sel&&o.querySelector(sel);if(e){e.classList.add("lhl");e.scrollIntoView({block:"center",behavior:"smooth"})}};
    const reset=()=>{on=false;if(lb)lb.innerHTML=`${ico("ses")}Dersi dinle`;hl(null)};
    lb?.addEventListener("click",()=>{if(on){stopAudio();reset();return}on=true;lb.innerHTML="❚❚ Durdur";
      sayAll(seq,ok=>{if(!ok)toast(navigator.onLine?"Bir ses çalınamadı.":"Sureler için internet gerekiyor.");reset()},{onItem:(_,it)=>hl(it.el)})});
    o.querySelector("#dn").addEventListener("click",()=>{if(!done){S.lessons[i]=true;S.lessonDay[today()]=true;save()}
      closeOv();if(!done&&learning()&&lessonsDone()===LEARN.length)readyScreen();else if(!done)toast("Harika! Yarın sıradaki ders açılacak.")})});
}

/* ===== öğrenmeden alışkanlığa geçiş ===== */
export function readyScreen(){let sel=["aksam"];
  const body=()=>`<div style="text-align:center;font-size:56px;margin:10px 0">🎉</div><h1 style="text-align:center">Artık kılmaya hazırsın!</h1><p style="text-align:center;font-size:18px;margin:10px 0 18px">Temel duaları ve hareketleri öğrendin. Şimdi bir vakitle başlıyoruz; oturunca sıradakini ben önereceğim.</p>
<p style="font-weight:800;margin-bottom:8px">Hangi vakitle başlayalım?</p><div style="display:grid;gap:8px">${PRAY.map(v=>`<button class="opt" data-k="${v.k}" aria-pressed="${sel.includes(v.k)}">${vIcon(v.k)}<span>${v.n}${v.k==="aksam"?'<span class="s">Önerimiz: kısa ve günün sonunda</span>':""}</span></button>`).join("")}</div>`;
  openOv("Yeni aşama",body(),`<button class="btn" id="go">Başlayalım</button>`,o=>{
    const bind=()=>o.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{sel=[b.dataset.k];o.querySelector(".ov-b").innerHTML=body();bind()}));bind();
    o.querySelector("#go").addEventListener("click",()=>{S.mode="habit";S.habits=sel.map(k=>({k,from:today()}));S.lastCheck=today();save();toast(`${VN[sel[0]].n} artık senin vaktin.`);closeOv()})});
}
