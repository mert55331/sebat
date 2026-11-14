// Kurulum: seni tanıyan sorular → plan hazırlanıyor → kişisel plan (ilk adım, yol, düzenine göre öneriler, bildirimler).
// Sorular cevaplara göre değişir (namazı bilmeyene "hangi vakitleri kılıyorsun" sorulmaz). Üstteki şerit, plan
// cevaplarla şekillendikçe dolar. Plan hesabı: lib/plan.js
import {ANCHORS,BARRIERS,STRAT,WHYS2,LEARN,PHASE4} from "../content/coach.js";
import {CITIES,PRAY,VN,VCOL} from "../content/vakit.js";
import {ROUTINES,WAKES,planProfile,startVakits,firstVakit,roadmap,sabahAdvice,routineTip,firstTime} from "../lib/plan.js";
import {now,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {cityCard,cityFromList,cityFromPosition} from "../ui/location.js";
import {LEGAL_UPDATED as LEARN_V} from "../content/legal.js";
import {reaction,preview,REMINDS,applyRemind,prepSteps,planIntro,howPersonalized,buildPlan} from "../lib/onboard-plan.js";
import {track} from "../lib/track.js";
import {pixel} from "../ui/pixel.js";
import {openCheckout,payReady} from "../ui/checkout.js";
import {CONFIG} from "../config.js";
import {openActivate} from "../ui/activate.js";

/** Bu kişiye sorulacak adımlar (sırasıyla). */
function steps(){return["giris","ad","cins","konum",...(S.wlKnow?[]:["bilgi"]),...(S.know==="evet"?["vakit"]:[]),"duzen","uyanis","engel","hatir","neden",...(S.know==="evet"?["bag"]:[])]}
let lastStep=null,pendingCity=null,lastPending=null,lastReact="",lastPrev={},justPicked="";
const cur=()=>{const st=steps();return st.includes(S.obk)?S.obk:"giris"};

/** Seçenek kartı (işaretlenir, değiştirilebilir). */
const opt=(attr,val,on,inner,sub="")=>`<button class="opt${justPicked===attr+":"+val?" just":""}" data-${attr}="${esc(val)}" aria-pressed="${on}">${inner}<span>${sub}</span><span class="ck" aria-hidden="true"></span></button>`;
const optT=(t,s)=>`<b class="ot">${t}</b>${s?`<span class="s">${s}</span>`:""}`;

/** Cevaba kişisel karşılık + planın o cevapla şekillenen kısmı. Yalnız cevap değişince canlanır. */
function reactHTML(k){const r=reaction(k,S);if(!r)return"";const key=k+"|"+r.text,anim=key!==lastReact;lastReact=key;
  return `<div class="ob-react${anim?" in":""}" role="status" aria-live="polite"><p>${esc(r.text)}</p><span class="ob-built">${ico("tik")}${r.built}</span></div>`}

/** "Planın şekilleniyor": cevaplardan hesaplanan plan parçaları; yeni ya da değişen satır vurgulanır. */
function previewHTML(){const it=preview(S);if(!it.length)return"";const prev=lastPrev;lastPrev={};let news=null;
  const rows=it.map(x=>{lastPrev[x.k]=x.v;const ch=prev[x.k]!==x.v&&Object.keys(prev).length>0;if(ch)news=x;return `<li class="${ch?"new":""}"><span>${x.l}</span><b>${esc(x.v)}</b></li>`}).join("");
  const last=news||it.at(-1);
  return `<details class="ob-prev" ${S.obPrevOpen?"open":""}><summary><span class="dot"></span><span class="pv-t">Planın şekilleniyor<em class="${news?"new":""}">${last.l}: ${esc(last.v)}</em></span><small>${it.length}</small></summary><ul>${rows}</ul></details>`}

/** Karşılama: reklamdan gelenin ilk gördüğü ekran. Namazla ilgili vaat, yöntem ve ne alacağı; abartısız. */
function renderWelcome(qn){
  const V=["sabah","ogle","ikindi","aksam","yatsi"],pos=[[8,78],[28,30],[50,12],[72,30],[92,78]];
  const arc=`<div class="wl-arc" aria-hidden="true"><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M4 56 Q50 -18 96 56" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="1.6 2.2" opacity=".35"/></svg>
${V.map((k,j)=>`<span class="wl-v${k==="aksam"?" on":""}" style="left:${pos[j][0]}%;top:${pos[j][1]}%;--d:${j*90}ms">${vIcon(k)}<small>${VN[k].n}</small></span>`).join("")}</div>`;
  const rows=[["🌱","Sana uygun bir vakitle başlarsın","Beş vakti birden değil; tek vakitle başlar, o oturdukça yenilerini eklersin."],
    ["📖","Bilmiyorsan baştan öğrenirsin","Abdestten selama kadar kısa dersler, hareketleri gösteren figür ve hafız sesi."],
    ["⏰","Vaktinde hatırlatılırsın","Şehrine göre vakitler; namazı gününün sabit bir anına bağlayan küçük planlar."],
    ["🤍","Kaçırdığın gün ilerlemeni silmez","Seri baskısı yok; ertesi gün kaldığın yerden devam edersin."]];
  // İlk ekran: başlık + hemen ilk soru. Seçeneğe dokunmak analizi başlatır (reklamdan gelen okumadan başlayabilsin).
  const KN=[["hayir","🌱","Hiç bilmiyorum","Sıfırdan öğrenmek istiyorum"],["biraz","🤏","Biraz biliyorum","Eksiklerim var"],["evet","✅","İyi biliyorum","Düzenli kılmak istiyorum"]];
  app.innerHTML=`<section class="wl ob-in">
<p class="wl-brand"><b>Sebat</b> · namaz alışkanlığı</p>
<h1>Namazı hayatına kalıcı olarak yerleştir.</h1>
<p class="lead">1 dakikalık ücretsiz analizle sana özel 66 günlük namaz planı.</p>
<div class="wl-q"><p class="wl-ql">Başlayalım</p><h2>Namaz kılmayı ne kadar biliyorsun?</h2>
${KN.map(([v,e,t,d])=>`<button class="opt" data-wk="${v}">${e}<span><b class="ot">${t}</b><span class="s">${d}</span></span><span class="ck" aria-hidden="true"></span></button>`).join("")}
<p class="wl-sub">${qn} kısa soru · ücretsiz · kayıt gerekmez</p></div>
${arc}<p class="wl-cap">Akşamla başla, sırayla beş vakte tamamla</p>
<div class="wl-rows">${rows.map(([e,t,d])=>`<div><span class="wl-e">${e}</span><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>
<div class="wl-for"><span>Kimler için?</span><p>Hiç kılmayan ya da yeni öğrenmek isteyen · Ara sıra kılıp düzene sokmak isteyen · Beş vakte geçmek isteyen</p></div>
${S.paid?"":'<div class="wl-links"><button class="link" id="has">Satın aldım</button><button class="link" id="land">Daha fazla bilgi</button></div>'}</section>`;
  lastStep="giris";
  const $=id=>document.getElementById(id);
  app.querySelectorAll("[data-wk]").forEach(b=>b.addEventListener("click",()=>{b.setAttribute("aria-pressed","true");b.classList.add("just");
    const v=b.dataset.wk;S.know=v;if(v!=="evet")S.prays=[];S.wlKnow=true;S.obk="ad";save();track("welcome_start");track("ob_bilgi");
    setTimeout(()=>{try{history.pushState({ob:"ad"},"")}catch(e){/* yok */}render();scrollTo(0,0)},220)}));
  $("has")?.addEventListener("click",()=>openActivate());
  $("land")?.addEventListener("click",()=>{S.funnel=false;save();render();scrollTo(0,0)});
}

export function renderOnboard(){
  if(S.obk==="hazir")return renderPlanReveal();
  const st=steps(),k=cur(),i=st.indexOf(k);if(k!=="giris")track("ob_"+k);
  const qn=st.length-1,qi=i;   // "giris" soru sayılmaz
  const top=k==="giris"?"":`<div class="ob-top"><button class="ob-back" id="bk" aria-label="Önceki">${ico("geri")}</button><div class="ob-bar" role="progressbar" aria-valuemin="1" aria-valuemax="${qn}" aria-valuenow="${qi}"><i style="width:${Math.round(qi/qn*100)}%"></i></div><span class="ob-n">${qi}/${qn}</span></div>`;
  const go=(label="Devam",ok=true)=>`<div class="ob-go"><button class="btn" id="go" ${ok?"":"disabled"}>${label}</button></div>`;
  let h="";
  if(k==="giris")return renderWelcome(st.length-1);
  if(k==="ad")h=`${S.wlKnow&&reaction("bilgi",S)?`<div class="ob-react in" role="status"><p>${esc(reaction("bilgi",S).text)}</p><span class="ob-built">${ico("tik")}${reaction("bilgi",S).built}</span></div>`:""}<h1>Önce tanışalım. Sana nasıl hitap edelim?</h1><p class="lead">Namaz planın senin adınla hazırlanacak. Sonraki sorular namazda nerede olduğunu ve seni neyin zorladığını anlamak için.</p><input class="inp" id="nm" placeholder="Adın" value="${esc(S.name)}" autocomplete="given-name" enterkeyhint="next"><label class="consent"><input type="checkbox" id="rz" ${S.consent?"checked":""}><span><a href="/yasal/kvkk" data-legal="kvkk">Aydınlatma metnini</a> okudum; namaz takibim gibi ibadet verilerimin planım için işlenmesine <a href="/yasal/riza" data-legal="riza">açık rıza</a> veriyorum. İbadet verilerin asla reklama kullanılmaz.</span></label><p class="err" id="er"></p>${go("Devam")}`;
  if(k==="cins")h=`<h1>${esc(S.name)}, kadın mısın, erkek mi?</h1><p class="lead">Kılınış farkları ve eğitimdeki figür için.</p>${opt("g","k",S.gender==="k","👩",optT("Kadın"))}${opt("g","e",S.gender==="e","👨",optT("Erkek"))}${reactHTML(k)}${go("Devam",!!S.gender)}`;
  if(k==="konum")h=pendingCity?`<h1>Konumun doğru mu?</h1><p class="lead">Namaz vakitlerin ve kıble buna göre hesaplanacak.</p>${cityCard(pendingCity)}<button class="btn" id="cy">Evet, doğru</button><button class="btn ghost" id="cn">Değiştir</button>`
    :`<h1>Nerede yaşıyorsun?</h1><p class="lead">Vakitlerini ve kıbleni dakikası dakikasına hesaplayacağım.</p><button class="opt" id="geo">📍<span>${optT("Konumumu kullan","En doğru vakitler ve kıble için")}</span></button><p class="small" style="text-align:center;margin:2px 0">ya da</p><select class="inp" id="ct"><option value="">Şehrini listeden seç</option>${CITIES.map(c=>`<option ${S.city?.name===c[0]?"selected":""}>${c[0]}</option>`).join("")}</select><p class="err" id="er"></p>${S.city?reactHTML(k)+go("Devam"):""}`;
  if(k==="bilgi")h=`<h1>Namaz kılmayı ne kadar biliyorsun?</h1><p class="lead">Dürüst cevap ver; öğrenme kısmını buna göre kuracağım.</p>${opt("kn","hayir",S.know==="hayir","🌱",optT("Hiç bilmiyorum","Sıfırdan öğrenmek istiyorum"))}${opt("kn","biraz",S.know==="biraz","🤏",optT("Biraz biliyorum","Eksiklerim var"))}${opt("kn","evet",S.know==="evet","✅",optT("İyi biliyorum","Düzenli kılmak istiyorum"))}${reactHTML(k)}${go("Devam",!!S.know)}`;
  if(k==="vakit")h=`<h1>Şu an hangi vakitleri kılıyorsun?</h1><p class="lead">Birden fazla seçebilirsin; hiçbiri de olabilir.</p><div class="ob-grid">${PRAY.map(v=>opt("pr",v.k,S.prays.includes(v.k),vIcon(v.k),optT(v.n))).join("")}</div>${reactHTML(k)}${go(S.prays.length?"Devam":"Hiçbirini kılmıyorum")}`;
  if(k==="duzen")h=`<h1>Günlerin genelde nasıl geçiyor?</h1><p class="lead">Öğle ve ikindiyi gününün hangi anına yerleştireceğimizi buna göre seçeceğim.</p>${ROUTINES.map(([v,t,s])=>opt("rt",v,S.routine===v,{is:"💼",okul:"🎒",ev:"🏠",vardiya:"🔄"}[v],optT(t,s))).join("")}${reactHTML(k)}${go("Devam",!!S.routine)}`;
  if(k==="uyanis")h=`<h1>Sabahları genelde kaçta kalkıyorsun?</h1><p class="lead">Sabah namazı için gerçekçi bir plan kuracağım.</p><div class="ob-grid">${WAKES.map(([v,t])=>opt("wk",v,S.wake===v,"⏰",optT(t))).join("")}</div>${reactHTML(k)}${go("Devam",!!S.wake)}`;
  if(k==="engel")h=`<h1>Seni en çok ne zorluyor?</h1><p class="lead">Birden fazla seçebilirsin. Her biri için ayrı bir destek koyacağım.</p>${BARRIERS.map(b=>opt("br",b[0],S.barriers.includes(b[0]),`<span style="font-size:22px">${b[2]}</span>`,optT(b[1]))).join("")}${reactHTML(k)}${go("Devam",S.barriers.length>0)}`;
  if(k==="hatir")h=`<h1>Hatırlatmalar nasıl olsun?</h1><p class="lead">Bildirimler vakitlerine göre gelir. Sonra Profil’den değiştirebilirsin.</p>${REMINDS.map(([v,t,s])=>opt("rm",v,S.remind===v,{iki:"🔔",gir:"🛎️",yok:"🔕"}[v],optT(t,s))).join("")}${reactHTML(k)}${go("Devam",!!S.remind)}`;
  if(k==="neden")h=`<h1>Neden başlamak istiyorsun?</h1><p class="lead">Zor günlerde sana bunu hatırlatacağım.</p><div class="chips">${WHYS2.map(w=>`<button class="chip" data-wy="${esc(w)}" aria-pressed="${S.why===w}">${w}</button>`).join("")}</div><textarea class="inp" id="why" style="min-height:90px;margin-top:6px" placeholder="Ya da kendi cümlenle yaz" enterkeyhint="done">${WHYS2.includes(S.why)?"":esc(S.why)}</textarea>${reactHTML(k)}${go(S.know==="evet"?"Devam":"Planımı hazırla")}`;
  if(k==="bag"){const fv=firstVakit(S),an=fv==="sabah"?ANCHORS.sabah:ANCHORS.def;
    h=`<h1>${VN[fv].n} namazını neye bağlayalım?</h1><p class="lead">${VN[fv].n} vakti girince ilk ne yapıyorsun? O ana bağlanan namaz kolay unutulmaz.</p>${an.map(a=>opt("ba",a,S.plans[fv]===a,"🔗",optT(a))).join("")}${reactHTML(k)}${go("Planımı hazırla",!!S.plans[fv])}`}
  const fresh=k!==lastStep||(k==="konum"&&pendingCity!==lastPending);
  if(fresh){lastReact="";if(lastStep&&k!==lastStep&&!history.state?.ob)history.replaceState({ob:k},"")}
  app.innerHTML=`<section class="ob${fresh?" ob-in":""}">${top}${i>3?previewHTML():""}<div class="ob-q">${h}</div></section>`;lastStep=k;lastPending=pendingCity;justPicked="";
  bind(k,st);
}

/** Telefonun geri tuşu: bir önceki soruya döner (cevaplar korunur). */
addEventListener("popstate",e=>{if(S.started||!(S.funnel||S.paid))return;if(!document.querySelector(".ob,.plan,.prep"))return;
  const s=steps(),want=e.state?.ob;
  if(want&&(want==="hazir"||s.includes(want))){if(want!=="hazir")delete S._rev;S.obk=want}
  else if(S.obk==="hazir"){delete S._rev;S.obk=s.at(-1)}
  else{const i=s.indexOf(cur());if(i<=0)return;S.obk=s[i-1]}
  pendingCity=null;save();render();scrollTo(0,0)});

function bind(k,st){
  const $=id=>document.getElementById(id);
  const next=()=>{const s=steps(),i=s.indexOf(k);S.obk=i<s.length-1?s[i+1]:"hazir";save();try{history.pushState({ob:S.obk},"")}catch(e){/* yok */}render();scrollTo(0,0)};
  const pick=(attr,fn)=>app.querySelectorAll(`[data-${attr}]`).forEach(b=>b.addEventListener("click",()=>{justPicked=attr+":"+b.dataset[attr];fn(b.dataset[attr]);save();render()}));
  $("bk")?.addEventListener("click",()=>{if(k==="konum"&&pendingCity){pendingCity=null;render();return}
    if(history.state?.ob){history.back();return}const s=steps();S.obk=s[Math.max(0,s.indexOf(k)-1)];save();render();scrollTo(0,0)});
  $("land")?.addEventListener("click",()=>{S.funnel=false;save();render();scrollTo(0,0)});
  app.querySelector(".ob-prev")?.addEventListener("toggle",e=>{S.obPrevOpen=e.target.open;save()});
  // yeni karşılık ekranın altında kaldıysa yumuşakça görünür alana getir
  const rc=app.querySelector(".ob-react.in");if(rc){const r=rc.getBoundingClientRect(),gb=app.querySelector(".ob-go")?.offsetHeight||0;if(r.bottom>innerHeight-gb)rc.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}
  if(k==="ad"){const submit=()=>{const n=$("nm").value.trim();if(!n){$("er").textContent="Adını yaz.";$("nm").focus();return}if(!$("rz").checked){$("er").textContent="Devam etmek için onay kutusunu işaretle.";return}S.name=n;S.consent={v:LEARN_V,at:new Date().toISOString()};track("onboard_start");next()};
    $("go").addEventListener("click",submit);$("nm").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();$("nm").blur();submit()}});return}
  if(k==="konum"&&pendingCity){$("cy").addEventListener("click",()=>{S.city=pendingCity;pendingCity=null;save();render()});$("cn").addEventListener("click",()=>{pendingCity=null;render()});return}
  if(k==="konum"){$("ct").addEventListener("change",e=>{const c=cityFromList(e.target.value);if(c){pendingCity=c;render();scrollTo(0,0)}});
    $("geo").addEventListener("click",()=>{const er=$("er");if(!navigator.geolocation){er.textContent="Bu cihazda konum yok; listeden seç.";return}er.textContent="Konum alınıyor…";
      navigator.geolocation.getCurrentPosition(p=>{pendingCity=cityFromPosition(p);render();scrollTo(0,0)},()=>er.textContent="Konum izni verilmedi; şehrini listeden seç.",{timeout:10000,enableHighAccuracy:true})});
    $("go")?.addEventListener("click",next);return}
  pick("g",v=>S.gender=v);
  pick("kn",v=>{S.know=v;if(v!=="evet")S.prays=[]});
  pick("pr",v=>S.prays=S.prays.includes(v)?S.prays.filter(x=>x!==v):[...S.prays,v]);
  pick("rt",v=>S.routine=v);pick("wk",v=>S.wake=v);
  pick("br",v=>S.barriers=S.barriers.includes(v)?S.barriers.filter(x=>x!==v):[...S.barriers,v]);
  pick("rm",v=>applyRemind(S,v));
  pick("ba",v=>S.plans[firstVakit(S)]=v);
  app.querySelectorAll("[data-wy]").forEach(b=>b.addEventListener("click",()=>{S.why=b.dataset.wy;save();render()}));
  $("why")?.addEventListener("change",e=>{const w=e.target.value.trim();if(w){S.why=w;save();render()}});
  $("go")?.addEventListener("click",()=>{if(k==="neden"){const w=$("why").value.trim();if(w)S.why=w;if(!S.why)S.why=WHYS2[0]}next()});
}

/* ===== plan hazırlanıyor + kişisel plan ===== */
/** Planı başlatır (ödeme sonrası ya da erişimi olan için). */
export function startPlan(){const t=today(),learn=S.know!=="evet",start=startVakits(S);delete S._rev;S.start=t;S.startMin=now().min;S.mode=learn?"learn":"habit";S.lastCheck=t;
  S.habits=learn?[]:start.map(k=>({k,from:t}));S.plan66=buildPlan(S,t);S.started=true;S.needInstall=!(matchMedia("(display-mode: standalone)").matches||navigator.standalone===true);S.funnel=false;S.tab="bugun";save();track("plan_start");pixel("CompleteRegistration");render();scrollTo(0,0)}

/** Ödeme sonrası açılan plan detayları: gün düzeni, sabah, engellere karşı stratejiler (Yolum'da da gösterilir). */
export function planDetailsHTML(a=S){const n=now(),sa=sabahAdvice(a,n.y,n.m,n.d),bs=a.barriers?.length?a.barriers:["motiv"];
  return `<div class="pitem"><span class="e">${{is:"💼",okul:"🎒",ev:"🏠",vardiya:"🔄"}[a.routine]||"🗓️"}</span><span><b>Öğle ve ikindi</b><span>${routineTip(a)}</span></span></div>
<div class="pitem"><span class="e">⏰</span><span><b>Sabah${sa.inWindow?"":" alarmı: "+sa.alarm}</b><span>${sa.text}</span></span></div>
${bs.map(b=>{const x=BARRIERS.find(y=>y[0]===b);return x?`<div class="pitem"><span class="e">${x[2]}</span><span><b>${x[1]}</b><span>${STRAT[b]}</span></span></div>`:""}).join("")}`}

/** Plan hazırlanıyor: her satır gerçek hesabın sonucunu gösterir; kısa sürer, dokununca geçilir. */
/** Plan hazırlanıyor: her adım gerçek bir hesabı anlatır, sonucu gösterir. ~9 sn; hareket azaltmada kısa. Bir süre sonra "beklemeden göster" çıkar. */
function renderPrep(){const items=prepSteps(S),reduce=matchMedia?.("(prefers-reduced-motion: reduce)").matches,T=reduce?260:760;
  app.innerHTML=`<section class="prep ob-prep" aria-live="polite"><div class="pp-orb" aria-hidden="true"><i></i><i></i><i></i></div><h1>66 günlük yolculuğun hazırlanıyor.</h1><p class="lead">${esc(S.name)}, cevaplarını tek tek değerlendirip sana özel planı kuruyorum.</p>
<ul class="prep-list">${items.map(x=>`<li><span class="pk"></span><span class="pt2">${x.t}<small class="pd"></small><em>${esc(x.r)}</em></span></li>`).join("")}</ul><button class="link" id="skip" hidden>Beklemeden göster ›</button></section>`;
  const lis=[...app.querySelectorAll(".prep-list li")];let tm=0;const alive=()=>!!app.querySelector(".ob-prep");
  const done=()=>{clearTimeout(tm);if(!alive())return;S._rev=1;S.plan66=buildPlan(S,today());save();track("analysis_done");pixel("Lead");render();scrollTo(0,0)};
  const runStep=i=>{if(!alive())return;if(i>=lis.length){tm=setTimeout(done,reduce?150:700);return}
    const li=lis[i],pd=li.querySelector(".pd"),ds=items[i].d||[];li.classList.add("on");let j=0;
    const sub=()=>{if(!alive())return;if(j<ds.length){pd.textContent=ds[j++]+"…";pd.classList.remove("in");void pd.offsetWidth;pd.classList.add("in");tm=setTimeout(sub,T);return}
      li.classList.replace("on","done");pd.textContent="";tm=setTimeout(()=>runStep(i+1),reduce?60:260)};sub()};
  setTimeout(()=>{const s=app.querySelector("#skip");if(s)s.hidden=false},4000);
  app.querySelector("#skip").addEventListener("click",done);runStep(0)}

export function renderPlanReveal(){
  if(!S._rev)return renderPrep();
  const learn=S.know!=="evet",start=startVakits(S),fv=firstVakit(S),n=now(),ft=firstTime(S,n.y,n.m,n.d,n.min),sa=sabahAdvice(S,n.y,n.m,n.d);
  const bs=S.barriers.length?S.barriers:["motiv"],col=VCOL[fv],prof=planProfile(S),R=ROUTINES.find(r=>r[0]===S.routine);
  const first=learn?`<div class="coach" style="background:${VCOL.step.g};color:${VCOL.step.t}"><span class="tag">İlk günün adımı</span><h2>${LEARN[0][2]}</h2><p class="d">${S.know==="biraz"?"Bildiğin dersleri hızlıca geçebilirsin. ":""}Dersler bitince akşam namazıyla kılmaya başlıyorsun.</p></div>`
    :`<div class="coach" style="background:${col.g};color:${col.t}"><span class="ic">${vIcon(fv)}</span><span class="tag">İlk günün adımı · ${ft.when.toLowerCase()}</span><h2>${VN[fv].n} · ${ft.time}</h2><p class="d">${S.plans?.[fv]?`Planın: ${esc(S.plans[fv].charAt(0).toLowerCase()+S.plans[fv].slice(1))} kıl. `:""}${start.length>1?`Sonra ${start.slice(1).map(x=>VN[x].n).join(", ")}. `:""}</p></div>`;
  // 66 günlük aşamalar + hangi hafta ne eklenecek (tahmini; gerçek ekleme haftalık değerlendirmede)
  const road=roadmap(S),inPh=p=>road.filter(r=>{const d=(r.w-1)*7+1;return d>=p.f&&d<=p.t});
  const PHC=["var(--pri)","#7C5CFF","#E0873A","#1E9E6A"];
  // 66 günlük halka: her aşama süresi kadar bir yay
  const C=2*Math.PI*52;let off=0;const ring=PHASE4.map((p,i)=>{const L=(p.t-p.f+1)/66*C,g=3,el=`<circle cx="60" cy="60" r="52" fill="none" stroke="${PHC[i]}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L-g).toFixed(1)} ${(C-L+g).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 60 60)"/>`;off+=L;return el}).join("");
  const phases=PHASE4.map((p,i)=>`<li style="--c:${PHC[i]}"><span class="tl-dot"></span><div class="tl-b"><p class="tl-h"><b>${p.n}</b><small>Gün ${p.f}–${p.t}</small></p><p class="tl-d">${p.d}</p>${inPh(p).map(r=>`<span class="tl-ev">${r.kind==="learn"?"📚 Temel dersler":r.kind==="start"?`${r.ks.map(x=>vIcon(x)).join("")}${r.ks.map(x=>VN[x].n).join(", ")} ile başlangıç`:`${vIcon(r.k)}${VN[r.k].n} eklenir · ${r.w}. hafta civarı`}</span>`).join("")}</div></li>`).join("");
  const how=howPersonalized(S).map(([a,b])=>`<li><span class="hw-a">${esc(a)}</span><span class="hw-ar" aria-hidden="true">→</span><b>${esc(b)}</b></li>`).join("");
  const lock=`<span class="lk">${ico("kilit")}</span>`;
  const inside=[
    ["🗓️",`${{is:"İş",okul:"Okul",ev:"Ev",vardiya:"Vardiya"}[S.routine]||"Gün"} düzenine göre öğle–ikindi planı`,routineTip(S)],
    ["⏰",sa.inWindow?"Kalkış saatine göre sabah planı":`Sabah için alarm saatin: ${sa.alarm}`,sa.text],
    ["🛡️",`${bs.length} zorluğun için özel strateji`,bs.map(b=>STRAT[b]).join(" ")]];
  const perks=[["📚","14 ders, hareket animasyonları, hafız sesi"],["🔔","Vakit girince ve çıkmadan önce bildirim"],["📈","Her hafta değerlendirme ve yeni vakit önerisi"],["🧭","Kıble, zikirmatik, kaza takibi, Kur’an dinle"]];
  const perDay=(parseFloat(String(CONFIG.PRICE).replace(",","."))/66).toFixed(1).replace(".",",");
  const tiles=[["📖","Öğrenme seviyesi",{hayir:"Sıfırdan, adım adım",biraz:"Tekrar ve tamamlama",evet:"Biliyor, düzene odak"}[S.know]||"—"],
    ["🎯","Kişisel odak",prof.focus[0]?.[1]||"Küçük ve sürekli"],
    ["🗓️","Günlük rutin",R?{is:"İş molalarına göre",okul:"Ders aralarına göre",ev:"Ezanla, evde",vardiya:"Vardiyaya göre esnek"}[S.routine]:"—"],
    ["🔔","Hatırlatma",{iki:"Girince + çıkmadan önce",gir:"Vakit girince",yok:"Kapalı"}[S.remind||"iki"]]];
  app.innerHTML=`<section class="plan pv2">
<div class="pv-top"><button class="ob-back" id="bk" aria-label="Cevaplarımı düzenle">${ico("geri")}</button><span>Kişisel planın</span><span></span></div>
<div class="pv-hero"><div class="pv-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="9"/>${ring}</svg><span><b>66</b>gün</span></div>
<p class="pv-for">${esc(S.name)} için hazırlandı</p><h1>Senin 66 Günlük Sebat Planın</h1><span class="pv-type">${prof.label?`${prof.label} · `:""}${prof.name}</span>
<p class="pv-intro">${planIntro(S)}</p></div>
<div class="pv-tiles">${tiles.map(([e,a,b])=>`<div><span class="pv-e">${e}</span><span class="pv-l">${a}</span><b>${esc(b)}</b></div>`).join("")}</div>
${first}
<div class="pv-card"><div class="pv-ch"><h2>Yol haritan</h2><span>4 aşama · 66 gün</span></div>
<div class="pv-bar">${PHASE4.map((p,i)=>`<i style="flex:${p.t-p.f+1};background:${PHC[i]}"></i>`).join("")}</div>
<ol class="tl">${phases}</ol><p class="pv-note">66 gün, Sebat’ın program süresi. Alışkanlığın ne zaman oturacağı kişiden kişiye değişir; yeni vakitler haftalık değerlendirmede sen hazır olduğunda eklenir.</p></div>
<div class="pv-card"><div class="pv-ch"><h2>Planın nasıl kişiselleştirildi</h2><span>senin cevapların</span></div><ul class="hw">${how}</ul></div>
<div class="pv-card"><div class="pv-ch"><h2>Planında seni bekleyenler</h2><span>${S.paid?"sana özel":"başlatınca açılır"}</span></div>
${inside.map(([e,t,d])=>`<div class="pitem${S.paid?"":" locked"}"><span class="e">${e}</span><span><b>${t}</b><span class="blur" aria-hidden="${!S.paid}">${S.paid?d:d.slice(0,90)}</span></span>${S.paid?"":lock}</div>`).join("")}
<div class="perks">${perks.map(([e,t])=>`<div><span>${e}</span>${t}</div>`).join("")}</div></div>
<details class="pv-card pv-why"><summary><h2>Neden bu yapı?</h2></summary>
<p><b>Neden 66 gün?</b> Lally ve arkadaşlarının (2010) çalışmasında yeni bir davranışın otomatikleşmesi ortanca (medyan) olarak 66 gün sürdü, ama kişiden kişiye 18 ile 254 gün arasında değişti. 66 gün kesin bir süre değil; Sebat bunu programının çerçevesi olarak kullanıyor. Bir günü kaçırmak ilerlemeni silmez.</p>
<p><b>Küçük başlangıç.</b> Beş vakti birden değil, birer birer: her yeni vakit, öncekiler oturunca gelir.</p>
<p><b>Önceden kurulan plan.</b> “Eve girince kılarım” gibi net bir plan, niyeti davranışa çevirmeyi kolaylaştırır.</p><p class="small"><a href="/yasal/yaklasim" data-legal="yaklasim">Kaynaklar ve yaklaşımımız ›</a></p></details>
<div class="pv-why2"><span>Bu yolu</span><b>“${esc(S.why)}”</b><span>için başlatıyorsun.</span></div>
${S.paid?"":`<div class="pricebox"><p class="pb-p">${CONFIG.PRICE}<small>tek seferlik</small></p><p class="pb-d">günde yaklaşık ${perDay} TL · abonelik yok</p><ul><li>${CONFIG.REFUND_DAYS} gün içinde koşulsuz iade</li><li>Telefon değişse de erişimin sürer (2 cihaz)</li><li>Kart bilgin bize ulaşmaz, güvenli ödeme</li></ul><p class="pb-note" id="paynote" hidden></p></div>`}
<div class="pv-cta"><button class="btn" id="go">${ico("tik")}Planımı başlat${S.paid?"":` · ${CONFIG.PRICE}`}</button>${S.paid?"":`<p class="pv-trust"><span>✓ ${CONFIG.REFUND_DAYS} gün koşulsuz iade</span><span>✓ Abonelik yok, tek ödeme</span><span>🔒 Güvenli ödeme</span></p>`}</div></section>`;
  const $=id=>document.getElementById(id);
  if(!S.paid)payReady().then(ok=>{const n=$("paynote");if(n&&!ok){n.hidden=false;n.textContent="Online ödeme altyapımızın kurulumu sürüyor; satış açılınca haber verebiliriz."}});
  $("bk").addEventListener("click",()=>{delete S._rev;S.obk=steps().at(-1);save();render();scrollTo(0,0)});
  $("go").addEventListener("click",()=>{if(S.paid)return startPlan();
    const sum=`<p class="co-pn">${esc(S.name)} için · ${prof.name}</p>`+(learn?`<p class="co-plan">📚 Önce temel dersler, sonra ${VN.aksam.n} ile başlangıç</p>`:`<p class="co-plan">${start.map(k=>vIcon(k)).join("")} ${start.map(k=>VN[k].n).join(", ")} ile başlıyorsun</p>`);
    openCheckout({summary:sum,onPaid:startPlan})});
}
