// /yonetim: uygulamaya girmeden yönetim (satıcı). Her işlem sunucuda ACCESS_ADMIN_KEY ile doğrulanır;
// anahtar yalnız bu cihazda saklanır. Arama motorlarına kapalı (robots.txt + noindex).
import {app,tabs,esc} from "../ui/dom.js";

const KEY="sebat-admin-key";
const getKey=()=>{try{return localStorage.getItem(KEY)||""}catch(e){return""}};
const post=(url,body)=>fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)}).then(async r=>({status:r.status,...(await r.json().catch(()=>({})))}));

export function renderAdmin(){tabs.hidden=true;document.title="Yönetim · Sebat";
  let m=document.querySelector('meta[name="robots"]');if(!m){m=document.createElement("meta");m.name="robots";document.head.appendChild(m)}m.content="noindex,nofollow";
  app.innerHTML=`<section class="adm"><h1>Yönetim</h1><p class="lead">Satış ve erişim işlemleri. Anahtar: Cloudflare › sebat › Settings › Variables and Secrets › <b>ACCESS_ADMIN_KEY</b>.</p>
<label class="lbl2">Yönetici anahtarı<input class="inp" id="k" type="password" autocomplete="current-password" value="${esc(getKey())}"></label>
<label class="lbl2">Müşteri e-postası<input class="inp" id="e" type="email" inputmode="email" placeholder="ornek@gmail.com"></label>
<div class="adm-acts"><button class="btn" data-a="grant">Erişim ver + aktivasyon kodu</button><button class="btn ghost" data-a="code">Yeni aktivasyon kodu</button>
<button class="btn ghost" data-a="reset">Cihazları sıfırla</button><button class="btn ghost" data-a="revoke">Erişimi kapat (iade)</button></div>
<div class="adm-out" id="o" aria-live="polite"></div>
<p class="sec">Kayıtlar</p><div class="adm-acts"><button class="btn ghost" id="st">Son 7 gün istatistik</button><button class="btn ghost" id="wl">Ön kayıt listesi</button></div>
<p class="small" style="margin-top:18px"><a href="/" style="color:var(--pri);font-weight:600">‹ Ana sayfa</a></p></section>`;
  const $=id=>document.getElementById(id),out=(h)=>{$("o").innerHTML=h};
  const key=()=>{const k=$("k").value.trim();try{localStorage.setItem(KEY,k)}catch(e){/* yok */}return k};
  app.querySelectorAll("[data-a]").forEach(b=>b.addEventListener("click",async()=>{const k=key(),email=$("e").value.trim();if(!k||!email)return out("<p>Anahtarı ve e-postayı yaz.</p>");
    b.disabled=true;try{const r=await post(`/api/access?a=${b.dataset.a}`,{key:k,email});
      out(r.status===401?"<p>Anahtar yanlış ya da Cloudflare'de ACCESS_ADMIN_KEY tanımlı değil.</p>":r.ok?`<p><b>Tamam:</b> ${esc(email)}</p>${r.code?`<p>Aktivasyon kodu (tek kullanımlık, 30 gün):</p><p class="rcode">${esc(r.code)}</p><button class="btn ghost" id="cp">Kopyala</button>`:""}`:`<p>Olmadı: ${esc(r.error||"kayıt bulunamadı")}</p>`);
      $("cp")?.addEventListener("click",()=>navigator.clipboard?.writeText(r.code))}catch(e){out("<p>Sunucuya ulaşılamadı.</p>")}b.disabled=false}));
  $("st").addEventListener("click",async()=>{const r=await fetch(`/api/stats?key=${encodeURIComponent(key())}`).catch(()=>null);if(!r||!r.ok)return out("<p>Anahtar yanlış.</p>");const j=await r.json();
    out(`<pre class="adm-pre">${esc(j.days.slice(0,7).map(d=>d.day+": "+(j.events.filter(e=>d[e]).map(e=>e+" "+d[e]).join(", ")||"-")).join("\n"))}</pre>`)});
  $("wl").addEventListener("click",async()=>{const r=await post("/api/waitlist?a=list",{key:key()}).catch(()=>null);if(!r||r.status===401)return out("<p>Anahtar yanlış.</p>");
    out(r.list?.length?`<pre class="adm-pre">${esc(r.list.map(x=>x.email).join("\n"))}</pre>`:"<p>Ön kayıt yok.</p>")});
}
