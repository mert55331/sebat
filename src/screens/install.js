// "Son adım: ana ekrana ekle" — plan başlayınca (ödemeden hemen sonra) tam ekran gösterilir.
// Cihaza göre: uygulama içi tarayıcı (Instagram vb.) → Safari/Chrome'a taşı; iPhone Safari → Paylaş › Ana Ekrana Ekle + taşıma kodu;
// Android → tarayıcının kendi "Yükle" penceresi; bilgisayar → telefonda aç. Ana ekrandan ilk açılışta kod istenir (renderMoveIn).
import {S,save} from "../state/store.js";
import {app,esc,render,toast} from "../ui/dom.js";
import {ico} from "../ui/icons.js";
import {env,promptInstall,canPrompt} from "../ui/pwa.js";
import {makeMove,moveIn,moveLink,fmtMove,canMove,normMove} from "../ui/move.js";
import {openActivate} from "../ui/activate.js";
import {track} from "../lib/track.js";
import LOGO from "../assets/logo.svg";

const SHARE=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>`;
const PLUS=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`;
const DOTS=`<b style="letter-spacing:1px">•••</b>`;
const step=(n,html)=>`<li><span class="in-n">${n}</span><span>${html}</span></li>`;
let code=null,codeErr="",shown=false;

function copy(text,msg){(navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(()=>toast(msg),()=>toast(text))}
const codeBox=(label)=>!canMove()?"":code?`<div class="in-code"><span>${label}</span><b>${fmtMove(code)}</b><button class="btn ghost" id="in-cc">${ico("tik")}Kodu kopyala</button></div>`
  :`<div class="in-code"><span>${codeErr||"Taşıma kodun hazırlanıyor…"}</span>${codeErr?'<button class="link" id="in-rt">Tekrar dene</button>':""}</div>`;

export function renderInstall(){
  const e=env(),isIOS=e.os==="ios";track("install_screen");
  if(canMove()&&!code&&!codeErr&&(e.inApp||isIOS||e.os==="other"))makeMove().then(c=>{code=c;
    // Uygulama içi tarayıcının "Tarayıcıda aç" menüsü bu adresi açar; kod adreste olursa plan da taşınır.
    if(e.inApp||isIOS)history.replaceState(null,"",moveLink(c).replace(location.origin,""));
    if(document.querySelector(".inst"))renderInstall()}).catch(err=>{codeErr=err.message;if(document.querySelector(".inst"))renderInstall()});
  let how="";
  if(e.inApp){
    const href=code?(isIOS?`x-safari-${moveLink(code)}`:`intent://${location.host}/?tasi=${normMove(code)}#Intent;scheme=https;package=com.android.chrome;end`):"#";
    how=`<div class="in-card"><p class="in-h">Şu an ${/Instagram/.test(navigator.userAgent)?"Instagram’ın":"bir uygulamanın"} içindesin</p><p class="in-p">Buradan ana ekrana eklenemiyor. Sebat’ı ${isIOS?"Safari’de":"Chrome’da"} açalım; planın ve satın alman da oraya taşınacak.</p>
<a class="btn" id="in-open" href="${href}" ${code?"":'aria-disabled="true"'}>${isIOS?"Safari’de aç":"Chrome’da aç"}</a>
<p class="in-or">Açılmazsa:</p><ol class="in-steps">${step(1,`Sağ üstteki ${DOTS} menüsüne dokun.`)}${step(2,`<b>${isIOS?"Harici tarayıcıda aç":"Tarayıcıda aç"}</b>’ı seç.`)}${step(3,"Açılan sayfada bu ekranı tekrar göreceksin.")}</ol>
${code?`<button class="link" id="in-cl">Bağlantıyı kopyala</button>`:""}</div>`}
  else if(isIOS){
    how=`<div class="in-card"><p class="in-h">iPhone’da 3 adım</p><ol class="in-steps">
${step(1,`${e.browser==="safari"?"Alttaki":"Adres çubuğundaki"} <b>Paylaş</b> simgesine dokun <span class="in-ic">${SHARE}</span>`)}
${step(2,`Listeyi kaydır, <b>Ana Ekrana Ekle</b>’yi seç <span class="in-ic">${PLUS}</span>`)}
${step(3,"Sağ üstte <b>Ekle</b>’ye dokun, sonra ana ekrandaki Sebat simgesinden aç.")}</ol>
${codeBox("Ana ekrandan ilk açtığında bu kodu gir (bir kez):")}</div>`}
  else if(e.os==="android"){
    how=`<div class="in-card">${canPrompt()?`<p class="in-p">Tek dokunuşla ekle:</p><button class="btn" id="in-pr">${ico("telefon")}Ana ekrana ekle</button><p class="in-or">ya da elle:</p>`:`<p class="in-h">Android’de 3 adım</p>`}
<ol class="in-steps">${step(1,`Sağ üstteki <b>⋮</b> menüsüne dokun${e.browser==="samsung"?" (Samsung İnternet’te alttaki <b>≡</b>)":""}.`)}${step(2,"<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç.")}${step(3,"<b>Ekle</b>’ye dokun.")}</ol></div>`}
  else{
    how=`<div class="in-card"><p class="in-h">Telefonunda aç</p><p class="in-p">Sebat telefonda kullanılmak için tasarlandı. Bu bağlantıyı telefonuna gönder (kendine mesaj ya da e-posta), orada aç; planın ve satın alman telefona taşınır.</p>
${code?`<div class="in-link">${esc(moveLink(code))}</div><button class="btn" id="in-cl">Bağlantıyı kopyala</button>`:codeBox("")}</div>`}
  const anim=!shown||!document.querySelector(".inst");shown=true;
  app.innerHTML=`<section class="inst${anim?" ob-in":""}">
<div class="in-top"><img src="${LOGO}" alt="" width="64" height="64"><span class="in-tag">Son adım</span></div>
<h1>Sebat’ı ana ekranına ekle</h1>
<p class="lead">Planın hazır. Ana ekrandan bir uygulama gibi tek dokunuşla açılır${isIOS?"; iPhone’da vakit bildirimleri de yalnız böyle gelir":", vakit bildirimleri gelir"} ve internetsiz de çalışır.</p>
<div class="in-why"><span>🔔<b>Vakit bildirimi</b></span><span>⚡<b>Tek dokunuş</b></span><span>📶<b>İnternetsiz</b></span></div>
${how}
<div class="in-foot"><button class="btn ghost" id="in-done">Ekledim</button><button class="link" id="in-skip">Şimdilik geç</button></div></section>`;
  const $=id=>document.getElementById(id);
  $("in-cc")?.addEventListener("click",()=>copy(fmtMove(code),"Kod kopyalandı."));
  $("in-cl")?.addEventListener("click",()=>copy(moveLink(code),"Bağlantı kopyalandı."));
  $("in-rt")?.addEventListener("click",()=>{codeErr="";renderInstall()});
  $("in-pr")?.addEventListener("click",async()=>{const ok=await promptInstall();if(ok){S.needInstall=false;save();track("install_done");render()}});
  $("in-open")?.addEventListener("click",ev=>{if(!code)ev.preventDefault();track("install_move")});
  const done=()=>{S.needInstall=false;save();render();scrollTo(0,0)};
  $("in-done").addEventListener("click",()=>{track("install_done");done()});$("in-skip").addEventListener("click",done);
}

/** Ana ekrandan ilk açılış (iPhone'da veri Safari'den ayrıdır): taşıma koduyla planı buraya al. */
export function renderMoveIn(){
  app.innerHTML=`<section class="inst ob-in">
<div class="in-top"><img src="${LOGO}" alt="" width="64" height="64"><span class="in-tag">Hoş geldin</span></div>
<h1>Planını buraya taşıyalım</h1>
<p class="lead">Ana ekrandaki Sebat, Safari’den ayrı çalışır. Safari’de gördüğün 16 karakterlik kodu gir; planın, ilerlemen ve satın alman buraya gelsin.</p>
<div class="in-card"><input class="inp" id="mv" placeholder="ABCD-EFGH-JKLM-NPQR" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" inputmode="text">
${navigator.clipboard?.readText?'<button class="link" id="mv-p">Panodan yapıştır</button>':""}<p class="err" id="mv-er"></p><button class="btn" id="mv-go">Planımı getir</button></div>
<div class="in-foot"><button class="link" id="mv-mail">Kodum yok, e-postamla gireyim</button><button class="link" id="mv-new">Henüz satın almadım</button></div></section>`;
  const $=id=>document.getElementById(id),inp=$("mv");
  inp.addEventListener("input",()=>{const v=fmtMove(inp.value);if(v!==inp.value)inp.value=v});
  $("mv-p")?.addEventListener("click",async()=>{try{inp.value=fmtMove(await navigator.clipboard.readText())}catch(e){/* izin yok */}});
  $("mv-go").addEventListener("click",async()=>{const b=$("mv-go");b.disabled=true;b.textContent="Getiriliyor…";$("mv-er").textContent="";
    try{await moveIn(inp.value);track("move_in");S.needInstall=false;save();toast("Planın buraya taşındı.");render();scrollTo(0,0)}
    catch(err){$("mv-er").textContent=err.message;b.disabled=false;b.textContent="Planımı getir"}});
  $("mv-mail").addEventListener("click",()=>openActivate());
  $("mv-new").addEventListener("click",()=>{S.skipMove=true;save();render()});
}
