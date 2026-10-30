import {ANCHORS,LEARN,MISS,MISSFIX,TIPS} from "../content/coach.js";
import {EZBER} from "../content/texts.js";
import {PRAY,VCOL,VN} from "../content/vakit.js";
import {addDays,diff,fmtCount,hm,parseYmd} from "../lib/time.js";
import {openLesson} from "./lesson.js";
import {openKaza,openQibla,openZikr} from "./tools.js";
import {markTap,watch} from "./vakit.js";
import {beforeStart,dayNo,fem,habitKeys,habitOn,kazaList,learning,lessonToday,lessonsDone,lg,milestone,nextLesson,nextSug,now,paused,planTxt,qibla,stat,today,win,lastWeekCount,topMissReason} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,closeOv,esc,markVakit,openOv,render,toast,milestoneToast} from "../ui/dom.js";
import {vIcon} from "../ui/icons.js";
import {showInstallCard,hideInstallCard,openInstall} from "../ui/pwa.js";

export function vakitRows(note){const t=today(),W=win(),m=now().min;
  return `<div class="card" style="padding:4px 16px">${PRAY.map(v=>{const val=lg(t)[v.k],s=stat(v.k,W,m),mine=habitOn(v.k,t);
    const sub=val?(val==="v"?"Kıldın ✓":"Kaza olarak kıldın ✓"):s==="cur"?"Vakit şimdi":s==="past"?"Vakti geçti":"Henüz girmedi";
    return `<div class="row2" style="${s==="cur"&&!val?"background:var(--pri-soft);margin:0 -16px;padding:12px 16px":""}"><button data-w="${v.k}" style="display:flex;align-items:center;gap:12px;background:none;border:none;padding:0;text-align:left;flex:1;color:inherit"><span style="width:34px;height:34px;flex:none">${vIcon(v.k)}</span><span><b style="font-size:19px">${v.n}</b>${mine?' <span class="daycount" style="font-size:11px;padding:2px 8px">senin vaktin</span>':""}<br><span class="small">${hm(W.T[v.t])} · ${sub}</span></span></button>
<button class="kbtn ${val?"on":""}" data-mk="${v.k}" aria-label="${v.n} kıldım">${val?"✓":"Kıldım"}</button></div>`}).join("")}</div>${note?`<p class="small" style="margin-top:8px">${note}</p>`:""}`}
export function renderToday(){
  const t=today(),W=win(),m=now().min,dn=dayNo(),p=paused(t),hk=habitKeys(t),dd=hk.filter(k=>lg(t)[k]).length;
  const hij=(()=>{try{return new Intl.DateTimeFormat("tr-TR-u-ca-islamic-umalqura",{day:"numeric",month:"long"}).format(new Date(parseYmd(t)+432e5))}catch(e){return""}})();
  const mil=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",weekday:"long",timeZone:"UTC"}).format(new Date(parseYmd(t)+432e5));
  // sıradaki / şimdiki vakit kartı
  let N;const curMine=PRAY.find(v=>stat(v.k,W,m)==="cur"&&habitOn(v.k,t)&&!lg(t)[v.k]);
  if(m<W.T.imsak){const y=addDays(t,-1),need=habitOn("yatsi",y)&&!lg(y).yatsi;N={k:"yatsi",l:"Şimdi · yatsı vakti",cd:fmtCount(W.T.imsak-m),s:"imsaka kalan",mark:need?y:null}}
  else if(curMine)N={k:curMine.k,l:`Şimdi · ${curMine.n} vakti`,cd:fmtCount(W[curMine.k][1]-m),s:"vaktin çıkmasına kalan",mark:t};
  else{const nx=PRAY.find(v=>stat(v.k,W,m)==="wait"&&habitOn(v.k,t)&&!lg(t)[v.k])||PRAY.find(v=>stat(v.k,W,m)==="wait");if(nx)N={k:nx.k,l:`Sıradaki · ${nx.n}`,cd:fmtCount(W[nx.k][0]-m),s:`${hm(W[nx.k][0])}’de vakit giriyor`};else{const c=PRAY.find(v=>stat(v.k,W,m)==="cur")||VN.yatsi;N={k:c.k,l:`Şimdi · ${c.n} vakti`,cd:fmtCount(W[c.k][1]-m),s:"vaktin çıkmasına kalan"}}}
  const col=VCOL[N.k],plan=habitOn(N.k,t)&&S.plans[N.k]?`<span class="pl">Planın: ${planTxt(N.k)}</span>`:"";
  const nextCard=p?`<div class="next" style="background:${VCOL.bos.g};color:${VCOL.bos.t}"><p class="l">Özel gün modu</p><p class="cd" style="font-size:30px">Dinlenme günü</p><p class="s">Namaz yok, kaza sayılmaz.</p><div class="acts"><button class="b1" id="pz2">Özel günüm bitti</button></div></div>`:
    `<div class="next" style="background:${col.g};color:${col.t}"><span class="ic">${vIcon(N.k)}</span><p class="l">${N.l}</p><p class="cd" id="cd">${N.cd}</p><p class="s">${N.s}</p>${plan}<div class="acts">${N.mark?`<button class="b1" id="nk" data-d="${N.mark}">✓ Kıldım</button>`:""}<button class="b2" id="nw">${VN[N.k].n} nasıl kılınır? İzle</button></div></div>`;
  // ders kartı (öğrenme yolu)
  let lessonCard="";if(learning()){const nl=nextLesson();lessonCard=lessonToday()||!nl?`<div class="coach" style="background:${VCOL.done.g};color:${VCOL.done.t};margin-bottom:14px"><span class="tag">Bugünün dersi</span><h2>Tamamlandı ✓</h2><p class="d">${nl?`Yarın: ${nl[0][2]}. `:""}Ders ${lessonsDone()} / ${LEARN.length}</p></div>`:`<div class="coach" style="background:${VCOL.step.g};color:${VCOL.step.t};margin-bottom:14px"><span class="tag">Bugünün dersi · ${nl[1]+1}/${LEARN.length}</span><h2>${nl[0][2]}</h2><p class="d">5 dakika. 14 derste kılmaya hazır olacaksın.</p><div class="acts"><button class="b1" id="les" data-i="${nl[1]}">Derse başla</button></div></div>`}
  // koçluk kartları
  let coach="";
  if(!learning()&&!p){
    const missK=hk.find(k=>!lg(t)[k]&&stat(k,W,m)==="past"&&!beforeStart(t,k,W));
    if(missK){const r=(S.miss[t]||{})[missK];coach+=r?`<div class="miss"><h3>${VN[missK].n} için önerim</h3><p style="margin-top:4px">${MISSFIX[r]}</p><button class="btn" style="margin-top:12px" data-kq="${missK}">✓ Kaza olarak kıldım</button></div>`:
      `<div class="miss"><h3>${VN[missK].n} kaçtı, sorun değil. Ne oldu?</h3><p class="small">Sebebini bilirsem sana uygun bir çözüm öneririm.</p><div class="chips">${MISS.map(x=>`<button class="chip" data-mr="${x[0]}" data-k="${missK}">${x[1]}</button>`).join("")}</div></div>`}
    const np=S.habits.map(h=>h.k).find(k=>!S.plans[k]);
    if(np)coach+=`<div class="chk"><h3>${VN[np].n} vakti girince ne yapacaksın?</h3><p class="small">Önceden kurulan plan, unutmayı azaltır.</p><div class="chips" style="margin-top:10px">${(np==="sabah"?ANCHORS.sabah:ANCHORS.def).map(a=>`<button class="chip" data-pa="${esc(a)}" data-k="${np}">${a}</button>`).join("")}</div></div>`;
    if(diff(S.lastCheck||S.start,t)>=7&&S.habits.length){const k=S.habits[S.habits.length-1].k;coach+=`<div class="chk"><h3>Haftalık değerlendirme</h3><p>${VN[k].n} kılmak artık kendiliğinden geliyor mu?</p><div class="faces">${[["😣","Hiç"],["😕","Biraz"],["🙂","Orta"],["😊","Çoğu"],["😍","Tamamen"]].map((x,i)=>`<button data-sc="${i+1}"><span>${x[0]}</span>${x[1]}</button>`).join("")}</div></div>`}
  }
  const yest=addDays(t,-1);const missY=!learning()&&dn>1&&!paused(yest)&&habitKeys(yest).some(k=>!lg(yest)[k]);
  const kzN=learning()?0:kazaList().length,nl2=!learning()?nextLesson():null;
  app.innerHTML=`<div class="top2"><span class="av">${esc(S.name.charAt(0).toUpperCase())}</span><span class="t"><b>Selam ${esc(S.name)}</b><span>${mil}${hij?" · "+hij:""} · ${esc(S.city.name)}</span></span><span class="daycount">Gün ${Math.min(dn,66)}</span></div>
${lessonCard}${nextCard}
${missY&&S.why?`<div class="tip"><span class="e">💛</span><span><b>Hatırla</b>Dün olmadı ama başlarken şöyle demiştin: “${esc(S.why)}”</span></div>`:""}
${coach}
${!learning()&&hk.length?`<div class="prog"><span class="dots5">${PRAY.map(v=>`<i class="${lg(t)[v.k]?"d":habitOn(v.k,t)?"m":""}"></i>`).join("")}</span><span>Bugün senin vakitlerin: ${dd}/${hk.length}</span></div>`:""}
<p class="sec">Bugünün vakitleri</p>${vakitRows(learning()?"Öğreniyorsun; işaretlemek isteğe bağlı. Vaktin adına dokun, nasıl kılındığını izle.":"Vaktin adına dokun: nasıl kılındığını izle.")}
<p class="sec">Araçlar</p><div class="tools"><button class="tool" id="t-q"><span class="e">🧭</span>Kıble<small>${Math.round(qibla())}°</small></button><button class="tool" id="t-z"><span class="e">📿</span>Zikirmatik<small>33×3</small></button><button class="tool" id="t-k"><span class="e">🗓️</span>Kaza<small>${kzN} bekliyor</small></button><button class="tool" id="t-d"><span class="e">📖</span>Dualar<small>${Object.values(S.memo).filter(Boolean).length}/${Object.keys(EZBER).length}</small></button></div>
<div class="tip"><span class="e">💡</span><span><b>Günün hatırlatması</b>${TIPS[(dn-1)%TIPS.length]}</span></div>
${nl2&&!lessonToday()?`<button class="step" id="les" data-i="${nl2[1]}"><span class="e">🌱</span><span><b>İsteğe bağlı ders: ${nl2[0][2]}</b><span>5 dakika</span></span></button>`:""}
${showInstallCard()?`<button class="step" id="ins"><span class="e">📲</span><span><b>Sebat’ı ana ekrana ekle</b><span>Tek dokunuşla aç, internetsiz de çalışsın</span></span></button><button class="link" id="insx" style="padding-top:4px">Şimdi değil</button>`:""}
${fem()&&!p?'<button class="link" id="pz">Özel gün modunu aç</button>':""}`;
  const on=(id,f)=>document.getElementById(id)?.addEventListener("click",f);
  on("nk",e=>{markVakit(e.currentTarget.dataset.d,N.k,"v");render()});on("nw",()=>watch(N.k));on("pz",togglePause);on("pz2",togglePause);
  on("ins",openInstall);on("insx",hideInstallCard);on("t-q",openQibla);on("t-z",openZikr);on("t-k",openKaza);on("t-d",()=>{S.tab="ogren";save();render();setTimeout(()=>document.getElementById("dualar")?.scrollIntoView(),50)});
  app.querySelectorAll("#les").forEach(b=>b.addEventListener("click",()=>openLesson(+b.dataset.i)));
  app.querySelectorAll("[data-mk]").forEach(b=>b.addEventListener("click",()=>markTap(b.dataset.mk)));
  app.querySelectorAll("[data-w]").forEach(b=>b.addEventListener("click",()=>watch(b.dataset.w)));
  app.querySelectorAll("[data-mr]").forEach(b=>b.addEventListener("click",()=>{(S.miss[t]=S.miss[t]||{})[b.dataset.k]=b.dataset.mr;save();render()}));
  app.querySelectorAll("[data-kq]").forEach(b=>b.addEventListener("click",()=>{markVakit(t,b.dataset.kq,"k");render()}));
  app.querySelectorAll("[data-pa]").forEach(b=>b.addEventListener("click",()=>{S.plans[b.dataset.k]=b.dataset.pa;save();toast("Planın kaydedildi.");render()}));
  app.querySelectorAll("[data-sc]").forEach(b=>b.addEventListener("click",()=>doCheck(+b.dataset.sc)));
}
export function togglePause(){const t=today();if(S.pauseFrom){const y=addDays(t,-1);if(parseYmd(y)>=parseYmd(S.pauseFrom))S.pauses.push([S.pauseFrom,y]);S.pauseFrom=null;toast("Özel gün modu kapandı.")}else{S.pauseFrom=t;toast("Özel gün modu açık. Kaza sayılmaz.")}save();render()}
export function doCheck(sc){const t=today(),k=S.habits[S.habits.length-1].k;const cons=lastWeekCount(k);
  S.checks.push({d:t,k,sc,cons});S.lastCheck=t;save();const nk=nextSug();
  if(sc>=4&&cons>=5&&nk)openOv("Yeni vakit",`<div style="text-align:center;font-size:56px;margin:10px 0">🎉</div><h1 style="text-align:center">${VN[k].n} oturdu!</h1><p style="text-align:center;font-size:18px;margin:10px 0 18px">Son 7 günün ${cons}’inde kıldın ve kendiliğinden geliyor dedin. Sıradaki vakit:</p><div class="coach" style="background:${VCOL[nk].g};color:${VCOL[nk].t}"><span class="ic">${vIcon(nk)}</span><span class="tag">Önerim</span><h2>${VN[nk].n} namazı</h2><p class="d">${hm(win().T[VN[nk].t])}</p></div>`,`<button class="btn" id="ad">Ekle</button><button class="link" id="lt">Bir hafta daha bekle</button>`,o=>{
    o.querySelector("#ad").addEventListener("click",()=>{S.habits.push({k:nk,from:t});milestoneToast(milestone("ekle"));save();toast(`${VN[nk].n} eklendi. Planını Bugün ekranında seç.`);closeOv()});o.querySelector("#lt").addEventListener("click",closeOv)});
  else{const top=topMissReason();
    openOv("Haftalık özet",`<h1 style="margin:10px 0">${cons}/7 gün</h1><p style="font-size:19px">${VN[k].n} namazını son 7 günde ${cons} gün kıldın.</p><div class="card" style="margin-top:16px"><p>${cons>=5?"Çok iyi gidiyor.":"Acele yok."} Bir hafta daha aynı vakitle devam. Alışkanlık çoğu insanda iki ay civarında oturuyor; hazır olduğunda sıradaki vakti ben önereceğim.</p></div>${top?`<div class="tip"><span class="e">🧩</span><span><b>En sık engelin</b>${MISS.find(x=>x[0]===top[0])[1]}. ${MISSFIX[top[0]]}</span></div>`:""}`,`<button class="btn" id="ok">Tamam</button>`,o=>o.querySelector("#ok").addEventListener("click",closeOv))}}
