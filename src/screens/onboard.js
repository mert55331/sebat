import {BARRIERS,PHASE4,STRAT,WHYS2} from "../content/coach.js";
import {CITIES,PRAY,VN} from "../content/vakit.js";
import {now,today} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {app,esc,render} from "../ui/dom.js";
import {vIcon} from "../ui/icons.js";

let lastOb=0;
export function renderOnboard(){
  const N=8,dots=`<div class="dots">${Array.from({length:N},(_,i)=>`<i class="${S.ob>i?"on":""}"></i>`).join("")}</div>`,back=S.ob>1&&S.ob<8?'<button class="link" id="bk">‹ Geri</button>':"";
  const nx=()=>{S.ob++;save();render();scrollTo(0,0)};let h="";
  if(S.ob===1)h=`<h1>Hoş geldin 🌱</h1><p class="lead">Birkaç soruyla seni tanıyıp sana özel 66 günlük bir plan hazırlayacağım.</p><input class="inp" id="nm" placeholder="Adın" value="${esc(S.name)}" autocomplete="given-name"><p class="err" id="er"></p><button class="btn" id="go">Başlayalım</button>`;
  if(S.ob===2)h=`<h1>Kadın mısın, erkek mi?</h1><p class="lead">Kılınışı sana doğru göstermek için.</p><button class="opt" data-g="k">👩 Kadın</button><button class="opt" data-g="e">👨 Erkek</button>${back}`;
  if(S.ob===3)h=`<h1>Hangi şehirdesin?</h1><p class="lead">Namaz vakitleri ve kıble için.</p><select class="inp" id="ct"><option value="">Şehrini seç</option>${CITIES.map(c=>`<option>${c[0]}</option>`).join("")}</select><button class="opt" id="geo">📍 Konumumu kullan</button><p class="err" id="er"></p>${back}`;
  if(S.ob===4)h=`<h1>Namaz kılmayı biliyor musun?</h1><button class="opt" data-kn="evet">✅<span>Biliyorum<span class="s">Kılmayı biliyorum, düzenli kılmak istiyorum</span></span></button><button class="opt" data-kn="biraz">🤏<span>Biraz biliyorum<span class="s">Eksiklerim var</span></span></button><button class="opt" data-kn="hayir">🌱<span>Bilmiyorum<span class="s">Sıfırdan öğrenmek istiyorum</span></span></button>${back}`;
  if(S.ob===5)h=`<h1>Şu an hangi vakitleri kılıyorsun?</h1><p class="lead">Hiçbiri de olabilir, sorun değil.</p><div style="display:grid;gap:8px">${PRAY.map(v=>`<button class="opt" data-pr="${v.k}" aria-pressed="${S.prays.includes(v.k)}">${vIcon(v.k)}<span>${v.n}</span></button>`).join("")}</div><button class="btn" id="go">${S.prays.length?"Devam":"Hiçbirini kılmıyorum"}</button>${back}`;
  if(S.ob===6)h=`<h1>Seni en çok ne zorluyor?</h1><p class="lead">Birden fazla seçebilirsin. Planını buna göre kuracağım.</p><div style="display:grid;gap:8px">${BARRIERS.map(b=>`<button class="opt" data-br="${b[0]}" aria-pressed="${S.barriers.includes(b[0])}"><span style="font-size:24px">${b[2]}</span><span>${b[1]}</span></button>`).join("")}</div><button class="btn" id="go" ${S.barriers.length?"":"disabled"}>Devam</button>${back}`;
  if(S.ob===7)h=`<h1>Neden başlamak istiyorsun?</h1><p class="lead">Zor günlerde bunu sana hatırlatacağım.</p><div class="chips">${WHYS2.map(w=>`<button class="chip" data-wy="${esc(w)}" aria-pressed="${S.why===w}">${w}</button>`).join("")}</div><textarea class="inp" id="why" style="min-height:90px;margin-top:6px" placeholder="Ya da kendi cümlenle yaz">${WHYS2.includes(S.why)?"":esc(S.why)}</textarea><button class="btn" id="go">Planımı hazırla</button>${back}`;
  if(S.ob===8)return renderPlanReveal();
  // Soru değişince içerik kayarak gelir; aynı sorudaki seçimlerde (yeniden çizimde) gelmez.
  app.innerHTML=`<section class="ob${S.ob!==lastOb?" ob-in":""}">${dots}${h}</section>`;lastOb=S.ob;
  document.getElementById("bk")?.addEventListener("click",()=>{S.ob--;save();render()});
  if(S.ob===1)document.getElementById("go").addEventListener("click",()=>{const n=document.getElementById("nm").value.trim();if(!n)return document.getElementById("er").textContent="Adını yaz.";S.name=n;nx()});
  app.querySelectorAll("[data-g]").forEach(b=>b.addEventListener("click",()=>{S.gender=b.dataset.g;nx()}));
  if(S.ob===3){document.getElementById("ct").addEventListener("change",e=>{const c=CITIES.find(x=>x[0]===e.target.value);if(c){S.city={name:c[0],lat:c[1],lng:c[2],tz:3};nx()}});
    document.getElementById("geo").addEventListener("click",()=>{const er=document.getElementById("er");if(!navigator.geolocation)return er.textContent="Listeden seç.";er.textContent="Konum alınıyor…";
      navigator.geolocation.getCurrentPosition(p=>{S.city={name:"Konumun",lat:p.coords.latitude,lng:p.coords.longitude,tz:-new Date().getTimezoneOffset()/60};nx()},()=>er.textContent="Konum izni yok, listeden seç.",{timeout:8000})})}
  app.querySelectorAll("[data-kn]").forEach(b=>b.addEventListener("click",()=>{S.know=b.dataset.kn;if(S.know!=="evet")S.prays=[];S.ob=S.know==="evet"?5:6;save();render();scrollTo(0,0)}));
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
