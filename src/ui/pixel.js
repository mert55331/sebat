// Meta pikseli: yalnız kimlik tanımlıysa ve kullanıcı pazarlama çerezine onay verdiyse yüklenir.
// Gönderilen olaylar: Lead (analiz tamamlandı), InitiateCheckout (ödemeye geçti), CompleteRegistration (plan başladı), Purchase.
// Cevaplar ve ibadet verisi asla gönderilmez; yalnız olay adı (ve satın almada tutar).
import {CONFIG} from "../config.js";
import {S,save} from "../state/store.js";

let loaded=false;
function load(){if(loaded||!CONFIG.META_PIXEL||S.cookie!=="all")return false;loaded=true;
  /* Meta'nın resmî yükleyicisi (kısaltılmış) */
  const n=window.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!window._fbq)window._fbq=n;n.push=n;n.loaded=true;n.version="2.0";n.queue=[];
  const s=document.createElement("script");s.async=true;s.src="https://connect.facebook.net/en_US/fbevents.js";document.head.appendChild(s);
  window.fbq("init",CONFIG.META_PIXEL);window.fbq("track","PageView");return true}
export function pixel(event,data){if(load()||loaded)window.fbq("track",event,data)}

/** İlk açılışta çerez tercihi sorulur (piksel tanımlı değilse hiç sorulmaz). */
export function cookieBar(){
  if(!CONFIG.META_PIXEL||S.cookie||document.querySelector(".cookiebar")||location.pathname.startsWith("/yonetim"))return;
  const d=document.createElement("div");d.className="cookiebar";d.setAttribute("role","dialog");d.setAttribute("aria-label","Çerez tercihi");
  d.innerHTML=`<p>Reklamlarımızın işe yarayıp yaramadığını ölçmek için, onay verirsen yalnız analiz, ödeme ve satın alma anlarında Meta pikseli kullanırız. İbadet verilerin paylaşılmaz. <a href="/yasal/cerez" data-legal="cerez">Çerez politikası</a></p><div class="row"><button class="btn ghost" data-c="need">Yalnız zorunlu</button><button class="btn" data-c="all">Kabul et</button></div>`;
  // Çubuk açıkken alttaki sabit düğmeler (Devam / Planımı başlat) onun üstüne kayar; hiçbir şey örtülmez.
  const fit=()=>document.body.style.setProperty("--cb-h",(d.isConnected?d.offsetHeight+16:0)+"px");
  d.addEventListener("click",e=>{const c=e.target.closest("[data-c]")?.dataset.c;if(!c)return;S.cookie=c;save();d.remove();fit();if(c==="all")load()});
  document.body.appendChild(d);fit();addEventListener("resize",fit);
}
export function setCookie(c){S.cookie=c;save();if(c==="all")load();else if(loaded)location.reload()}
