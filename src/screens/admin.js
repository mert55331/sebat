// /yonetim: satış paneli + müşteri işlemleri. Her istek sunucuda ACCESS_ADMIN_KEY ile doğrulanır;
// anahtar yalnız bu cihazda saklanır. Arama motorlarına kapalı (robots.txt + noindex).
// Panel verisi: /api/stats?a=dash (anonim yolculuklar; kişisel bilgi yok).
import {app,tabs,esc} from "../ui/dom.js";

const KEY="sebat-admin-key",RKEY="sebat-admin-range",VKEY="sebat-admin-view";
const ls={get:k=>{try{return localStorage.getItem(k)||""}catch(e){return""}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){/* yok */}}};
const post=(url,body)=>fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}).then(async r=>({status:r.status,...(await r.json().catch(()=>({})))}));
const pct=(a,b)=>b?Math.round(a/b*100):0;
const tl=n=>new Intl.NumberFormat("tr-TR").format(n);
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?"az önce":m<60?`${m} dk önce`:m<1440?`${Math.round(m/60)} sa önce`:`${Math.round(m/1440)} gün önce`};
const STAT={purchase:"ok",pay_start:"hot",checkout_open:"hot",analysis_done:"warm",onboard:"cold",welcome_start:"cold",visit:"none"};
let timer=0,data=null,ticks=0,seenSales=null;
const view=()=>ls.get(VKEY)||"live";

export function renderAdmin(){tabs.hidden=true;document.querySelector(".cookiebar")?.remove();document.body.style.setProperty("--cb-h","0px");document.title="Satış paneli · Sebat";clearInterval(timer);document.body.classList.add("admin");
  let m=document.querySelector('meta[name="robots"]');if(!m){m=document.createElement("meta");m.name="robots";document.head.appendChild(m)}m.content="noindex,nofollow";
  if(!ls.get(KEY))return renderLogin();   // anahtar yalnız "Bu cihazda anahtarı unut" ile silinir; hata olursa saklı kalır
  shell();load();
  // Canlı: 5 sn'de bir; rapor: dakikada bir
  timer=setInterval(()=>{if(document.visibilityState!=="visible"||!document.querySelector(".dash"))return;ticks++;if(view()==="live"||ticks%12===0)load(true)},5000);
}

function renderLogin(err=""){
  app.innerHTML=`<section class="adm"><h1>Satış paneli</h1><p class="lead">Yönetici anahtarını bir kez gir; bu cihazda saklanır. (Cloudflare › sebat › Settings › Variables and Secrets › <b>ACCESS_ADMIN_KEY</b>)</p>
<label class="lbl2">Yönetici anahtarı<input class="inp" id="k" type="password" autocomplete="current-password" value="${esc(ls.get(KEY))}"></label><p class="err">${esc(err)}</p><button class="btn" id="go">Paneli aç</button></section>`;
  const go=()=>{const k=document.getElementById("k").value.trim();if(!k)return;ls.set(KEY,k);renderAdmin()};
  document.getElementById("go").addEventListener("click",go);document.getElementById("k").addEventListener("keydown",e=>{if(e.key==="Enter")go()})}

function shell(){const r=ls.get(RKEY)||"7";
  app.innerHTML=`<section class="dash">
<header class="d-top"><div><h1>Satış paneli</h1><p class="d-up" id="up">Yükleniyor…</p></div>
<div class="d-switch"><div class="seg d-view" role="group" aria-label="Görünüm">${[["live","● Canlı"],["report","Rapor"]].map(([v,l])=>`<button data-v="${v}" aria-pressed="${view()===v}">${l}</button>`).join("")}</div>
<div class="seg d-range" role="group" aria-label="Zaman aralığı" ${view()==="live"?"hidden":""}>${[["1","Bugün"],["7","7 gün"],["30","30 gün"]].map(([v,l])=>`<button data-r="${v}" aria-pressed="${r===v}">${l}</button>`).join("")}</div></div></header>
<div id="body"><div class="d-load"><span class="spin"></span></div></div>
<details class="d-card d-tools"><summary>Müşteri işlemleri</summary>
<p class="small">Erişim verme, aktivasyon kodu, cihaz sıfırlama, iade sonrası erişimi kapatma.</p>
<label class="lbl2">Müşteri e-postası<input class="inp" id="e" type="email" inputmode="email" placeholder="ornek@gmail.com"></label>
<div class="adm-acts"><button class="btn" data-a="grant">Erişim ver + aktivasyon kodu</button><button class="btn ghost" data-a="code">Yeni aktivasyon kodu</button>
<button class="btn ghost" data-a="reset">Cihazları sıfırla</button><button class="btn ghost" data-a="revoke">Erişimi kapat (iade)</button><button class="btn ghost" id="wl">Ön kayıt listesi</button></div>
<div class="adm-out" id="o" aria-live="polite"></div></details>
<p class="small d-foot">Ziyaretçiler anonimdir: ad, e-posta, telefon, konum ve namaz bilgisi panele gelmez. Kayıtlar 90 gün tutulur. · <button class="link" id="out">Bu cihazda anahtarı unut</button> · <a href="/">Siteye dön</a></p></section>`;
  const $=id=>document.getElementById(id),key=()=>ls.get(KEY),out=h=>{$("o").innerHTML=h};
  app.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{ls.set(RKEY,b.dataset.r);app.querySelectorAll("[data-r]").forEach(x=>x.setAttribute("aria-pressed",x===b));load()}));
  app.querySelectorAll("[data-v]").forEach(b=>b.addEventListener("click",()=>{ls.set(VKEY,b.dataset.v);app.querySelectorAll("[data-v]").forEach(x=>x.setAttribute("aria-pressed",x===b));
    app.querySelector(".d-range").hidden=b.dataset.v==="live";data=null;load()}));
  $("out").addEventListener("click",()=>{ls.set(KEY,"");renderAdmin()});
  app.querySelectorAll("[data-a]").forEach(b=>b.addEventListener("click",async()=>{const email=$("e").value.trim();if(!email)return out("<p>E-postayı yaz.</p>");
    b.disabled=true;try{const r=await post(`/api/access?a=${b.dataset.a}`,{key:key(),email});
      out(r.status===401?"<p>Anahtar yanlış.</p>":r.ok?`<p><b>Tamam:</b> ${esc(email)}</p>${r.code?`<p>Aktivasyon kodu (tek kullanımlık, 30 gün):</p><p class="rcode">${esc(r.code)}</p><button class="btn ghost" id="cp">Kopyala</button>`:""}`:`<p>Olmadı: ${esc(r.error||"kayıt bulunamadı")}</p>`);
      $("cp")?.addEventListener("click",()=>navigator.clipboard?.writeText(r.code))}catch(e){out("<p>Sunucuya ulaşılamadı.</p>")}b.disabled=false}));
  $("wl").addEventListener("click",async()=>{const r=await post("/api/waitlist?a=list",{key:key()}).catch(()=>null);if(!r||r.status===401)return out("<p>Anahtar yanlış.</p>");
    out(r.list?.length?`<pre class="adm-pre">${esc(r.list.map(x=>x.email).join("\n"))}</pre>`:"<p>Ön kayıt yok.</p>")});
}

async function load(quiet){const body=document.getElementById("body"),r=ls.get(RKEY)||"7",lv=view()==="live";if(!body)return;
  if(!quiet&&!data)body.innerHTML=`<div class="d-load"><span class="spin"></span></div>`;
  let res;try{res=await fetch(lv?`/api/stats?a=live&key=${encodeURIComponent(ls.get(KEY))}`:`/api/stats?a=dash&days=${r}&key=${encodeURIComponent(ls.get(KEY))}`)}catch(e){body.innerHTML=`<p class="d-err">Sunucuya ulaşılamadı. İnternetini kontrol et.</p>`;return}
  if(res.status===401){return renderLogin("Anahtar yanlış. Cloudflare’deki ACCESS_ADMIN_KEY ile birebir aynı olmalı (büyük-küçük harf dahil).")}
  if(res.status===503){return renderLogin("Sunucuda yönetici anahtarı tanımlı değil. Cloudflare › sebat › Settings › Variables and Secrets › Add › tür: Secret, ad: ACCESS_ADMIN_KEY › Deploy. Sonra burada aynı anahtarı gir.")}
  if(!res.ok){body.innerHTML=`<p class="d-err">Veri alınamadı (${res.status}).</p>`;return}
  data=await res.json();if(view()!==(lv?"live":"report"))return;if(!lv&&document.activeElement?.id==="sp")return;lv?drawLive(data):draw(data);
  const up=document.getElementById("up");if(up)up.textContent=lv?`Canlı · ${new Date(data.now).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})} · 5 saniyede bir yenilenir`
    :`Güncellendi ${new Date(data.generatedAt).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"})} · her dakika yenilenir`}

/** Yeni satış: ekranda kutlama + kısa ses (tarayıcı izin verirse) + sekme başlığı. */
function celebrate(n){const b=document.createElement("div");b.className="d-sale";b.innerHTML=`<b>🎉 Yeni satış${n>1?` (${n})`:""}!</b><span>Az önce biri planını satın aldı.</span>`;document.body.appendChild(b);
  setTimeout(()=>b.classList.add("out"),5200);setTimeout(()=>b.remove(),6000);
  if(ls.get("sebat-admin-sound")!=="off")try{const a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.12,a.currentTime);
    o.frequency.setValueAtTime(1175,a.currentTime+.12);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.5);o.start();o.stop(a.currentTime+.5)}catch(e){/* ses yok */}
  const t=document.title;document.title="🎉 Yeni satış · Sebat";setTimeout(()=>{document.title=t},8000)}

const SINCE=t=>{const s=Math.round((Date.now()-t)/1000);return s<60?`${s} sn`:s<3600?`${Math.round(s/60)} dk`:`${Math.round(s/3600)} sa`};
function drawLive(d){const body=document.getElementById("body");if(!body)return;
  // yeni satış kontrolü (ilk yüklemede kutlama yok)
  const sales=d.feed.filter(f=>f.e==="purchase").map(f=>f.t+f.src+f.dev);
  if(seenSales){const fresh=sales.filter(x=>!seenSales.has(x));if(fresh.length)celebrate(fresh.length)}seenSales=new Set(sales);
  const st=d.stages.filter(s=>s.n||["Karşılama","Sorularda","Plan ekranında","Ödeme formunda","Kart ekranında","Uygulamada"].includes(s.g));
  const L=d.last30;
  body.innerHTML=`<div class="lv-tools"><button class="link" id="snd">${ls.get("sebat-admin-sound")==="off"?"🔕 Satış sesi kapalı":"🔔 Satış sesi açık"}</button></div><div class="lv-hero d-card"><div class="lv-now"><span class="lv-pulse" aria-hidden="true"></span><div><b>${tl(d.active)}</b><span>kişi şu an sitede</span></div></div>
<div class="lv-30"><span>Son 30 dakika</span><div><b>${tl(L.analysis)}</b><small>planını gördü</small></div><div><b>${tl(L.checkout)}</b><small>ödeme ekranı</small></div><div><b>${tl(L.pay)}</b><small>kart ekranı</small></div><div><b>${tl(L.purchase)}</b><small>satış · ${tl(L.revenue)} ₺</small></div></div></div>
<div class="lv-stages">${st.map(s=>`<div class="d-card ${s.n?"on":""} ${/Ödeme|Kart/.test(s.g)&&s.n?"hot":""}"><b>${tl(s.n)}</b><span>${s.g}</span></div>`).join("")}</div>
<div class="d-grid">
<div class="d-card"><div class="d-h"><h2>Şu an sitedekiler</h2><span>son 2 dakikada görülen</span></div>
${d.visitors.length?`<ul class="d-recent lv-list">${d.visitors.map(v=>`<li class="${/Ödeme|Kart/.test(v.at)?"st-hot":v.buyer?"st-ok":/Plan/.test(v.at)?"st-warm":"st-cold"}"><span class="r-dot"></span><div class="r-m"><b>${esc(v.at)}</b><span>${esc(v.src)}${v.cmp?` · ${esc(v.cmp)}`:""}${v.ad?` · ${esc(v.ad)}`:""} · ${esc(v.dev||"?")}${v.buyer?" · müşteri":""}</span></div><time>${SINCE(v.since)}</time></li>`).join("")}</ul>`:'<p class="small">Şu an kimse yok. Reklamlar dönünce burada canlı görünür.</p>'}</div>
<div class="d-card"><div class="d-h"><h2>Canlı akış</h2><span>son 30 dakika</span></div>
${d.feed.length?`<ul class="d-recent lv-feed">${d.feed.map(f=>`<li class="${f.e==="purchase"?"st-ok":/checkout|pay/.test(f.e)?"st-hot":f.e==="analysis_done"?"st-warm":"st-cold"}"><span class="r-dot"></span><div class="r-m"><b>${esc(f.t2)}</b><span>${esc(f.src)}${f.cmp?` · ${esc(f.cmp)}`:""} · ${esc(f.dev||"?")}</span></div><time>${SINCE(f.t)} önce</time></li>`).join("")}</ul>`:'<p class="small">Son 30 dakikada hareket yok.</p>'}</div></div>`;
  document.getElementById("snd")?.addEventListener("click",()=>{ls.set("sebat-admin-sound",ls.get("sebat-admin-sound")==="off"?"on":"off");drawLive(d)})}

function draw(d){const body=document.getElementById("body");if(!body)return;
  const F=d.funnel,v=F[0].n,get=e=>F.find(f=>f.e===e)?.n||0,an=get("analysis_done"),co=get("checkout_open"),pu=get("purchase");
  const range=d.days===1?"bugün":`son ${d.days} gün`;
  if(!v){body.innerHTML=`<div class="d-card d-empty"><b>Henüz ziyaret yok (${range}).</b><p>Reklam linkinden biri girdiğinde burada görünecek. Link: <code>/plan?utm_source=meta</code></p></div>`;return}
  const P=d.prev||{},dl=(a,b)=>b?(a===b?`<em class="dl">= önceki dönem</em>`:`<em class="dl ${a>b?"up":"down"}">${a>b?"↑":"↓"} %${Math.abs(Math.round((a-b)/b*100))}</em>`):a?`<em class="dl up">yeni</em>`:"";
  const kpi=[["Ziyaretçi",tl(v),"siteye giren",dl(v,P.visit)],["Planını gören",tl(an),`ziyaretçinin %${pct(an,v)}’i`,dl(an,P.analysis)],["Ödeme ekranı",tl(co),`planı görenin %${pct(co,an)}’i`,dl(co,P.checkout)],
    ["Satın alan",tl(pu),`ziyaretçinin %${pct(pu,v)}’i`,dl(pu,P.purchase)],["Gelir",`${tl(d.revenue)} ₺`,`${tl(pu)} × ${d.price} ₺`,dl(d.revenue,P.revenue)],["Ödemede bırakan",tl(co-pu),co?`ödeme ekranını açanın %${pct(co-pu,co)}’i`:"—",""]];
  // reklam harcaması (Meta'dan elle girilir, bu cihazda saklanır) → maliyetler, kâr
  const spend=+(ls.get("sebat-admin-spend-"+d.days)||0),cpv=spend&&v?spend/v:0,cpa=spend&&pu?spend/pu:0,profit=d.revenue-spend;
  const money=n=>`${new Intl.NumberFormat("tr-TR",{maximumFractionDigits:n<100?2:0}).format(n)} ₺`;
  const spendCard=`<div class="d-card d-spend"><div class="d-h"><h2>Reklam harcaması</h2><span>Meta › Harcanan Tutar (${range})</span></div>
<div class="sp-row"><label class="sp-in"><input class="inp" id="sp" type="number" inputmode="decimal" min="0" step="1" placeholder="ör. 356" value="${spend||""}"><span>₺</span></label><button class="btn ghost" id="spgo">Hesapla</button></div>
${spend?`<div class="sp-res"><div><span>Ziyaretçi başı</span><b>${money(cpv)}</b></div><div><span>Plan gören başı</span><b>${an?money(spend/an):"—"}</b></div><div><span>Satış başı</span><b>${pu?money(cpa):"satış yok"}</b></div><div class="${profit>=0?"pos":"neg"}"><span>${profit>=0?"Kâr":"Zarar"}</span><b>${money(Math.abs(profit))}</b></div><div><span>Reklam getirisi</span><b>${spend?(d.revenue/spend).toFixed(2):"—"}×</b></div></div>
<p class="d-note">${pu?`Bir satış ${money(cpa)}’ye geliyor; fiyat ${d.price} ₺. ${cpa<d.price?"Reklam kendini çıkarıyor.":"Satış başı maliyet fiyatın üstünde: ilk ekran ve plan ekranındaki kaybı azaltmak gerekiyor."}`:`Başa baş için ${tl(Math.ceil(spend/d.price))} satış gerekiyor. Şu an ziyaretçi başı ${money(cpv)}; ${tl(Math.round(d.price/(cpv||1)))} ziyaretçiden en az 1 satış çıkarsa reklam kendini öder.`}</p>`:`<p class="small">Meta Reklam Yöneticisi’ndeki “Harcanan Tutar”ı aynı tarih aralığıyla buraya yaz; ziyaretçi ve satış başı maliyetle kâr/zararı hesaplarım. Yalnız bu cihazda saklanır.</p>`}</div>`;
  // huni: her adımda kalan ve bir önceki adıma göre kayıp
  const funnel=F.map((f,i)=>{const prev=i?F[i-1].n:f.n,lost=prev-f.n;return`<div class="fn-row"><div class="fn-l"><b>${f.t}</b><span>${tl(f.n)} kişi · %${pct(f.n,v)}</span></div>
<div class="fn-bar"><i style="width:${Math.max(pct(f.n,v),f.n?2:0)}%"></i></div>${i&&lost>0?`<span class="fn-lost">−${tl(lost)} (%${pct(lost,prev)} ayrıldı)</span>`:`<span class="fn-lost ok">${i?"kayıp yok":""}</span>`}</div>`}).join("");
  // en çok kayıp
  let worst=null;F.forEach((f,i)=>{if(!i||f.e==="installed")return;const prev=F[i-1].n,lost=prev-f.n;if(prev>=3&&(!worst||lost/prev>worst.r))worst={r:lost/prev,from:F[i-1].t,to:f.t,lost}});
  const Q=d.questions,q0=Q[0]?.n||0;let qw=null;Q.forEach((q,i)=>{if(!i)return;const l=Q[i-1].n-q.n;if(Q[i-1].n>=3&&(!qw||l/Q[i-1].n>qw.r))qw={r:l/Q[i-1].n,t:q.t,prev:Q[i-1].t,l}});
  const questions=Q.map(q=>`<div class="q-row"><span>${q.t}</span><div class="fn-bar sm"><i style="width:${pct(q.n,q0)}%"></i></div><b>${tl(q.n)}</b></div>`).join("");
  // günlük grafik
  const H=d.hours,S=H?H.map(h=>({d:String(h.h).padStart(2,"0")+":00",visit:h.visit,purchase:h.purchase})):d.series,mx=Math.max(1,...S.map(s=>s.visit)),W=Math.max(S.length,1),bw=100/W;
  const chart=`<svg class="d-chart" viewBox="0 0 100 42" preserveAspectRatio="none" role="img" aria-label="Günlük ziyaret ve satış">${S.map((s,i)=>`<rect x="${(i*bw+bw*.15).toFixed(2)}" y="${(40-s.visit/mx*36).toFixed(2)}" width="${(bw*.7).toFixed(2)}" height="${(s.visit/mx*36).toFixed(2)}" rx=".8" class="b-v"><title>${s.d}: ${s.visit} ziyaret, ${s.purchase} satış</title></rect>${s.purchase?`<rect x="${(i*bw+bw*.15).toFixed(2)}" y="${(40-s.purchase/mx*36).toFixed(2)}" width="${(bw*.7).toFixed(2)}" height="${Math.max(.8,s.purchase/mx*36).toFixed(2)}" rx=".8" class="b-p"/>`:""}`).join("")}</svg>
<div class="d-axis">${H?"<span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>":`<span>${S[0]?.d.slice(5).split("-").reverse().join(".")||""}</span><span>${S.at(-1)?.d.slice(5).split("-").reverse().join(".")||""}</span>`}</div>
<div class="d-legend"><span><i class="b-v"></i>Ziyaret</span><span><i class="b-p"></i>Satış</span></div>`;
  const table=(rows,label)=>rows.length?`<table class="d-tbl"><thead><tr><th>${label}</th><th>Ziyaret</th><th>Plan</th><th>Ödeme</th><th>Satış</th><th>Dönüşüm</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.g)}</td><td>${tl(r.visit)}</td><td>${tl(r.analysis)}</td><td>${tl(r.checkout)}</td><td><b>${tl(r.purchase)}</b></td><td>%${pct(r.purchase,r.visit)}</td></tr>`).join("")}</tbody></table>`:`<p class="small">Veri yok.</p>`;
  const recent=d.recent.map(x=>`<li class="st-${STAT[x.k]||"none"}"><span class="r-dot"></span><div class="r-m"><b>${esc(x.t)}</b><span>${esc(x.src)}${x.cmp?` · ${esc(x.cmp)}`:""}${x.ad?` · ${esc(x.ad)}`:""} · ${esc(x.dev||"?")}</span></div><time>${ago(x.l)}</time></li>`).join("");
  body.innerHTML=`<div class="d-kpi">${kpi.map(([a,b,c,x])=>`<div class="d-card"><span>${a}</span><b>${b}</b><small>${c}</small>${x}</div>`).join("")}</div>
${spendCard}
${worst&&worst.lost?`<div class="d-alert">🔎 En çok kayıp: <b>${worst.from}</b> → <b>${worst.to}</b> arasında, %${Math.round(worst.r*100)} (${tl(worst.lost)} kişi).</div>`:""}
<div class="d-card"><div class="d-h"><h2>Satış hunisi</h2><span>${range} gelenler</span></div>${funnel}</div>
<div class="d-grid">
<div class="d-card"><div class="d-h"><h2>Hangi soruda bırakıyorlar?</h2><span>analize başlayan ${tl(q0)} kişi</span></div>${questions||'<p class="small">Henüz veri yok.</p>'}${qw&&qw.l?`<p class="d-note">En çok kayıp <b>${qw.prev}</b> sorusundan sonra: ${tl(qw.l)} kişi (%${Math.round(qw.r*100)}).</p>`:""}</div>
<div class="d-card"><div class="d-h"><h2>${H?"Saatlik":"Günlük"}</h2><span>${range}</span></div>${chart}</div></div>
<div class="d-card"><div class="d-h"><h2>Kaynak</h2><span>utm_source</span></div>${table(d.bySource,"Kaynak")}</div>
<div class="d-card"><div class="d-h"><h2>Reklam / kampanya</h2><span>utm_campaign · utm_content</span></div>${table(d.byCampaign.filter(r=>r.g!=="—"),"Reklam")}</div>
<div class="d-card"><div class="d-h"><h2>Cihaz</h2><span>uygulama içi tarayıcılar ayrı</span></div>${table(d.byDevice,"Cihaz")}</div>
<div class="d-card"><div class="d-h"><h2>Son ziyaretçiler</h2><span>anonim · son ${d.recent.length}</span></div><ul class="d-recent">${recent}</ul></div>`;
  const save=()=>{const x=Math.max(0,+document.getElementById("sp").value||0);ls.set("sebat-admin-spend-"+d.days,String(x));draw(d)};
  document.getElementById("spgo")?.addEventListener("click",save);document.getElementById("sp")?.addEventListener("keydown",e=>{if(e.key==="Enter")save()});
}
