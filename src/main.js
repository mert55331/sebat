// Giriş noktası: ekran seçimi, sekmeler ve dakikalık yenileme.
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-ext-400.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-ext-600.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-ext-700.css";
import "@fontsource/nunito/latin-800.css";
import "@fontsource/nunito/latin-ext-800.css";
import "@fontsource/nunito/latin-900.css";
import "@fontsource/nunito/latin-ext-900.css";
import "./styles.css";
import {S,save,onSave} from "./state/store.js";
import {now,today,win,stat} from "./state/logic.js";
import {PRAY} from "./content/vakit.js";
import {app,tabs,setRender,ovOpen} from "./ui/dom.js";
import {setupSW} from "./ui/pwa.js";
import {applyTheme} from "./ui/theme.js";
import {cloudEnabled} from "./cloud/config.js";
import {session,signedIn,markUnsent} from "./cloud/session.js";
import {renderLogin} from "./screens/login.js";
import {renderLanding} from "./screens/landing.js";
import {renderOnboard} from "./screens/onboard.js";
import {renderToday} from "./screens/today.js";
import {renderPath} from "./screens/path.js";
import {renderLearn} from "./screens/learn.js";
import {renderProfile} from "./screens/profile.js";

function render(){
  document.documentElement.style.setProperty("--z",S.z||1);
  if(ovOpen())return;
  if(cloudEnabled&&(!signedIn()||session.loading)){tabs.hidden=true;
    // Giriş yapılmamış: satış sayfası; erişim kodu girilmiş, "Giriş yap" seçilmiş ya da linkle gelinmişse giriş ekranı.
    return S.paid||session.wantLogin||session.stage!=="email"||session.loading?renderLogin():renderLanding()}
  if(!S.paid){tabs.hidden=true;return renderLanding()}
  if(!S.started){tabs.hidden=true;return renderOnboard()}
  tabs.hidden=false;tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===S.tab?"page":"false"));
  ({bugun:renderToday,yol:renderPath,ogren:renderLearn,profil:renderProfile}[S.tab]||renderToday)();
}
setRender(render);

/* Sekme değişince içerik sırayla yükselerek gelir (dakikalık yenilemelerde değil). */
function enter(){app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter");clearTimeout(enter.t);enter.t=setTimeout(()=>app.classList.remove("enter"),700)}
tabs.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(S.tab===b.dataset.tab){scrollTo({top:0,behavior:"smooth"});return}S.tab=b.dataset.tab;save();render();enter();scrollTo(0,0)}));
let sig="";setInterval(()=>{if(!S.started||ovOpen()||document.querySelector(".sheetbg"))return;const W=win(),m=now().min,s=PRAY.map(v=>stat(v.k,W,m)).join()+today();if(s!==sig){sig=s;render()}else if(S.tab==="bugun")render()},60000);
applyTheme();
if(cloudEnabled){onSave(markUnsent);import("./cloud/account.js").then(m=>m.start())}
render();enter();
setupSW();
