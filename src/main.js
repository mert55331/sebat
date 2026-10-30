// Giriş noktası: ekran seçimi, sekmeler ve dakikalık yenileme.
import "./styles.css";
import {S,save} from "./state/store.js";
import {now,today,win,stat} from "./state/logic.js";
import {PRAY} from "./content/vakit.js";
import {tabs,setRender,ovOpen} from "./ui/dom.js";
import {renderLanding} from "./screens/landing.js";
import {renderOnboard} from "./screens/onboard.js";
import {renderToday} from "./screens/today.js";
import {renderPath} from "./screens/path.js";
import {renderLearn} from "./screens/learn.js";
import {renderProfile} from "./screens/profile.js";

function render(){
  document.documentElement.style.setProperty("--z",S.z||1);
  if(ovOpen())return;
  if(!S.paid){tabs.hidden=true;return renderLanding()}
  if(!S.started){tabs.hidden=true;return renderOnboard()}
  tabs.hidden=false;tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===S.tab?"page":"false"));
  ({bugun:renderToday,yol:renderPath,ogren:renderLearn,profil:renderProfile}[S.tab]||renderToday)();
}
setRender(render);

tabs.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{S.tab=b.dataset.tab;save();render();scrollTo(0,0)}));
let sig="";setInterval(()=>{if(!S.started||ovOpen()||document.querySelector(".sheetbg"))return;const W=win(),m=now().min,s=PRAY.map(v=>stat(v.k,W,m)).join()+today();if(s!==sig){sig=s;render()}else if(S.tab==="bugun")render()},60000);
render();
