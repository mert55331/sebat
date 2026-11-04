import {BARRIERS,PHASE4,STRAT,WHYS2} from "../content/coach.js";
import {CITIES,PRAY,VN} from "../content/vakit.js";
import {now,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon} from "../ui/icons.js";
import {cityCard,cityFromList,cityFromPosition} from "../ui/location.js";

let lastOb=0,pendingCity=null,lastPending=null;   // 3. soruda onay bekleyen konum
export function renderOnboard(){
  const N=8,dots=`<div class="dots">${Array.from({length:N},(_,i)=>`<i class="${S.ob>i?"on":""}"></i>`).join("")}</div>`,back=S.ob>1&&S.ob<8?'<button class="link" id="bk">‹ Geri</button>':"";
  const nx=()=>{S.ob++;save();render();scrollTo(0,0)};let h="";
  if(S.ob===1)h=`<h1>Hoş geldin 🌱</h1><p class="lead">Birkaç soruyla seni tanıyıp sana özel 66 günlük bir plan hazırlayacağım.</p><input class="inp" id="nm" placeholder="Adın" value="${esc(S.name)}" autocomplete="given-name"><p class="err" id="er"></p><button class="btn" id="go">Başlayalım</button>`;
  // Seçenekler önce işaretlenir (değiştirilebilir), "Devam" ile ilerlenir.
  const sel=(attr,val,cur,inner)=>`<button class="opt" data-${attr}="${val}" aria-pressed="${cur===val}">${inner}<span class="ck" aria-hidden="true"></span></button>`;
  if(S.ob===2)h=`<h1>Kadın mısın, erkek mi?</h1><p class="lead">Kılınışı sana doğru göstermek için.</p>${sel("g","k",S.gender,"<span>👩 Kadın</span>")}${sel("g","e",S.gender,"<span>👨 Erkek</span>")}<button class="btn" id="go" ${S.gender?"":"disabled"}>Devam</button>${back}`;
  if(S.ob===3)h=pendingCity?`<h1>Konumun doğru mu?</h1><p class="lead">Namaz vakitlerin ve kıble buna göre hesaplanacak.</p>${cityCard(pendingCity)}<button class="btn" id="cy">Evet, doğru</button><button class="btn ghost" id="cn">Değiştir</button>${back}`
    :`<h1>Hangi şehirdesin?</h1><p class="lead">Namaz vakitleri ve kıble için.</p><button class="opt" id="geo">📍<span>Konumumu kullan<span class="s">En doğru vakitler ve kıble için</span></span></button><p class="small" style="text-align:center;margin:2px 0">ya da</p><select class="inp" id="ct"><option value="">Şehrini listeden seç</option>${CITIES.map(c=>`<option ${S.city&&!S.city.precise&&S.city.name===c[0]?"selected":""}>${c[0]}</option>`).join("")}</select><p class="err" id="er"></p>${back}`;
  if(S.ob===4)h=`<h1>Namaz kılmayı biliyor musun?</h1>${sel("kn","evet",S.know,"✅<span>Biliyorum<span class=\"s\">Kılmayı biliyorum, düzenli kılmak istiyorum</span></span>")}${sel("kn","biraz",S.know,"🤏<span>Biraz biliyorum<span class=\"s\">Eksiklerim var</span></span>")}${sel("kn","hayir",S.know,"🌱<span>Bilmiyorum<span class=\"s\">Sıfırdan öğrenmek istiyorum</span></span>")}<button class="btn" id="go" ${S.know?"":"disabled"}>Devam</button>${back}`;
  if(S.ob===5)h=`<h1>Şu an hangi vakitleri kılıyorsun?</h1><p class="lead">Hiçbiri de olabilir, sorun değil.</p><div style="display:grid;gap:8px">${PRAY.map(v=>`<button class="opt" data-pr="${v.k}" aria-pressed="${S.prays.includes(v.k)}">${vIcon(v.k)}<span>${v.n}</span></button>`).join("")}</div><button class="btn" id="go">${S.prays.length?"Devam":"Hiçbirini kılmıyorum"}</button>${back}`;
  if(S.ob===6)h=`<h1>Seni en çok ne zorluyor?</h1><p class="lead">Birden fazla seçebilirsin. Planını buna göre kuracağım.</p><div style="display:grid;gap:8px">${BARRIERS.map(b=>`<button class="opt" data-br="${b[0]}" aria-pressed="${S.barriers.includes(b[0])}"><span style="font-size:24px">${b[2]}</span><span>${b[1]}</span></button>`).join("")}</div><button class="btn" id="go" ${S.barriers.length?"":"disabled"}>Devam</button>${back}`;
  if(S.ob===7)h=`<h1>Neden başlamak istiyorsun?</h1><p class="lead">Zor günlerde bunu sana hatırlatacağım.</p><div class="chips">${WHYS2.map(w=>`<button class="chip" data-wy="${esc(w)}" aria-pressed="${S.why===w}">${w}</button>`).join("")}</div><textarea class="inp" id="why" style="min-height:90px;margin-top:6px" placeholder="Ya da kendi cümlenle yaz">${WHYS2.includes(S.why)?"":esc(S.why)}</textarea><button class="btn" id="go">Planımı hazırla</button>${back}`;
  if(S.ob===8)return renderPlanReveal();
  // Soru değişince içerik kayarak gelir; aynı sorudaki seçimlerde (yeniden çizimde) gelmez.
  app.innerHTML=`<section class="ob${S.ob!==lastOb||(S.ob===3&&pendingCity!==lastPending)?" ob-in":""}">${dots}${h}</section>`;lastOb=S.ob;lastPending=pendingCity;
  document.getElementById("bk")?.addEventListener("click",()=>{if(S.ob===3&&pendingCity){pendingCity=null;render();return}S.ob=S.ob===6&&S.know!=="evet"?4:S.ob-1;save();render()});
  if(S.ob===1)document.getElementById("go").addEventListener("click",()=>{const n=document.getElementById("nm").value.trim();if(!n)return document.getElementById("er").textContent="Adını yaz.";S.name=n;nx()});
  app.querySelectorAll("[data-g]").forEach(b=>b.addEventListener("click",()=>{S.gender=b.dataset.g;save();render()}));
  if(S.ob===2)document.getElementById("go").addEventListener("click",nx);
  if(S.ob===3&&pendingCity){
    document.getElementById("cy").addEventListener("click",()=>{S.city=pendingCity;pendingCity=null;nx()});
    document.getElementById("cn").addEventListener("click",()=>{pendingCity=null;render()});
  }else if(S.ob===3){
    document.getElementById("ct").addEventListener("change",e=>{const c=cityFromList(e.target.value);if(c){pendingCity=c;render();scrollTo(0,0)}});
    document.getElementById("geo").addEventListener("click",()=>{const er=document.getElementById("er");if(!navigator.geolocation)return er.textContent="Bu cihazda konum yok; listeden seç.";er.textContent="Konum alınıyor…";
      navigator.geolocation.getCurrentPosition(p=>{pendingCity=cityFromPosition(p);render();scrollTo(0,0)},()=>er.textContent="Konum izni verilmedi; şehrini listeden seç.",{timeout:10000,enableHighAccuracy:true})})}
  app.querySelectorAll("[data-kn]").forEach(b=>b.addEventListener("click",()=>{S.know=b.dataset.kn;save();render()}));
  if(S.ob===4)document.getElementById("go").addEventListener("click",()=>{if(S.know!=="evet")S.prays=[];S.ob=S.know==="evet"?5:6;save();render();scrollTo(0,0)});
  app.querySelectorAll("[data-pr]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.pr;S.prays=S.prays.includes(k)?S.prays.filter(x=>x!==k):[...S.prays,k];save();render()}));
  if(S.ob===5)document.getElementById("go").addEventListener("click",nx);
  app.querySelectorAll("[data-br]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.br;S.barriers=S.barriers.includes(k)?S.barriers.filter(x=>x!==k):[...S.barriers,k];save();render()}));
  if(S.ob===6)document.getElementById("go").addEventListener("click",nx);
  app.querySelectorAll("[data-wy]").forEach(b=>b.addEventListener("click",()=>{S.why=b.dataset.wy;save();render()}));
  if(S.ob===7)document.getElementById("go").addEventListener("click",()=>{const w=document.getElementById("why").value.trim();if(w)S.why=w;if(!S.why)S.why=WHYS2[0];nx()});
}
function planFor(){const learn=S.know!=="evet";const start=learn?[]:(S.prays.length?S.prays:["aksam"]);return{learn,start}}
export function renderPlanReveal(){
  if(!S._rev){
    // Plan hazırlanırken adımlar sırayla tamamlanır (cihazda "hareketi azalt" açık olsa da süre aynı kalır).
    const bs=S.barriers.length,learn=S.know!=="evet";
    const items=["Cevapların inceleniyor",bs?`${bs} engeline göre stratejiler seçiliyor`:"Sana uygun stratejiler seçiliyor",learn?"14 günlük ders programın hazırlanıyor":"Başlangıç vakitlerin belirleniyor","66 günlük yolun çiziliyor"];
    app.innerHTML=`<div class="loader prep"><div class="sp"></div><h2>Planın hazırlanıyor…</h2><ul class="prep-list">${items.map((t,i)=>`<li data-i="${i}"><span class="pk"></span>${t}</li>`).join("")}</ul></div>`;
    const lis=[...app.querySelectorAll(".prep-list li")];let k=0;
    const step=()=>{if(!app.querySelector(".prep"))return;if(k<lis.length){lis[k].classList.add("on");if(k>0)lis[k-1].classList.add("done");k++;setTimeout(step,850);return}
      lis.at(-1).classList.add("done");setTimeout(()=>{if(!app.querySelector(".prep"))return;S._rev=1;render();app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter")},500)};
    step();return}
  const p=planFor(),bs=S.barriers.length?S.barriers:["motiv"];
  app.innerHTML=`<section style="padding-top:8px"><div class="planhero"><p class="small" style="font-weight:800">${esc(S.name)}, senin planın</p><h1>${p.learn?"Önce öğren, sonra alışkanlık kur":p.start.length===5?"Beş vakti kalıcı hâle getir":"Küçük başla, sağlam ilerle"}</h1><p style="margin-top:6px">${p.learn?"İlk 14 gün günde 5 dakikalık derslerle namazı öğreneceksin. Sonra ilk vaktinle başlayacağız.":`${p.start.map(k=>VN[k].n).join(", ")} ile başlıyorsun. Hazır oldukça yeni vakitleri ben önereceğim.`}</p></div>
<div class="card"><p style="font-weight:900;margin-bottom:4px">Engellerine karşı</p>${bs.map(b=>{const x=BARRIERS.find(y=>y[0]===b);return `<div class="pitem"><span class="e">${x[2]}</span><span><b>${x[1]}</b><span>${STRAT[b]}</span></span></div>`}).join("")}</div>
<div class="card" style="margin-top:12px"><p style="font-weight:900;margin-bottom:10px">66 günlük yolun</p><div class="phases">${PHASE4.map((x,i)=>`<div class="ph ${i===0?"now":""}"><span class="dot">${i+1}</span><span><b>${x.n} · gün ${x.f}–${x.t}</b><span>${x.d}</span></span></div>`).join("")}</div></div>
<div class="card" style="margin-top:12px"><p style="font-weight:900">Neden başladın</p><p style="font-size:18px;margin-top:4px">“${esc(S.why)}”</p></div>
<button class="btn" id="go" style="margin:18px 0 30px">Planımı başlat</button></section>`;
  document.getElementById("go").addEventListener("click",()=>{const t=today();delete S._rev;S.start=t;S.startMin=now().min;S.mode=p.learn?"learn":"habit";S.lastCheck=t;S.habits=p.learn?[]:p.start.map(k=>({k,from:t}));S.started=true;S.tab="bugun";save();render();scrollTo(0,0)});
}
