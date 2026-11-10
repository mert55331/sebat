// PWA: service worker kaydı, sessiz güncelleme ve "Ana ekrana ekle" yönlendirmesi (iPhone ve Android ayrı).
import {registerSW} from "virtual:pwa-register";
import {detectEnv} from "../lib/platform.js";
import LOGO from "../assets/logo.svg";
import {S,save} from "../state/store.js";
import {addDays,parseYmd} from "../lib/time.js";
import {today} from "../state/logic.js";
import {openSheet,closeSheet,toast,render} from "./dom.js";

const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
export const env=()=>detectEnv(navigator.userAgent,{standalone:standalone(),platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints});

/* Android/masaüstü Chrome: tarayıcının kendi kurulum penceresini sonra açmak için olayı saklarız. */
let deferred=null;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e});
addEventListener("appinstalled",()=>{deferred=null;toast("Sebat ana ekrana eklendi.");if(S.started)render()});

/* Yeni sürüm hazır olunca altta "Güncelle" çubuğu çıkar; dokunulmazsa uygulamadan çıkıldığında kendiliğinden etkinleşir. */
export function setupSW(){
  if(!("serviceWorker" in navigator))return;
  let pending=false;
  const updateSW=registerSW({
    onNeedRefresh(){pending=true;showUpdateBar(()=>updateSW(true))},
    onRegisteredSW(url,reg){if(reg)setInterval(()=>reg.update().catch(()=>{}),60*60e3)}
  });
  document.addEventListener("visibilitychange",()=>{if(pending&&document.visibilityState==="hidden"){pending=false;updateSW(true)}});
}
function showUpdateBar(go){if(document.querySelector(".updbar"))return;
  const d=document.createElement("div");d.className="updbar";d.setAttribute("role","status");
  d.innerHTML=`<span>Yeni sürüm hazır</span><button>Güncelle</button>`;
  d.querySelector("button").addEventListener("click",()=>{d.querySelector("button").textContent="Güncelleniyor…";go()});
  document.body.appendChild(d)}

/** Bugün ekranında kurulum kartı gösterilsin mi? "Şimdi değil" denirse 7 gün gizlenir. */
export const showInstallCard=()=>!standalone()&&!(S.installHide&&parseYmd(today())<parseYmd(S.installHide));
export function hideInstallCard(){S.installHide=addDays(today(),7);save();render()}

const SHARE='<svg viewBox="0 0 24 24" width="22" height="22" style="vertical-align:-4px" fill="none" stroke="var(--pri)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="Paylaş simgesi"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
const PLUS='<svg viewBox="0 0 24 24" width="22" height="22" style="vertical-align:-4px" fill="none" stroke="var(--pri)" stroke-width="2" stroke-linecap="round" aria-label="Ekle simgesi"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
const ICON=`<img src="${LOGO}" alt="" width="52" height="52">`;
const steps=a=>`<ol style="padding-left:22px;margin:4px 0 6px">${a.map(x=>`<li style="margin-bottom:10px">${x}</li>`).join("")}</ol>`;

function sheet(sub,body,extra=""){
  openSheet(`<div class="hd">${ICON}<div><b>Ana ekrana ekle</b><span class="small">${sub}</span></div></div>${body}${extra}<button class="link" id="ic">Kapat</button>`,bg=>{
    bg.querySelector("#ic").addEventListener("click",closeSheet);
    bg.querySelector("#cp")?.addEventListener("click",()=>{const u=location.origin+"/";(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast("Link kopyalandı."),()=>toast("Link: "+u))});
  });
}

export const canPrompt=()=>!!deferred;
/** Android/masaüstü Chrome: tarayıcının kendi kurulum penceresi. Kabul edildiyse true. */
export async function promptInstall(){if(!deferred)return false;const d=deferred;deferred=null;d.prompt();const r=await d.userChoice.catch(()=>null);return r?.outcome==="accepted"}
/** Tam ekran "Son adım: ana ekrana ekle" (screens/install.js) açar. */
export function openInstall(){if(env().standalone)return toast("Sebat zaten ana ekranında.");S.needInstall=true;save();render();scrollTo(0,0)}
/** Eski kısa yönlendirme (yedek). */
export async function openInstallSheet(){
  const e=env();
  if(e.standalone)return toast("Sebat zaten ana ekranında.");
  if(e.inApp)return sheet("Önce tarayıcıda aç",`<p>Bu sayfa bir uygulamanın içinde açıldı; buradan ana ekrana eklenemiyor.</p>${steps([`Sağ üstteki <b>•••</b> menüsüne dokun.`,`<b>${e.os==="ios"?"Safari’de aç":"Tarayıcıda aç"}</b>’ı seç.`,"Açılan sayfada yeniden “Ana ekrana ekle”ye dokun."])}`,`<button class="btn ghost" id="cp">Linki kopyala</button>`);
  if(deferred){const d=deferred;deferred=null;d.prompt();await d.userChoice.catch(()=>null);return}
  if(e.os==="ios"){
    const where=e.browser==="safari"?"Ekranın altındaki (iPad’de üstteki)":"Adres çubuğundaki";
    return sheet("iPhone ve iPad",`<p>Sebat ana ekranında bir uygulama gibi açılır, internet olmadan da çalışır.</p>${steps([`${where} <b>Paylaş</b> simgesine dokun ${SHARE}`,`Listeyi kaydır ve <b>Ana Ekrana Ekle</b>’yi seç ${PLUS}`,"Sağ üstte <b>Ekle</b>’ye dokun."])}${e.browser==="safari"?"":`<p class="small">Bu seçeneği göremiyorsan sayfayı Safari’de aç.</p>`}`);
  }
  if(e.os==="android")return sheet("Android",`<p>Sebat ana ekranında bir uygulama gibi açılır, internet olmadan da çalışır.</p>${steps([`Sağ üstteki <b>⋮</b> menüsüne dokun${e.browser==="samsung"?" (Samsung İnternet’te alttaki <b>≡</b>)":""}.`,"<b>Ana ekrana ekle</b> ya da <b>Uygulamayı yükle</b>’yi seç.","<b>Ekle</b> ya da <b>Yükle</b>’ye dokun."])}`);
  sheet("Telefonunda kullan",`<p>Sebat telefonda kullanılmak için tasarlandı. Bu linki telefonunda aç, sonra oradan ana ekrana ekle.</p>`,`<button class="btn ghost" id="cp">Linki kopyala</button>`);
}
