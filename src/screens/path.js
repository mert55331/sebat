import {LEARN,MILES,MISS,MISSFIX,PHASE4} from "../content/coach.js";
import {VCOL,VN} from "../content/vakit.js";
import {addDays} from "../lib/time.js";
import {bindKaza,kazaHTML} from "./tools.js";
import {dayNo,habitKeys,learning,lessonsDone,lg,today,topMissReason} from "../state/logic.js";
import {S} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {planDetailsHTML} from "./onboard.js";
import {planProfile} from "../lib/plan.js";
import {weeklySeries,evaluate} from "../engine/habit-engine.js";

/** Gelişim: 8 haftalık oran grafiği, bu hafta / geçen hafta, plan değişiklikleri ve nedenleri. */
function progressHTML(t){const w=weeklySeries(S,t,8),ev=evaluate(S,t),pct=x=>x==null?"–":Math.round(x*100)+"%";
  const diffTxt=ev.week!=null&&ev.prevWeek!=null?(ev.week>ev.prevWeek+0.05?"geçen haftadan daha iyi":ev.week<ev.prevWeek-0.05?"geçen haftadan biraz düşük; bu hafta yeniden toparlanabilirsin":"geçen haftayla aynı düzeyde"):"karşılaştırma için biraz daha veri lazım";
  const hist=((S.engine||{}).history||[]).slice(-5).reverse();
  return `<p class="sec">Gelişimin<small>son 8 hafta</small></p><div class="card prog8">
<p class="pg-h"><b>${pct(ev.week)}</b> bu hafta · <span>${diffTxt}</span></p>
<div class="bars" role="img" aria-label="Haftalık kılınan vakit oranı">${w.map((x,i)=>`<span class="bar${i===w.length-1?" now":""}"><i style="height:${x.rate==null?0:Math.max(4,Math.round(x.rate*100))}%"></i><em>${x.rate==null?"":Math.round(x.rate*100)}</em></span>`).join("")}</div>
<p class="small" style="margin-top:6px">Her çubuk bir hafta: takip ettiğin vakitlerin ne kadarını işaretlediğin. Seri yok; her hafta yeniden başlayabilirsin.</p>
${hist.length?`<div class="phist"><p class="pt" style="margin-top:12px">Planındaki değişiklikler</p>${hist.map(h=>`<div class="ph-i"><b>${h.title}</b><span>${h.d.split("-").reverse().slice(0,2).join(".")} · ${h.why}</span></div>`).join("")}</div>`:""}
<p class="small" style="margin-top:8px"><a href="/yasal/yaklasim" data-legal="yaklasim">Planın neden böyle hazırlanıyor? ›</a></p></div>`}

export function renderPath(){
  const t=today(),dn=dayNo();let days=0,v=0,k=0;Object.values(S.log).forEach(L=>{const x=Object.values(L);if(x.length)days++;x.forEach(y=>y==="v"?v++:k++)});
  const cells=Array.from({length:66},(_,i)=>{const d=addDays(S.start,i);if(i>=dn)return'<i class="n"></i>';const L=lg(d),c=Object.keys(L).length;if(d===t)return`<i class="t"></i>`;const hk=habitKeys(d);return `<i class="${hk.length&&hk.every(x=>L[x])?"f":c?"p":""}"></i>`}).join("");
  const ph=PHASE4.findIndex(x=>dn>=x.f&&dn<=x.t);
  const top=topMissReason();
  const DN=["Pz","Pt","Sa","Ça","Pe","Cu","Ct"],week=[6,5,4,3,2,1,0].map(i=>addDays(t,-i));
  const strength=S.habits.map(h=>{const c=[...S.checks].reverse().find(x=>x.k===h.k);const w=week.filter(d=>lg(d)[h.k]).length;
    return `<div class="str">${vIcon(h.k)}<span class="n">${VN[h.k].n}<small>${c?["","çok zayıf","zayıf","orta","güçlü","kalıcı"][c.sc]:`${w}/7 gün`}</small></span><span class="wk">${week.map(d=>{const x=lg(d)[h.k];return`<i class="${x==="v"?"v":x?"k":""}${d===t?" t":""}" title="${d}"><em>${DN[new Date(d+"T12:00").getDay()]}</em></i>`}).join("")}</span></div>`}).join("");
  const D=Math.min(dn,66),R=2*Math.PI*44,cur=PHASE4[Math.max(ph,0)];
  app.innerHTML=`<div class="head"><h1>Yolum</h1><span class="daycount">Gün ${D}/66</span></div>
${dn>=66?`<div class="coach" style="background:${VCOL.done.g};color:${VCOL.done.t};text-align:center;margin-bottom:14px"><span class="tag">Sertifika</span><h2>${esc(S.name)}</h2><p class="d">Sebat 66 günlük yolunu tamamladı · ${days} gün namaz</p></div>`:""}
<div class="yhero"><div class="yh-top"><span class="yh-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="tr"/><circle cx="50" cy="50" r="44" class="pr" stroke-dasharray="${R.toFixed(1)}" stroke-dashoffset="${(R*(1-D/66)).toFixed(1)}" transform="rotate(-90 50 50)"/></svg><b>${D}<small>/66</small></b></span>
<span class="yh-t"><small>${ph+1}. aşama</small><b>${cur.n}</b><span>${cur.d}</span><em>${dn>=66?"Yol tamam, maşallah":`${66-D} gün kaldı`}</em></span></div>
<div class="yh-ph">${PHASE4.map((x,i)=>`<span class="${i<ph?"done":i===ph?"now":""}"><i></i>${x.n}</span>`).join("")}</div>
<div class="yh-st"><span><b>${days}</b>namaz kıldığın gün</span><span><b>${v+k}</b>kılınan vakit</span><span><b>${v+k?Math.round(v/(v+k)*100):0}%</b>vaktinde</span></div></div>
${learning()?"":progressHTML(t)}
<p class="sec">66 gün</p><div class="card"><div class="grid66">${cells}</div><div class="lg66"><span><i class="f"></i>Tüm vakitlerin</span><span><i class="p"></i>Bir kısmı</span><span><i></i>Olmadı</span></div><p class="small" style="margin-top:6px">Seri yok, her gün ayrı sayılır.</p></div>
${learning()?`<div class="card" style="margin-top:12px"><p style="font-weight:700">Öğrenme</p><div class="road" style="margin:8px 0 0"><span class="b"><i style="width:${lessonsDone()/LEARN.length*100}%"></i></span><span>${lessonsDone()}/${LEARN.length} ders</span></div></div>`:`<p class="sec">Son 7 gün<small>vakit vakit</small></p><div class="card">${strength||'<p class="small">Henüz vaktin yok.</p>'}<div class="lg66"><span><i class="f"></i>Vaktinde</span><span><i class="p"></i>Sonradan</span><span><i></i>Kılınmadı</span></div></div>`}
<details class="card plandet" style="margin-top:12px"><summary><b>Planının detayları</b></summary><p class="small" style="margin:0 0 4px">${planProfile(S).name}</p>${planDetailsHTML()}</details>
${top?`<div class="tip"><span class="e">🧩</span><span><b>En sık engelin: ${MISS.find(x=>x[0]===top[0])[1]}</b>${MISSFIX[top[0]]}</span></div>`:""}
<p class="sec">Rozetler<small>${MILES.filter(x=>S.miles[x[0]]).length}/${MILES.length}</small></p><div class="badges">${MILES.map(x=>`<div class="bdg ${S.miles[x[0]]?"on":""}"><span class="m">${ico(S.miles[x[0]]?"yildiz":"kilit")}</span><b>${x[1]}</b></div>`).join("")}</div>
${learning()?"":`<p class="sec">Kaza</p><div class="card" id="kzc">${kazaHTML()}</div>`}`;
  bindKaza(app,render);
}
