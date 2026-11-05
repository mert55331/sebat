// Öğren: Kur'an-ı Kerim, sıradaki ders, namazı izle, dersler (temel + devam), dualar ve sureler (ezber durumu).
import {LEARN} from "../content/coach.js";
import {EZBER} from "../content/texts.js";
import {ARABIC} from "../content/arabic.js";
import {SURAH_NAMES} from "../content/surahs.js";
import {PARTS,PRAY,VCOL} from "../content/vakit.js";
import {openLesson} from "./lesson.js";
import {openQuran,openSurah} from "./quran.js";
import {openDua} from "./tools.js";
import {watch} from "./vakit.js";
import {ALL,learning,lessonsDone,nextLesson} from "../state/logic.js";
import {S} from "../state/store.js";
import {app,esc} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {canRecite} from "../ui/sound.js";

/** Duaların kartta görünen Arapça başlangıcı. */
const OPENING={fatiha:"الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",ihlas:"قُلْ هُوَ اللَّهُ أَحَدٌ",kevser:"إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ",asr:"وَالْعَصْرِ",nas:"قُلْ أَعُوذُ بِرَبِّ النَّاسِ",felak:"قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ",rabbena:"رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً"};
const opening=k=>OPENING[k]||(ARABIC[k]||"").split(/\s+/).slice(0,4).join(" ");

export function renderLearn(){
  const open=i=>i<LEARN.length?(learning()?i<=lessonsDone():true):!learning();
  const done=lessonsDone(),nl=nextLesson(),last=S.quran?.last,memo=Object.keys(EZBER).filter(k=>S.memo[k]).length;
  const R=2*Math.PI*22,pct=done/LEARN.length;
  const row=(s,i)=>`<li><button class="li ${S.lessons[i]?"ok":""}" data-l="${i}" ${open(i)||S.lessons[i]?"":"disabled"}><span class="n">${S.lessons[i]?"✓":i+1}</span><b>${s[2]}</b><span class="small">${open(i)||S.lessons[i]?"›":"🔒"}</span></button></li>`;
  app.innerHTML=`<div class="head"><h1>Öğren</h1></div>
<button class="quran-hero" id="kuran"><span class="qh-ar" lang="ar" dir="rtl">القرآن الكريم</span><span class="qh-t"><b>Kur’an-ı Kerim dinle</b><span>114 sure · 5 hafız · ayet ayet takip</span>${last?`<em>Kaldığın yer: ${SURAH_NAMES[last.s-1]}, ${last.a}. ayet</em>`:""}</span>${ico("oynat","qh-play")}</button>
${nl?`<button class="nextles" data-l="${nl[1]}"><span class="nl-ring"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" fill="none" stroke-width="5" class="tr"/><circle cx="26" cy="26" r="22" fill="none" stroke-width="5" stroke-linecap="round" class="pr" stroke-dasharray="${R.toFixed(1)}" stroke-dashoffset="${(R*(1-pct)).toFixed(1)}" transform="rotate(-90 26 26)"/></svg><b>${done}</b></span><span><small>${nl[1]<LEARN.length?`Sıradaki ders · ${nl[1]+1}/${LEARN.length}`:"Devam dersi"}</small><b>${nl[0][2]}</b><span>5 dakika · dokun ve başla</span></span>${ico("oynat","nl-go")}</button>`
  :`<div class="nextles done"><span class="nl-ring">✓</span><span><small>Temel dersler</small><b>Hepsi tamam, maşallah</b><span>Dersleri istediğin zaman tekrar edebilirsin.</span></span></div>`}
<p class="sec" style="margin-top:22px">Namazı izle</p>
<div class="vgrid">${PRAY.map(v=>`<button class="vbtn" data-w="${v.k}" style="background:${VCOL[v.k].g};color:${VCOL[v.k].t}">${v.n}<span>${PARTS[v.k].filter(p=>!p.opt).map(p=>p.r).join("+")} rekât</span>${vIcon(v.k)}</button>`).join("")}<button class="vbtn" data-l="0" style="background:${VCOL.done.g};color:${VCOL.done.t}">Abdest<span>9 adım</span></button></div>
<p class="sec">Temel dersler<small>${done}/${LEARN.length}</small></p>
<div class="card lessons"><div class="les-bar"><i style="width:${Math.round(pct*100)}%"></i></div><ul class="list">${LEARN.map((s,i)=>row(s,i)).join("")}</ul>
<details class="more"><summary>Devam dersleri <small>${ALL.length-LEARN.length} ders</small></summary><ul class="list">${ALL.slice(LEARN.length).map((s,j)=>row(s,j+LEARN.length)).join("")}</ul></details></div>
<p class="sec" id="dualar">Dualar ve sureler<small>ezber ${memo}/${Object.keys(EZBER).length}</small></p>
<div class="dgrid">${Object.keys(EZBER).map(k=>`<button class="dcard ${S.memo[k]?"ok":""}" data-du="${k}"><span class="d-ar" lang="ar" dir="rtl">${esc(opening(k))}</span><b>${EZBER[k].t}</b><span class="d-st">${S.memo[k]?`${ico("tik")}Ezberlendi`:canRecite(k)?`${ico("oynat")}Dinle`:"Oku"}</span></button>`).join("")}</div>`;
  app.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",()=>watch(b.dataset.w)));
  app.querySelectorAll("[data-l]").forEach(b=>b.addEventListener("click",()=>openLesson(+b.dataset.l)));
  document.getElementById("kuran").addEventListener("click",()=>last?openSurah(last.s,last.a):openQuran());
  app.querySelectorAll("[data-du]").forEach(b=>b.addEventListener("click",()=>openDua(b.dataset.du)));
}
