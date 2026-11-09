// Bugün ekranının başındaki kişisel kartlar: toparlanma, bugünün adımı ve (varsa) bir plan önerisi.
// Kararlar src/engine/habit-engine.js'ten gelir; burada yalnız gösterim ve kullanıcı onayı var.
import {evaluate,proposals,applyProposal,dismissProposal,recovery,nextStep,ensureFocus,focusProgress,dayContext,trackedOn,freshStart} from "../engine/habit-engine.js";
/** Hicrî ayın günü (Ümmü'l-Kurâ takvimi; tarayıcı desteklemezse null). */
const hijriDay=t=>{try{return +new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric"}).format(new Date(t+"T12:00:00Z"))}catch(e){return null}};
import {ANCHORS,MISSFIX,MISS} from "../content/coach.js";
import {VN} from "../content/vakit.js";
import {S,save} from "../state/store.js";
import {learning,lessonToday,nextLesson} from "../state/logic.js";
import {esc,render,toast,openSheet,closeSheet} from "../ui/dom.js";
import {enablePush} from "../ui/push.js";
import {openLesson} from "./lesson.js";
import {track} from "../lib/track.js";

const ICON={pray:"🕌",upcoming:"⏳",plan:"🧭",kaza:"🤲",done:"🌙",lesson:"📚",rest:"🌿"};

/** st: {k: "wait"|"cur"|"past"} */
export function engineCardsHTML(t,st){
  const ev=evaluate(S,t),rec=recovery(S,t,ev,{fresh:freshStart(t,hijriDay(t))}),eng=S.engine||{};
  const nl=nextLesson(),step=nextStep(S,t,st,{lessonDue:learning()&&!lessonToday()&&!!nl,nextLessonTitle:nl?nl[0][2]:""});
  let h="";
  if(rec&&eng.recSeen!==t){track("recovery_shown");
    h+=`<div class="ecard rec"><p class="e-l">${rec.title}</p><p class="e-t">${esc(rec.text)}</p><button class="btn" id="e-rec">Bugün başlıyorum</button></div>`}
  else{const f=ensureFocus(S,t);save();const pr=focusProgress(S,t,f);
    const dots=pr?Array.from({length:pr.target},(_,i)=>`<i class="${i<pr.value?"on":""}"></i>`).join(""):"";
    const showStep=!learning();
    const per=document.documentElement.dataset.period,tr=trackedOn(S,t),first=["sabah","ogle","ikindi","aksam","yatsi"].find(k=>tr.includes(k));
    const dc=per?dayContext(S,t,per,{focus:pr,firstTomorrow:first}):null;
    h+=`<div class="guide">${dc?`<div class="g-day"><p class="g-dt">${esc(dc.title)}</p><p class="g-dx">${esc(dc.text)}</p></div>`:""}${f?`<div class="g-week"><p class="e-l">Bu hafta</p><p class="g-title">${esc(f.title)}</p><div class="g-prog"><span class="g-dots">${dots}</span><span class="g-num">${pr.value}/${pr.target}</span></div><p class="g-goal">${esc(f.goal)}</p></div>`:""}
${showStep?`<div class="g-step k-${step.kind}"><span class="e-i">${ICON[step.kind]||"•"}</span><span><p class="e-l">Bugünün adımı</p><p class="e-h">${esc(step.title)}</p><p class="e-t">${esc(step.text)}</p></span>${step.kind==="lesson"?'<button class="e-go" id="e-les" aria-label="Derse başla">›</button>':step.kind==="plan"?`<button class="e-go" data-eplan="${step.k}" aria-label="Plan seç">›</button>`:""}</div>`:""}
${f?`<details class="g-why"><summary>Neden bu hedef?</summary><p>${esc(f.why)}</p><a href="/yasal/yaklasim" data-legal="yaklasim">Yaklaşımımız ›</a></details>`:""}</div>`}
  const p=proposals(S,t,ev)[0];
  if(p){track("adjust_shown");h+=`<div class="ecard prop"><p class="e-l">Planın için öneri</p><p class="e-h">${esc(p.title)}</p><p class="e-t">${esc(p.why)}</p><div class="e-acts"><button class="btn" id="e-ok">${esc(p.cta)}</button><button class="link" id="e-no">Şimdi değil</button></div></div>`}
  return{html:h,bind:root=>bind(root,t,p)};
}

function chooseAnchor(k,done){openSheet(`<div class="hd"><div><b>${VN[k].n} vakti girince…</b><span class="small">Vakti günün sabit bir anına bağla</span></div></div>
<div class="chips" style="margin:6px 0 14px">${(k==="sabah"?ANCHORS.sabah:ANCHORS.def).map(a=>`<button class="chip" data-an="${esc(a)}">${esc(a)}</button>`).join("")}</div>`,bg=>{
  bg.querySelectorAll("[data-an]").forEach(b=>b.addEventListener("click",()=>{closeSheet();done(b.dataset.an)}))})}

function bind(root,t,p){
  root.querySelector("#e-rec")?.addEventListener("click",()=>{(S.engine=S.engine||{}).recSeen=t;save();toast("Allah kolaylık versin. Bugün tek bir vakitle başla.");render()});
  root.querySelector("#e-les")?.addEventListener("click",()=>{const nl=nextLesson();if(nl)openLesson(nl[1])});
  root.querySelectorAll("[data-eplan]").forEach(b=>b.addEventListener("click",()=>chooseAnchor(b.dataset.eplan,a=>{S.plans[b.dataset.eplan]=a;save();toast("Planın kaydedildi.");render()})));
  if(!p)return;
  const done=(msg)=>{applyProposal(S,t,p);save();track("adjust_applied");if(msg)toast(msg);render()};
  root.querySelector("#e-no")?.addEventListener("click",()=>{dismissProposal(S,t,p);save();render()});
  root.querySelector("#e-ok")?.addEventListener("click",async e=>{
    if(p.kind==="plan"||p.kind==="replan")return chooseAnchor(p.k,a=>{p.apply={plan:a};done("Planın güncellendi. Bir hafta bu planla deneyelim.")});
    if(p.kind==="notify"){e.currentTarget.disabled=true;try{await enablePush();done("Bildirimler açık.")}catch(err){toast("Bildirimler açılamadı; Profil › Hatırlatmalar’dan dene.");render()}return}
    if(p.kind==="barrier"){const r=MISS.find(x=>x[0]===p.k);return openSheet(`<div class="hd"><div><b>${r?r[1]:"Engel"}: önerim</b></div></div><p style="font-size:17px;line-height:1.6">${MISSFIX[p.k]||""}</p><button class="btn" id="bok" style="margin-top:14px">Bunu deneyeceğim</button>`,bg=>bg.querySelector("#bok").addEventListener("click",()=>{closeSheet();done()}))}
    if(p.kind==="lesson"){const nl=nextLesson();done();if(nl)openLesson(nl[1]);return}
    done(p.kind==="add"?`${VN[p.k].n} eklendi. Planını seçmeyi unutma.`:p.kind==="focus"?"Odağın daraldı. Hazır olunca yeniden ekleriz.":"Hatırlatman güncellendi.")});
}
