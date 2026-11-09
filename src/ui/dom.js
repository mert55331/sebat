// Ortak arayüz parçaları: kök elemanlar, bildirim baloncuğu (toast), tam ekran katman ve alttan açılan kart.
import {track} from "../lib/track.js";
import {logVakit,checkMiles} from "../state/logic.js";
import {S} from "../state/store.js";
import {stopAudio,sfx} from "./sound.js";
import {pushDone} from "./push.js";

export const app=document.getElementById("app"),tabs=document.getElementById("tabs");
export const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* Ekranı çizen fonksiyon main.js'te kaydedilir; döngüsel içe aktarmayı önler. */
let renderFn=()=>{};
export const setRender=f=>{renderFn=f};
export const render=()=>renderFn();

let toastMsg="";
export function toast(t){toastMsg=t;showToast()}
function showToast(){if(!toastMsg)return;document.querySelector(".toast")?.remove();const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=toastMsg;document.body.appendChild(d);toastMsg="";setTimeout(()=>d.remove(),2600)}
export const milestoneToast=m=>{if(m)setTimeout(()=>toast(`🏅 ${m[1]}!`),900)};

/* ===== katmanlar ===== */
let OV=false;
export const ovOpen=()=>OV;
export function openOv(title,body,foot,mount){closeSheet();document.querySelector(".ov")?.remove();const o=document.createElement("div");o.className="ov";o.setAttribute("role","dialog");o.setAttribute("aria-label",title);
  o.innerHTML=`<div class="ov-h"><button class="x" aria-label="Kapat">✕</button><b>${title}</b><span style="width:42px"></span></div><div class="ov-b">${body}</div>${foot?`<div class="ov-f">${foot}</div>`:""}`;
  document.body.appendChild(o);OV=true;tabs.hidden=true;o.querySelector(".x").addEventListener("click",closeOv);if(mount)mount(o)}
export function closeOv(){stopAudio();document.querySelector(".ov")?.remove();OV=false;render()}
export function openSheet(html,mount){closeSheet();const bg=document.createElement("div");bg.className="sheetbg";bg.innerHTML=`<div class="sheet" role="dialog">${html}</div>`;document.body.appendChild(bg);
  bg.addEventListener("click",e=>{if(e.target===bg)closeSheet()});if(mount)mount(bg)}
export function closeSheet(){document.querySelector(".sheetbg")?.remove()}
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(document.querySelector(".sheetbg"))closeSheet();else if(OV)closeOv()});

/** Vakti işaretler, mesajı ve yeni kilometre taşlarını gösterir. */
let last=null;
/** Son işaretlenen vakit (1,5 sn içinde): ekran yeniden çizilince düğmesi canlandırılır. */
export const lastMark=()=>last&&Date.now()-last.at<1500?last:null;
export function markVakit(d,k,how){const first=!Object.values(S.log||{}).some(L=>Object.keys(L).length);toast(logVakit(d,k,how));if(first)track("first_mark");pushDone(d,k);last={d,k,at:Date.now()};navigator.vibrate?.(18);sfx.done();checkMiles().forEach(milestoneToast)}
