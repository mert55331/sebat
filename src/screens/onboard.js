// Kurulum: seni tanıyan sorular → plan hazırlanıyor → kişisel plan (ilk adım, yol, düzenine göre öneriler, bildirimler).
// Sorular cevaplara göre değişir (namazı bilmeyene "hangi vakitleri kılıyorsun" sorulmaz). Üstteki şerit, plan
// cevaplarla şekillendikçe dolar. Plan hesabı: lib/plan.js
import {ANCHORS,BARRIERS,STRAT,WHYS2,LEARN} from "../content/coach.js";
import {CITIES,PRAY,VN,VCOL} from "../content/vakit.js";
import {qiblaBearing,dirName} from "../lib/qibla.js";
import {ROUTINES,WAKES,planProfile,startVakits,firstVakit,roadmap,sabahAdvice,routineTip,firstTime} from "../lib/plan.js";
import {now,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {cityCard,cityFromList,cityFromPosition} from "../ui/location.js";
import {LEGAL_UPDATED} from "../content/legal.js";
import {track} from "../lib/track.js";
import {pixel} from "../ui/pixel.js";
import {openCheckout,payReady} from "../ui/checkout.js";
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
  return c.length?`<div class="plan-strip" aria-label="Analizin şekilleniyor"><span class="ps-l">Analizin</span>${c.map(x=>`<span class="ps-c">${x}</span>`).join("")}</div>`:""}

export function renderOnboard(){
  if(S.obk==="hazir")return renderPlanReveal();
  const st=steps(),k=cur(),i=st.indexOf(k),back=i>0?'<button class="link" id="bk">‹ Geri</button>':"";
  const bar=`<div class="ob-bar"><i style="width:${Math.round((i+1)/(st.length+1)*100)}%"></i></div>`;
  const go=(label="Devam",ok=true)=>`<button class="btn" id="go" ${ok?"":"disabled"}>${label}</button>`;
  let h="";
  if(k==="ad")h=`<h1>Selam! Ücretsiz analizine başlayalım 🌱</h1><p class="lead">Birkaç kısa soruyla namazda nerede olduğunu ve seni neyin zorladığını analiz edeceğim; sonucuna göre sana özel 66 günlük plan hazırlanacak. Yaklaşık 1 dakika.</p><input class="inp" id="nm" placeholder="Adın" value="${esc(S.name)}" autocomplete="given-name"><label class="consent"><input type="checkbox" id="rz" ${S.consent?"checked":""}><span><a href="/yasal/kvkk" data-legal="kvkk">Aydınlatma metnini</a> okudum; namaz takibim gibi ibadet verilerimin planım için işlenmesine <a href="/yasal/riza" data-legal="riza">açık rıza</a> veriyorum. İbadet verilerin asla reklama kullanılmaz.</span></label><p class="err" id="er"></p>${go("Başlayalım")}${S.paid?"":'<button class="link" id="land">‹ Tanıtıma dön</button>'}`;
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

/** Ödeme sonrası açılan plan detayları: gün düzeni, sabah, engellere karşı stratejiler (Yolum'da da gösterilir). */
export function planDetailsHTML(a=S){const n=now(),sa=sabahAdvice(a,n.y,n.m,n.d),bs=a.barriers?.length?a.barriers:["motiv"];
  return `<div class="pitem"><span class="e">${{is:"💼",okul:"🎒",ev:"🏠",vardiya:"🔄"}[a.routine]||"🗓️"}</span><span><b>Öğle ve ikindi</b><span>${routineTip(a)}</span></span></div>
<div class="pitem"><span class="e">⏰</span><span><b>Sabah${sa.inWindow?"":" alarmı: "+sa.alarm}</b><span>${sa.text}</span></span></div>
${bs.map(b=>{const x=BARRIERS.find(y=>y[0]===b);return x?`<div class="pitem"><span class="e">${x[2]}</span><span><b>${x[1]}</b><span>${STRAT[b]}</span></span></div>`:""}).join("")}`}

export function renderPlanReveal(){
  const learn=S.know!=="evet",start=startVakits(S),fv=firstVakit(S),n=now(),ft=firstTime(S,n.y,n.m,n.d,n.min),sa=sabahAdvice(S,n.y,n.m,n.d);
  const bs=S.barriers.length?S.barriers:["motiv"],col=VCOL[fv],prof=planProfile(S),qb=Math.round(qiblaBearing(S.city.lat,S.city.lng));
  if(!S._rev){
    // Plan hazırlanırken her adım kişinin cevaplarından çıkan sonucu gösterir (süre "hareketi azalt"tan bağımsız).
    const R=ROUTINES.find(r=>r[0]===S.routine),W=WAKES.find(w=>w[0]===S.wake);
    const items=[
      [`${esc(S.city?.name||"")} için 66 günün namaz vakitleri`,"330 vakit hesaplandı"],
      ["Kıble yönün",`${qb}° · ${dirName(qb)}`],
      learn?["Öğrenme programın","14 ders · abdestten namaza"]:["Başlangıç vaktin",`${VN[fv].n} · ${ft.when.toLowerCase()} ${ft.time}`],
      ["Gün düzenine göre öğle ve ikindi",R?R[1]:"Sana göre"],
      ["Kalkış saatine göre sabah planı",W?`${W[1].split("–")[0]} kalkış · ${sa.inWindow?"vakit içinde":"alarm önerisi"}`:"Hazır"],
      [`${bs.length} engelin için stratejiler`,bs.map(b=>BARRIERS.find(x=>x[0]===b)?.[2]||"").join(" ")],
      ["66 günlük yolun",`4 aşama · ${roadmap(S).length} adım`],
      ["Hatırlatma saatlerin","vakit girince + çıkmadan önce"]];
    app.innerHTML=`<div class="loader prep"><div class="sp"></div><h2>${esc(S.name)}, analizin yapılıyor…</h2><p class="small prep-type">${prof.name}</p>
<div class="prep-bar"><i id="pb"></i></div><ul class="prep-list">${items.map(([t,r],i)=>`<li data-i="${i}"><span class="pk"></span><span class="pt2">${t}<em>${r}</em></span></li>`).join("")}</ul></div>`;
    const lis=[...app.querySelectorAll(".prep-list li")],pb=app.querySelector("#pb");let k=0;
    const step=()=>{if(!app.querySelector(".prep"))return;pb.style.width=Math.round(k/lis.length*100)+"%";
      if(k<lis.length){lis[k].classList.add("on");if(k>0)lis[k-1].classList.add("done");k++;setTimeout(step,k<3?750:650);return}
      lis.at(-1).classList.add("done");setTimeout(()=>{if(!app.querySelector(".prep"))return;S._rev=1;render();app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter")},700)};
    step();return}
  const first=learn?`<div class="coach" style="background:${VCOL.step.g};color:${VCOL.step.t}"><span class="tag">İlk adımın · bugün</span><h2>${LEARN[0][2]}</h2><p class="d">5 dakikalık ilk dersin. 14 dersin sonunda (${VN.aksam.n.toLowerCase()} namazıyla) kılmaya başlıyorsun.</p></div>`
    :`<div class="coach" style="background:${col.g};color:${col.t}"><span class="ic">${vIcon(fv)}</span><span class="tag">İlk adımın · ${ft.when.toLowerCase()}</span><h2>${VN[fv].n} · ${ft.time}</h2><p class="d">${start.length>1?`Sonra ${start.slice(1).map(x=>VN[x].n).join(", ")}. `:""}Diğer vakitler sen hazır oldukça eklenecek.</p></div>`;
  const road=roadmap(S).map(r=>`<li><span class="rw">${r.to?`${r.w}–${r.to}. hafta`:`${r.w}. hafta`}</span><span>${r.kind==="learn"?"📚 Günde bir ders: abdest, hareketler, dualar":r.kind==="start"?`${r.ks.map(x=>vIcon(x)).join("")} ${r.ks.map(x=>VN[x].n).join(", ")} ile başlangıç`:`${vIcon(r.k)} ${VN[r.k].n} eklenir`}</span></li>`).join("");
  const lock=`<span class="lk">${ico("kilit")}</span>`;
  const inside=[
    ["🗓️",`${{is:"İş",okul:"Okul",ev:"Ev",vardiya:"Vardiya"}[S.routine]||"Gün"} düzenine göre öğle–ikindi planı`,routineTip(S)],
    ["⏰",sa.inWindow?"Kalkış saatine göre sabah planı":`Sabah için alarm saatin: ${sa.alarm}`,sa.text],
    ["🛡️",`${bs.length} engelin için özel strateji`,bs.map(b=>STRAT[b]).join(" ")]];
  const perks=[["📚","14 ders, hareket animasyonları, hafız sesi"],["🔔","Vakit girince ve çıkmadan önce bildirim"],["📈","Her hafta değerlendirme ve yeni vakit önerisi"],["🧭","Kıble, zikirmatik, kaza takibi, Kur’an dinle"]];
  const perDay=(parseFloat(String(CONFIG.PRICE).replace(",","."))/66).toFixed(1).replace(".",",");
  app.innerHTML=`<section class="plan" style="padding-top:8px">
<div class="card analysis"><p class="pt">${esc(S.name)}, analizin tamam <small>ücretsiz</small></p>
<div class="an-row"><span>Başlangıç noktan</span><b>${learn?(S.know==="hayir"?"Namazı öğrenmeye ihtiyacın var":"Bildiklerini tazelemen gerek"):start.length?`${(S.prays||[]).length} vakit kılıyorsun`:"Henüz düzenli kılmıyorsun"}</b></div>
<div class="an-row"><span>Seni en çok zorlayan</span><b>${BARRIERS.find(x=>x[0]===bs[0])?.[1]||"Motivasyon"}</b></div>
<div class="an-row"><span>Günün</span><b>${ROUTINES.find(r=>r[0]===S.routine)?.[1]||"—"} · ${WAKES.find(w=>w[0]===S.wake)?.[1].split("–")[0]||""} kalkış</b></div>
<div class="an-row"><span>Sana uygun yol</span><b>${prof.name}</b></div></div>
<div class="planhero" style="margin-top:12px"><p class="small" style="font-weight:600">Sana özel planın hazır</p><span class="ptype">${prof.label?`${prof.label} · `:""}${prof.name}</span><h1>${prof.title}</h1>
<p style="margin-top:6px">${learn?"İki hafta günde 5 dakikalık derslerle namazı öğreneceksin, sonra akşamla başlayıp vakitleri sırayla ekleyeceğiz.":`${start.map(x=>VN[x].n).join(", ")} ile başlıyorsun; hazır oldukça sıradaki vakti birlikte ekleyeceğiz.`}</p>
<div class="fchips">${prof.focus.map(f=>`<span>${f[0]} ${f[1]}</span>`).join("")}</div></div>
${first}
<div class="card" style="margin-top:12px"><p class="pt">Planında seni bekleyenler <small>sana özel</small></p>
${inside.map(([e,t,d])=>`<div class="pitem${S.paid?"":" locked"}"><span class="e">${e}</span><span><b>${t}</b><span class="blur" aria-hidden="${!S.paid}">${S.paid?d:d.slice(0,90)}</span></span>${S.paid?"":lock}</div>`).join("")}
<div class="perks">${perks.map(([e,t])=>`<div><span>${e}</span>${t}</div>`).join("")}</div></div>
<div class="card" style="margin-top:12px"><p class="pt">Yolun <small>66 gün</small></p><ol class="road">${road}</ol></div>
<div class="card why2" style="margin-top:12px"><p class="pt">Neden işe yarar?</p>
<p><b>66 gün.</b> Bir araştırmada yeni bir davranışın otomatikleşmesi ortalama 66 gün sürdü (kişiden kişiye çok değişiyor); yolun bu yüzden 66 gün ve bir günü kaçırmak ilerlemeni silmez.</p>
<p><b>Küçük başlangıç.</b> Beş vakti birden değil, birer birer: her yeni vakit, öncekiler oturunca gelir.</p>
<p><b>Önceden kurulan plan.</b> “Eve girince kılarım” gibi net bir plan niyeti davranışa çevirmeyi kolaylaştırır; her vakit için birlikte kuracağız.</p><p class="small"><a href="/yasal/yaklasim" data-legal="yaklasim">Kaynaklar ve yaklaşımımız ›</a></p></div>
<div class="card" style="margin-top:12px;text-align:center"><p class="small" style="margin:0">Bu yolu</p><p style="font-size:20px;font-weight:700;margin:2px 0 0">“${esc(S.why)}”</p><p class="small" style="margin:2px 0 0">için başlatıyorsun.</p></div>
${S.paid?"":`<div class="pricebox"><p class="pb-p">${CONFIG.PRICE}<small>tek seferlik</small></p><p class="pb-d">günde yaklaşık ${perDay} TL · abonelik yok</p><ul><li>${CONFIG.REFUND_DAYS} gün içinde koşulsuz iade</li><li>Telefon değişse de erişimin sürer (2 cihaz)</li><li>Kart bilgin bize ulaşmaz, güvenli ödeme</li></ul><p class="pb-note" id="paynote" hidden></p></div>`}
<button class="btn" id="go" style="margin:14px 0 8px">${ico("tik")}Planımı başlat${S.paid?"":` · ${CONFIG.PRICE}`}</button><button class="link" id="bk" style="margin-bottom:24px">‹ Cevaplarımı düzenle</button></section>`;
  const $=id=>document.getElementById(id);
  if(!S.paid)payReady().then(ok=>{const n=$("paynote");if(n&&!ok){n.hidden=false;n.textContent="Online ödeme altyapımızın kurulumu sürüyor; satış açılınca haber verebiliriz."}});
  $("bk").addEventListener("click",()=>{delete S._rev;S.obk=steps().at(-1);save();render();scrollTo(0,0)});
  $("go").addEventListener("click",()=>{if(S.paid)return startPlan();
    const sum=`<p class="co-pn">${esc(S.name)} için · ${prof.name}</p>`+(learn?`<p class="co-plan">📚 Önce 14 günlük dersler, sonra ${VN.aksam.n} ile başlangıç</p>`:`<p class="co-plan">${start.map(k=>vIcon(k)).join("")} ${start.map(k=>VN[k].n).join(", ")} ile başlıyorsun</p>`);
    openCheckout({summary:sum,onPaid:startPlan})});
}
