// Kurulum: seni tanıyan sorular → plan hazırlanıyor → kişisel plan (ilk adım, yol, düzenine göre öneriler, bildirimler).
// Sorular cevaplara göre değişir (namazı bilmeyene "hangi vakitleri kılıyorsun" sorulmaz). Üstteki şerit, plan
// cevaplarla şekillendikçe dolar. Plan hesabı: lib/plan.js
import {ANCHORS,BARRIERS,PHASE4,STRAT,WHYS2,LEARN} from "../content/coach.js";
import {CITIES,PRAY,VN,VCOL} from "../content/vakit.js";
import {ROUTINES,WAKES,planProfile,startVakits,firstVakit,roadmap,sabahAdvice,routineTip,firstTime} from "../lib/plan.js";
import {now,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,esc,render,toast} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {cityCard,cityFromList,cityFromPosition} from "../ui/location.js";
import {pushState,pushOn,enablePush} from "../ui/push.js";
import {openInstall} from "../ui/pwa.js";
import {LEGAL_UPDATED} from "../content/legal.js";
import {track} from "../lib/track.js";
import {pixel} from "../ui/pixel.js";
import {openCheckout} from "../ui/checkout.js";
import {CONFIG} from "../config.js";

/** Bu kişiye sorulacak adımlar (sırasıyla). */
function steps(){return["ad","cins","konum","bilgi",...(S.know==="evet"?["vakit"]:[]),"duzen","uyanis","engel","neden",...(S.know==="evet"?["bag"]:[])]}
let lastStep=null,pendingCity=null,lastPending=null;
const cur=()=>{const st=steps();return st.includes(S.obk)?S.obk:"ad"};

/** Seçenek düğmesi (işaretlenir, değiştirilebilir). */
const opt=(attr,val,on,inner,sub="")=>`<button class="opt" data-${attr}="${esc(val)}" aria-pressed="${on}">${inner}<span>${sub}</span><span class="ck" aria-hidden="true"></span></button>`;
const optT=(t,s)=>`<b class="ot">${t}</b>${s?`<span class="s">${s}</span>`:""}`;

/** Üstte plan özeti: cevaplar geldikçe dolar. */
function summary(){const c=[];
  if(S.city)c.push(`📍 ${esc(S.city.name)}`);
  if(S.know)c.push(S.know==="evet"?`🕌 ${VN[firstVakit(S)].n} ile başlıyorsun`:"📚 Önce 14 günlük dersler");
  if(S.routine)c.push(`🗓️ ${ROUTINES.find(r=>r[0]===S.routine)[1]}`);
  if(S.wake)c.push(`⏰ ${WAKES.find(w=>w[0]===S.wake)[1].split("–")[0]} kalkış`);
  if(S.barriers.length)c.push(`🛡️ ${S.barriers.length} engel için strateji`);
  return c.length?`<div class="plan-strip" aria-label="Planın şekilleniyor"><span class="ps-l">Planın</span>${c.map(x=>`<span class="ps-c">${x}</span>`).join("")}</div>`:""}

export function renderOnboard(){
  if(S.obk==="hazir")return renderPlanReveal();
  const st=steps(),k=cur(),i=st.indexOf(k),back=i>0?'<button class="link" id="bk">‹ Geri</button>':"";
  const bar=`<div class="ob-bar"><i style="width:${Math.round((i+1)/(st.length+1)*100)}%"></i></div>`;
  const go=(label="Devam",ok=true)=>`<button class="btn" id="go" ${ok?"":"disabled"}>${label}</button>`;
  let h="";
  if(k==="ad")h=`<h1>Selam! Seni tanıyalım 🌱</h1><p class="lead">Birkaç kısa soruyla sana özel 66 günlük bir namaz planı hazırlayacağım. Yaklaşık 1 dakika sürer.</p><input class="inp" id="nm" placeholder="Adın" value="${esc(S.name)}" autocomplete="given-name"><label class="consent"><input type="checkbox" id="rz" ${S.consent?"checked":""}><span><a href="/yasal/kvkk" data-legal="kvkk">Aydınlatma metnini</a> okudum; namaz takibim gibi ibadet verilerimin planım için işlenmesine <a href="/yasal/riza" data-legal="riza">açık rıza</a> veriyorum. İbadet verilerin asla reklama kullanılmaz.</span></label><p class="err" id="er"></p>${go("Başlayalım")}${S.paid?"":'<button class="link" id="land">‹ Tanıtıma dön</button>'}`;
  if(k==="cins")h=`<h1>${esc(S.name)}, kadın mısın, erkek mi?</h1><p class="lead">Kılınışı, figürü ve özel gün modunu sana göre ayarlamak için.</p>${opt("g","k",S.gender==="k","👩",optT("Kadın"))}${opt("g","e",S.gender==="e","👨",optT("Erkek"))}${go("Devam",!!S.gender)}${back}`;
  if(k==="konum")h=pendingCity?`<h1>Konumun doğru mu?</h1><p class="lead">Namaz vakitlerin ve kıble buna göre hesaplanacak.</p>${cityCard(pendingCity)}<button class="btn" id="cy">Evet, doğru</button><button class="btn ghost" id="cn">Değiştir</button>${back}`
    :`<h1>Nerede yaşıyorsun?</h1><p class="lead">Vakitlerini ve kıbleni dakikası dakikasına hesaplayacağım.</p><button class="opt" id="geo">📍<span>${optT("Konumumu kullan","En doğru vakitler ve kıble için")}</span></button><p class="small" style="text-align:center;margin:2px 0">ya da</p><select class="inp" id="ct"><option value="">Şehrini listeden seç</option>${CITIES.map(c=>`<option>${c[0]}</option>`).join("")}</select><p class="err" id="er"></p>${back}`;
  if(k==="bilgi")h=`<h1>Namaz kılmayı biliyor musun?</h1><p class="lead">Dürüst cevap ver; yolunu buna göre çizeceğim.</p>${opt("kn","evet",S.know==="evet","✅",optT("Biliyorum","Düzenli kılmak istiyorum"))}${opt("kn","biraz",S.know==="biraz","🤏",optT("Biraz biliyorum","Eksiklerim var"))}${opt("kn","hayir",S.know==="hayir","🌱",optT("Bilmiyorum","Sıfırdan öğrenmek istiyorum"))}
${S.know?`<p class="react">${S.know==="evet"?"Güzel. O zaman öğrenmeye değil, alışkanlığa odaklanacağız.":"Hiç sorun değil. Önce günde 5 dakikalık 14 dersle öğreneceksin, sonra kılmaya başlayacağız."}</p>`:""}${go("Devam",!!S.know)}${back}`;
  if(k==="vakit")h=`<h1>Şu an hangi vakitleri kılıyorsun?</h1><p class="lead">Hiçbiri de olabilir. Kıldıklarınla başlayıp sırayla yenilerini ekleyeceğiz.</p><div class="ob-grid">${PRAY.map(v=>opt("pr",v.k,S.prays.includes(v.k),vIcon(v.k),optT(v.n))).join("")}</div>
<p class="react">${S.prays.length?`${S.prays.length===5?"Maşallah, beş vakti kalıcı hâle getirmeye odaklanacağız.":`${S.prays.map(x=>VN[x].n).join(", ")} ile başlıyoruz; hazır oldukça sıradakini ben önereceğim.`}`:"Akşam namazıyla başlayalım: kısa ve günün sonunda, alışmak için en kolayı."}</p>${go(S.prays.length?"Devam":"Hiçbirini kılmıyorum")}${back}`;
  if(k==="duzen")h=`<h1>Günlerin genelde nasıl geçiyor?</h1><p class="lead">Öğle ve ikindiyi gününün hangi anına yerleştireceğimizi buna göre seçeceğim.</p>${ROUTINES.map(([v,t,s])=>opt("rt",v,S.routine===v,{is:"💼",okul:"🎒",ev:"🏠",vardiya:"🔄"}[v],optT(t,s))).join("")}${go("Devam",!!S.routine)}${back}`;
  if(k==="uyanis")h=`<h1>Sabahları genelde kaçta kalkıyorsun?</h1><p class="lead">Sabah namazı için sana gerçekçi bir alarm saati önereceğim.</p><div class="ob-grid">${WAKES.map(([v,t])=>opt("wk",v,S.wake===v,"⏰",optT(t))).join("")}</div>
${S.wake&&S.city?`<p class="react">${sabahAdvice(S,...ymdNow()).text}</p>`:""}${go("Devam",!!S.wake)}${back}`;
  if(k==="engel")h=`<h1>Seni en çok ne zorluyor?</h1><p class="lead">Birden fazla seçebilirsin. Her biri için ayrı bir strateji koyacağım.</p>${BARRIERS.map(b=>opt("br",b[0],S.barriers.includes(b[0]),`<span style="font-size:22px">${b[2]}</span>`,optT(b[1]))).join("")}${go("Devam",S.barriers.length>0)}${back}`;
  if(k==="neden")h=`<h1>Neden başlamak istiyorsun?</h1><p class="lead">Zor günlerde sana bunu hatırlatacağım.</p><div class="chips">${WHYS2.map(w=>`<button class="chip" data-wy="${esc(w)}" aria-pressed="${S.why===w}">${w}</button>`).join("")}</div><textarea class="inp" id="why" style="min-height:90px;margin-top:6px" placeholder="Ya da kendi cümlenle yaz">${WHYS2.includes(S.why)?"":esc(S.why)}</textarea>${go(S.know==="evet"?"Devam":"Planımı hazırla")}${back}`;
  if(k==="bag"){const fv=firstVakit(S),an=fv==="sabah"?ANCHORS.sabah:ANCHORS.def;
    h=`<h1>${VN[fv].n} namazını neye bağlayalım?</h1><p class="lead">Günlük bir anına bağlanan davranış unutulmaz. ${VN[fv].n} vakti girince ilk ne yapıyorsun?</p>${an.map(a=>opt("ba",a,S.plans[fv]===a,"🔗",optT(a))).join("")}
${S.plans[fv]?`<p class="react">Planın: “${VN[fv].n} vakti girdi → ${S.plans[fv].charAt(0).toLowerCase()+S.plans[fv].slice(1)} kılıyorum.”</p>`:""}${go("Planımı hazırla",!!S.plans[fv])}${back}`}
  const fresh=k!==lastStep||(k==="konum"&&pendingCity!==lastPending);
  app.innerHTML=`<section class="ob${fresh?" ob-in":""}">${bar}${i>2?summary():""}${h}</section>`;lastStep=k;lastPending=pendingCity;
  bind(k,st);
}
const ymdNow=()=>{const n=now();return[n.y,n.m,n.d]};

function bind(k,st){
  const $=id=>document.getElementById(id),next=()=>{const i=st.indexOf(k);S.obk=i<st.length-1?steps()[i+1]:"hazir";save();render();scrollTo(0,0)};
  const pick=(attr,fn)=>app.querySelectorAll(`[data-${attr}]`).forEach(b=>b.addEventListener("click",()=>{fn(b.dataset[attr==="g"?"g":attr]);save();render()}));
  $("bk")?.addEventListener("click",()=>{if(k==="konum"&&pendingCity){pendingCity=null;render();return}const s=steps();S.obk=s[Math.max(0,s.indexOf(k)-1)];save();render();scrollTo(0,0)});
  $("land")?.addEventListener("click",()=>{S.funnel=false;save();render();scrollTo(0,0)});
  if(k==="ad")$("go").addEventListener("click",()=>{const n=$("nm").value.trim();if(!n){$("er").textContent="Adını yaz.";return}if(!$("rz").checked){$("er").textContent="Devam etmek için onay kutusunu işaretle.";return}S.name=n;S.consent={v:LEGAL_UPDATED,at:new Date().toISOString()};track("onboard_start");next()});
  if(k==="konum"&&pendingCity){$("cy").addEventListener("click",()=>{S.city=pendingCity;pendingCity=null;next()});$("cn").addEventListener("click",()=>{pendingCity=null;render()});return}
  if(k==="konum"){$("ct").addEventListener("change",e=>{const c=cityFromList(e.target.value);if(c){pendingCity=c;render();scrollTo(0,0)}});
    $("geo").addEventListener("click",()=>{const er=$("er");if(!navigator.geolocation){er.textContent="Bu cihazda konum yok; listeden seç.";return}er.textContent="Konum alınıyor…";
      navigator.geolocation.getCurrentPosition(p=>{pendingCity=cityFromPosition(p);render();scrollTo(0,0)},()=>er.textContent="Konum izni verilmedi; şehrini listeden seç.",{timeout:10000,enableHighAccuracy:true})});return}
  pick("g",v=>S.gender=v);
  pick("kn",v=>{S.know=v;if(v!=="evet")S.prays=[]});
  pick("pr",v=>S.prays=S.prays.includes(v)?S.prays.filter(x=>x!==v):[...S.prays,v]);
  pick("rt",v=>S.routine=v);pick("wk",v=>S.wake=v);
  pick("br",v=>S.barriers=S.barriers.includes(v)?S.barriers.filter(x=>x!==v):[...S.barriers,v]);
  pick("ba",v=>S.plans[firstVakit(S)]=v);
  app.querySelectorAll("[data-wy]").forEach(b=>b.addEventListener("click",()=>{S.why=b.dataset.wy;save();render()}));
  if(k!=="ad")$("go")?.addEventListener("click",()=>{if(k==="neden"){const w=$("why").value.trim();if(w)S.why=w;if(!S.why)S.why=WHYS2[0]}next()});
}

/* ===== plan hazırlanıyor + kişisel plan ===== */
/** Planı başlatır (ödeme sonrası ya da erişimi olan için). */
export function startPlan(){const t=today(),learn=S.know!=="evet",start=startVakits(S);delete S._rev;S.start=t;S.startMin=now().min;S.mode=learn?"learn":"habit";S.lastCheck=t;
  S.habits=learn?[]:start.map(k=>({k,from:t}));S.started=true;S.funnel=false;S.tab="bugun";save();track("plan_start");pixel("CompleteRegistration");render();scrollTo(0,0)}

export function renderPlanReveal(){
  if(!S._rev){
    // Plan hazırlanırken adımlar sırayla tamamlanır (cihazda "hareketi azalt" açık olsa da süre aynı kalır).
    const learn=S.know!=="evet";
    const items=[`${esc(S.city?.name||"")} için vakitlerin hesaplanıyor`,learn?"14 günlük ders programın hazırlanıyor":`${VN[firstVakit(S)].n} ile başlangıcın ayarlanıyor`,`${S.barriers.length} engeline göre stratejiler seçiliyor`,"Gününe göre öneriler yazılıyor","66 günlük yolun çiziliyor"];
    app.innerHTML=`<div class="loader prep"><div class="sp"></div><h2>${esc(S.name)}, planın hazırlanıyor…</h2><ul class="prep-list">${items.map((t,i)=>`<li data-i="${i}"><span class="pk"></span>${t}</li>`).join("")}</ul></div>`;
    const lis=[...app.querySelectorAll(".prep-list li")];let k=0;
    const step=()=>{if(!app.querySelector(".prep"))return;if(k<lis.length){lis[k].classList.add("on");if(k>0)lis[k-1].classList.add("done");k++;setTimeout(step,800);return}
      lis.at(-1).classList.add("done");setTimeout(()=>{if(!app.querySelector(".prep"))return;S._rev=1;render();app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter")},500)};
    step();return}
  const learn=S.know!=="evet",start=startVakits(S),fv=firstVakit(S),n=now(),ft=firstTime(S,n.y,n.m,n.d,n.min),sa=sabahAdvice(S,n.y,n.m,n.d);
  const bs=S.barriers.length?S.barriers:["motiv"],col=VCOL[fv],prof=planProfile(S);
  const first=learn?`<div class="coach" style="background:${VCOL.step.g};color:${VCOL.step.t}"><span class="tag">İlk adımın · bugün</span><h2>${LEARN[0][2]}</h2><p class="d">5 dakikalık ilk dersin. 14 dersin sonunda (${VN.aksam.n.toLowerCase()} namazıyla) kılmaya başlıyorsun.</p></div>`
    :`<div class="coach" style="background:${col.g};color:${col.t}"><span class="ic">${vIcon(fv)}</span><span class="tag">İlk adımın · ${ft.when.toLowerCase()}</span><h2>${VN[fv].n} · ${ft.time}</h2><p class="d">${S.plans[fv]?`Planın: ${S.plans[fv].charAt(0).toLowerCase()+S.plans[fv].slice(1)} kılıyorsun.`:"Vakit girince ilk 10 dakikada kıl."}${start.length>1?` Sonra ${start.slice(1).map(x=>VN[x].n).join(", ")}.`:""}</p></div>`;
  const road=roadmap(S).map(r=>`<li><span class="rw">${r.to?`${r.w}–${r.to}. hafta`:`${r.w}. hafta`}</span><span>${r.kind==="learn"?"📚 Günde bir ders: abdest, hareketler, dualar":r.kind==="start"?`${r.ks.map(x=>vIcon(x)).join("")} ${r.ks.map(x=>VN[x].n).join(", ")} ile başlangıç`:`${vIcon(r.k)} ${VN[r.k].n} eklenir`}</span></li>`).join("");
  const ps=pushState();
  const notif=pushOn()?`<div class="pitem"><span class="e">🔔</span><span><b>Bildirimler açık</b><span>Vakit girince ve çıkmadan önce haber vereceğim.</span></span></div>`
    :ps==="ok"?`<p>Vakit girince ve çıkmadan önce haber vereyim; uygulama kapalıyken de gelir. Gece 23:00–06:00 arası sessiz.</p><button class="btn ghost" id="pon" style="margin-top:10px">🔔 Bildirimleri aç</button>`
    :ps==="install"?`<p>iPhone’da bildirim gelmesi için Sebat’ı önce ana ekrana eklemen gerekiyor. Ekledikten sonra Profil › Hatırlatmalar’dan açabilirsin.</p><button class="btn ghost" id="pinst" style="margin-top:10px">Ana ekrana nasıl eklenir?</button>`
    :ps==="denied"?`<p class="small">Bildirim izni kapalı. Telefon ayarlarından Sebat’a izin verirsen vakitleri haber verebilirim.</p>`:`<p class="small">Bu tarayıcı bildirimleri desteklemiyor. Uygulama açıkken vakit girince zil çalar.</p>`;
  app.innerHTML=`<section class="plan" style="padding-top:8px">
<div class="planhero"><p class="small" style="font-weight:800">${esc(S.name)}, planın hazır</p><span class="ptype">${prof.label?`${prof.label} · `:""}${prof.name}</span><h1>${prof.title}</h1><p style="margin-top:6px">${learn?"İki hafta boyunca günde 5 dakikalık derslerle namazı öğreneceksin. Sonra akşamla başlayıp vakitleri sırayla ekleyeceğiz.":`${start.map(x=>VN[x].n).join(", ")} ile başlıyorsun. Her hafta birlikte bakacağız; hazır olduğunda sıradaki vakti ekleyeceğiz.`}</p></div>
<div class="card focus3"><p class="pt">Bu planın odağı <small>sana özel</small></p>${prof.focus.map(f=>`<div class="pitem"><span class="e">${f[0]}</span><span><b>${f[1]}</b><span>${f[2]}</span></span></div>`).join("")}</div>
${first}
<div class="card" style="margin-top:12px"><p class="pt">Yolun <small>tahmini</small></p><ol class="road">${road}</ol><p class="small" style="margin-top:8px">Yeni vakit, haftalık değerlendirmede “kendiliğinden geliyor” dediğinde eklenir; acele yok.</p></div>
<div class="card" style="margin-top:12px"><p class="pt">Senin gününe göre</p>
<div class="pitem"><span class="e">${{is:"💼",okul:"🎒",ev:"🏠",vardiya:"🔄"}[S.routine]||"🗓️"}</span><span><b>Öğle ve ikindi</b><span>${routineTip(S)}</span></span></div>
<div class="pitem"><span class="e">⏰</span><span><b>Sabah${sa.inWindow?"":" alarmı: "+sa.alarm}</b><span>${sa.text}</span></span></div></div>
<div class="card" style="margin-top:12px"><p class="pt">Engellerine karşı</p>${bs.map(b=>{const x=BARRIERS.find(y=>y[0]===b);return `<div class="pitem"><span class="e">${x[2]}</span><span><b>${x[1]}</b><span>${STRAT[b]}</span></span></div>`}).join("")}</div>
<div class="card" style="margin-top:12px"><p class="pt">Hatırlatmalar</p>${notif}</div>
<div class="card" style="margin-top:12px"><p class="pt">66 günlük yol</p><div class="phases">${PHASE4.map((x,i)=>`<div class="ph ${i===0?"now":""}"><span class="dot">${i+1}</span><span><b>${x.n} · gün ${x.f}–${x.t}</b><span>${x.d}</span></span></div>`).join("")}</div></div>
<div class="card" style="margin-top:12px"><p class="pt">Neden başladın</p><p style="font-size:18px;margin-top:4px">“${esc(S.why)}”</p></div>
<button class="btn" id="go" style="margin:18px 0 8px">${ico("tik")}Planımı başlat${S.paid?"":` · ${CONFIG.PRICE}`}</button>${S.paid?"":`<p class="small" style="text-align:center;margin:-2px 0 10px">Tek seferlik ödeme · abonelik yok · ${CONFIG.REFUND_DAYS} gün iade</p>`}<button class="link" id="bk" style="margin-bottom:24px">‹ Cevaplarımı düzenle</button></section>`;
  const $=id=>document.getElementById(id);
  $("pon")?.addEventListener("click",async e=>{e.currentTarget.disabled=true;try{await enablePush();toast("Bildirimler açık.")}catch(err){toast(String(err?.message)==="denied"?"İzin verilmedi; sonra Profil’den açabilirsin.":"Bildirimler açılamadı; sonra Profil’den tekrar dene.")}render()});
  $("pinst")?.addEventListener("click",openInstall);
  $("bk").addEventListener("click",()=>{delete S._rev;S.obk=steps().at(-1);save();render();scrollTo(0,0)});
  $("go").addEventListener("click",()=>{if(S.paid)return startPlan();
    const sum=`<p class="co-pn">${esc(S.name)} için · ${prof.name}</p>`+(learn?`<p class="co-plan">📚 Önce 14 günlük dersler, sonra ${VN.aksam.n} ile başlangıç</p>`:`<p class="co-plan">${start.map(k=>vIcon(k)).join("")} ${start.map(k=>VN[k].n).join(", ")} ile başlıyorsun</p>`);
    openCheckout({summary:sum,onPaid:startPlan})});
}
