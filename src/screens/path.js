import {LEARN,MILES,MISS,MISSFIX,PHASE4} from "../content/coach.js";
import {VCOL,VN} from "../content/vakit.js";
import {addDays} from "../lib/time.js";
import {bindKaza,kazaHTML} from "./tools.js";
import {dayNo,habitKeys,learning,lessonsDone,lg,today,topMissReason} from "../state/logic.js";
import {S} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon} from "../ui/icons.js";

export function renderPath(){
  const t=today(),dn=dayNo();let days=0,v=0,k=0;Object.values(S.log).forEach(L=>{const x=Object.values(L);if(x.length)days++;x.forEach(y=>y==="v"?v++:k++)});
  const cells=Array.from({length:66},(_,i)=>{const d=addDays(S.start,i);if(i>=dn)return'<i class="n"></i>';const L=lg(d),c=Object.keys(L).length;if(d===t)return`<i class="t"></i>`;const hk=habitKeys(d);return `<i class="${hk.length&&hk.every(x=>L[x])?"f":c?"p":""}"></i>`}).join("");
  const ph=PHASE4.findIndex(x=>dn>=x.f&&dn<=x.t);
  const top=topMissReason();
  const strength=S.habits.map(h=>{const c=[...S.checks].reverse().find(x=>x.k===h.k);let w=0;for(let i=0;i<7;i++)if(lg(addDays(t,-i))[h.k])w++;
    return `<div class="str">${vIcon(h.k)}<span class="n">${VN[h.k].n}</span><span class="b">${[1,2,3,4,5].map(i=>`<i class="${c&&c.sc>=i?"on":""}"></i>`).join("")}</span><span class="x">${c?["","çok zayıf","zayıf","orta","güçlü","kalıcı"][c.sc]:"ölçülmedi"}<br>${w}/7 gün</span></div>`}).join("");
  app.innerHTML=`<div class="head"><h1>Yolum</h1><span class="daycount">Gün ${Math.min(dn,66)}/66</span></div>
${dn>=66?`<div class="coach" style="background:${VCOL.done.g};color:${VCOL.done.t};text-align:center;margin-bottom:14px"><span class="tag">Sertifika</span><h2>${esc(S.name)}</h2><p class="d">Sebat 66 günlük yolunu tamamladı · ${days} gün namaz</p></div>`:""}
<div class="card"><p style="font-weight:900;margin-bottom:10px">Aşamalar</p><div class="phases">${PHASE4.map((x,i)=>`<div class="ph ${i<ph?"done":i===ph?"now":""}"><span class="dot">${i<ph?"✓":i+1}</span><span><b>${x.n} · gün ${x.f}–${x.t}</b><span>${x.d}</span></span></div>`).join("")}</div></div>
<div class="stat3"><div><b>${days}</b><span>namaz kıldığın gün</span></div><div><b>${v+k}</b><span>kılınan vakit</span></div><div><b>${v+k?Math.round(v/(v+k)*100):0}%</b><span>vaktinde</span></div></div>
<div class="card" style="margin-top:12px"><p style="font-weight:900">66 gün</p><div class="grid66">${cells}</div><p class="small" style="margin-top:10px">Mavi: tüm vakitlerin · turuncu: bir kısmı · gri: olmadı. Seri yok, her gün ayrı sayılır.</p></div>
${learning()?`<div class="card" style="margin-top:12px"><p style="font-weight:900">Öğrenme</p><div class="road" style="margin:8px 0 0"><span class="b"><i style="width:${lessonsDone()/LEARN.length*100}%"></i></span><span>${lessonsDone()}/${LEARN.length} ders</span></div></div>`:`<p class="sec">Alışkanlık gücü</p><div class="card">${strength||'<p class="small">Henüz vaktin yok.</p>'}<p class="small" style="margin-top:6px">Haftalık değerlendirmedeki cevaplarına göre ölçülür.</p></div>`}
${top?`<div class="tip"><span class="e">🧩</span><span><b>En sık engelin: ${MISS.find(x=>x[0]===top[0])[1]}</b>${MISSFIX[top[0]]}</span></div>`:""}
<p class="sec">Kilometre taşları</p><div class="card" style="padding:4px 16px">${MILES.map(x=>`<div class="mile ${S.miles[x[0]]?"on":"off"}"><span class="m">${S.miles[x[0]]?"🏅":"○"}</span><span style="flex:1;font-weight:700">${x[1]}</span></div>`).join("")}</div>
${learning()?"":`<p class="sec">Kaza</p><div class="card" id="kzc">${kazaHTML()}</div>`}`;
  bindKaza(app,render);
}
