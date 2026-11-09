// Giriş: e-posta linkiyle (şifresiz). Aşamalar: email → sent → (link açılınca) busy; link başka cihazda açılırsa askEmail.
import {session} from "../cloud/session.js";
import {app,esc,render} from "../ui/dom.js";
import {env} from "../ui/pwa.js";

const account=()=>import("../cloud/account.js");

export function renderLogin(){
  const st=session.stage,err=`<p class="err" id="er">${esc(session.err)}</p>`;
  let h="";
  if(st==="busy"||session.loading){app.innerHTML=`<div class="loader"><div class="sp"></div><h2>${session.loading?"Hesabın yükleniyor…":"Bir saniye…"}</h2></div>`;return}
  if(st==="email")h=`<h1>Hesabını aç</h1><p class="lead">E-postanı yaz, sana bir giriş linki göndereyim. Şifre yok. İlerlemen hesabına kaydedilir; telefon değişse de kaybolmaz.</p>
<input class="inp" id="em" type="email" inputmode="email" autocomplete="email" placeholder="E-posta adresin" value="${esc(session.sentTo||"")}">${err}<button class="btn" id="go">Giriş linki gönder</button>${session.wantLogin?'<button class="link" id="bk">‹ Geri</button>':""}`;
  if(st==="sent")h=`<h1>E-postanı kontrol et 📬</h1><p class="lead"><b>${esc(session.sentTo)}</b> adresine bir giriş linki gönderdim. Linke dokunduğunda giriş yapılır.</p>
<p class="small">Birkaç dakikada gelmezse spam ya da “Promosyonlar” klasörüne bak.</p>
${env().standalone?`<div class="card" style="margin-top:6px"><p style="font-weight:600">Link Safari’de ya da tarayıcıda açıldıysa</p><p class="small" style="margin:4px 0 10px">Maildeki linke uzun bas, “Linki kopyala”yı seç ve buraya yapıştır.</p><input class="inp" id="pl" placeholder="Linki yapıştır" autocomplete="off" style="font-size:16px"><button class="btn ghost" id="pg" style="margin-top:8px">Girişi tamamla</button></div>`:""}
${err}<button class="btn ghost" id="re">Tekrar gönder</button><button class="link" id="ch">Farklı bir e-posta kullan</button>`;
  if(st==="askEmail")h=`<h1>Girişi tamamla</h1><p class="lead">Link başka bir cihazda ya da tarayıcıda istenmiş. Güvenlik için linki istediğin e-postayı yaz.</p>
<input class="inp" id="em" type="email" inputmode="email" autocomplete="email" placeholder="E-posta adresin">${err}<button class="btn" id="go">Giriş yap</button>`;
  app.innerHTML=`<section class="ob">${h}</section>`;
  const $=id=>document.getElementById(id);
  const email=()=>{const v=$("em").value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){$("er").textContent="Geçerli bir e-posta adresi yaz.";return null}return v};
  if(st==="email")$("go").addEventListener("click",()=>{const e=email();if(e)account().then(m=>m.sendLink(e))});
  if(st==="askEmail")$("go").addEventListener("click",()=>{const e=email();if(e)account().then(m=>m.completeLink(e))});
  $("em")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("go").click()});
  $("bk")?.addEventListener("click",()=>{session.wantLogin=false;session.err="";render()});
  $("re")?.addEventListener("click",()=>account().then(m=>m.sendLink(session.sentTo)));
  $("ch")?.addEventListener("click",()=>{session.stage="email";session.err="";render()});
  $("pg")?.addEventListener("click",()=>{const u=$("pl").value.trim();if(!u){$("er").textContent="Önce linki yapıştır.";return}account().then(m=>m.completeLink(session.sentTo,u))});
}
