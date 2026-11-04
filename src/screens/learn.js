import {LEARN} from "../content/coach.js";
import {EZBER} from "../content/texts.js";
import {PARTS,PRAY,VCOL} from "../content/vakit.js";
import {openLesson} from "./lesson.js";
import {openQuran} from "./quran.js";
import {openDua} from "./tools.js";
import {watch} from "./vakit.js";
import {ALL,learning,lessonsDone} from "../state/logic.js";
import {S} from "../state/store.js";
import {app} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";

export function renderLearn(){
  const open=i=>i<LEARN.length?(learning()?i<=lessonsDone():true):!learning();
  app.innerHTML=`<div class="head"><h1>Öğren</h1></div>
<p class="sec" style="margin-top:6px">Namazı izle</p>
<div class="vgrid">${PRAY.map(v=>`<button class="vbtn" data-w="${v.k}" style="background:${VCOL[v.k].g};color:${VCOL[v.k].t}">${v.n}<span>${PARTS[v.k].filter(p=>!p.opt).map(p=>p.r).join("+")} rekât</span>${vIcon(v.k)}</button>`).join("")}<button class="vbtn" data-l="0" style="background:${VCOL.done.g};color:${VCOL.done.t}">Abdest<span>9 adım</span></button></div>
<p class="sec">Dersler</p><div class="card" style="padding:4px 16px"><ul class="list">${ALL.map((s,i)=>`<li><button class="li ${S.lessons[i]?"ok":""}" data-l="${i}" ${open(i)||S.lessons[i]?"":"disabled style='opacity:.45'"}><span class="n">${S.lessons[i]?"✓":i+1}</span><b>${s[2]}</b><span class="small">${open(i)||S.lessons[i]?"›":"🔒"}</span></button></li>`).join("")}</ul></div>
<button class="step" id="kuran"><span class="e" style="background:var(--gold-soft);color:var(--gold)">${ico("kitap")}</span><span><b>Kur’an-ı Kerim dinle</b><span>114 sure · 5 hafız · ezber için ayet tekrarı</span></span></button>
<p class="sec" id="dualar">Dualar ve sureler</p><div class="card" style="padding:4px 16px"><ul class="list">${Object.keys(EZBER).map(k=>`<li><button class="li ${S.memo[k]?"ok":""}" data-du="${k}"><span class="n">${S.memo[k]?"✓":"·"}</span><b>${EZBER[k].t}</b><span class="small">${S.memo[k]?"ezberlendi":"›"}</span></button></li>`).join("")}</ul></div>`;
  app.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",()=>watch(b.dataset.w)));
  app.querySelectorAll("[data-l]").forEach(b=>b.addEventListener("click",()=>openLesson(+b.dataset.l)));
  document.getElementById("kuran").addEventListener("click",()=>openQuran());
  app.querySelectorAll("[data-du]").forEach(b=>b.addEventListener("click",()=>openDua(b.dataset.du)));
}
