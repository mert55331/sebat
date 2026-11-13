// Giriş noktası: ekran seçimi, sekmeler ve dakikalık yenileme.
import "@fontsource/amiri-quran/arabic-400.css";
import "./styles.css";
import {S,save,onSave} from "./state/store.js";
import {now,today,win,stat,paused,timesFor} from "./state/logic.js";
import {sfx} from "./ui/sound.js";
import {PRAY} from "./content/vakit.js";
import {app,tabs,setRender,ovOpen,toast,openSheet,closeSheet} from "./ui/dom.js";
import {setupSW} from "./ui/pwa.js";
import {applyTheme} from "./ui/theme.js";
import {cloudEnabled} from "./cloud/config.js";
import {session,signedIn,markUnsent} from "./cloud/session.js";
import {renderLogin} from "./screens/login.js";
import {renderLanding} from "./screens/landing.js";
import {renderToday} from "./screens/today.js";
import {renderPath} from "./screens/path.js";
import {renderLearn} from "./screens/learn.js";
import {renderProfile} from "./screens/profile.js";
import {legalSlug,renderLegal} from "./screens/legal.js";
import {renderAdmin} from "./screens/admin.js";
import {cookieBar} from "./ui/pixel.js";
import {recheck} from "./ui/access.js";
import {track} from "./lib/track.js";
import {startLive} from "./ui/live.js";
import {dailyRun} from "./engine/habit-engine.js";
import {periodAt,PERIODS,skyOrb} from "./lib/atmosphere.js";
import {dayNo} from "./state/logic.js";
import {waitForAccess,setOnPaid,resumePendingPay} from "./ui/checkout.js";
import {renderOnboard,startPlan} from "./screens/onboard.js";
import {renderInstall,renderMoveIn} from "./screens/install.js";
import {env as pwaEnv} from "./ui/pwa.js";
import {takeMoveFromUrl,moveIn} from "./ui/move.js";
import {syncPush} from "./ui/push.js";
import {LEGAL_UPDATED} from "./content/legal.js";

function render(){
  document.documentElement.style.setProperty("--z",S.z||1);
  if(ovOpen())return;
  const ls=legalSlug();if(ls)return renderLegal(ls);
  if(location.pathname.replace(/\/$/,"")==="/yonetim")return renderAdmin();
  document.title="Sebat – namazı alışkanlık hâline getir";
  setAtmosphere();
  if(cloudEnabled&&(!signedIn()||session.loading)){tabs.hidden=true;
    // Giriş yapılmamış: satış sayfası; erişim kodu girilmiş, "Giriş yap" seçilmiş ya da linkle gelinmişse giriş ekranı.
    return S.paid||session.wantLogin||session.stage!=="email"||session.loading?renderLogin():renderLanding()}
  // Reklamdan /plan adresine gelen ya da "Ücretsiz analizi başlat" diyen: önce ücretsiz analiz (sorular), plan ekranında ödeme.
  // Ana ekrandan ilk açılış (iPhone'da veri Safari'den ayrı): önce taşıma kodu sorulur.
  if(!S.paid&&!S.started&&pwaEnv().standalone&&!S.skipMove){tabs.hidden=true;return renderMoveIn()}
  if(!S.paid){tabs.hidden=true;return S.funnel&&!S.started?renderOnboard():renderLanding()}
  if(!S.started){tabs.hidden=true;return renderOnboard()}
  // Plan başlayınca son adım: ana ekrana ekle (ana ekrandan açıldıysa gösterilmez)
  if(S.needInstall&&!pwaEnv().standalone){tabs.hidden=true;return renderInstall()}
  tabs.hidden=false;tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===S.tab?"page":"false"));
  ({bugun:renderToday,yol:renderPath,ogren:renderLearn,profil:renderProfile}[S.tab]||renderToday)();
}
setRender(render);

/* Günün atmosferi: kişinin şehrindeki gerçek vakitlerden dönem; uygulamanın tüm sekmelerinde canlı gökyüzü.
   Güneş/ay vaktin içindeki ilerlemeye göre yer değiştirir. Önizleme/test için ?atmo=sabah|kusluk|ogle|ikindi|aksam|yatsi (&atmop=0..1). */
const QS=new URLSearchParams(location.search),ATMO_PREVIEW=PERIODS.includes(QS.get("atmo"))?QS.get("atmo"):null,ATMO_P=QS.has("atmop")?+QS.get("atmop"):null;
let sky=null;
function setAtmosphere(){const root=document.documentElement,on=S.started&&S.paid&&!!S.city;
  document.body.classList.toggle("atmo",on);if(!on){delete root.dataset.period;return}
  if(!sky){sky=document.createElement("div");sky.className="sky";sky.setAttribute("aria-hidden","true");
    sky.innerHTML='<i class="sky-stars"></i><i class="sky-stars s2"></i><i class="sky-hz"></i><i class="sky-cloud c1"></i><i class="sky-cloud c2"></i><i class="sky-cloud c3"></i><i class="sky-orb"><b></b></i>';document.body.prepend(sky)}
  const pa=periodAt(timesFor(today()),now().min),k=ATMO_PREVIEW||pa.k,o=skyOrb(k,ATMO_P??(ATMO_PREVIEW?.5:pa.progress));
  if(root.dataset.period!==k)root.dataset.period=k;sky.dataset.orb=o.kind;sky.dataset.tab=S.tab||"bugun";
  sky.style.setProperty("--ox",o.x+"vw");sky.style.setProperty("--oy",o.y+"vh")}

/* Sekme değişince içerik sırayla yükselerek gelir (dakikalık yenilemelerde değil). */
function enter(){app.classList.remove("enter");void app.offsetWidth;app.classList.add("enter");clearTimeout(enter.t);enter.t=setTimeout(()=>app.classList.remove("enter"),700)}
tabs.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(S.tab===b.dataset.tab){scrollTo({top:0,behavior:"smooth"});return}S.tab=b.dataset.tab;save();render();enter();scrollTo(0,0)}));
/* Dakikalık yenileme; senin vakitlerinden biri girince (uygulama açıksa) zil çalar. */
let sig="",prev=null;setInterval(()=>{if(!S.started)return;daily();const W=win(),m=now().min,t=today(),st=Object.fromEntries(PRAY.map(v=>[v.k,stat(v.k,W,m)]));
  const mine=PRAY.filter(v=>S.habits.some(h=>h.k===v.k)),watch=mine.length?mine:PRAY;
  const entered=prev&&prev.t===t?watch.find(v=>prev.st[v.k]==="wait"&&st[v.k]==="cur"):null;prev={t,st};
  if(entered&&S.notif?.sound!==false&&!paused(t)){sfx.vakit();toast(`${entered.n} vakti girdi.`)}
  if(ovOpen()||document.querySelector(".sheetbg"))return;const s=Object.values(st).join()+t;if(s!==sig){sig=s;render()}else if(S.tab==="bugun")render()},60000);
/* Reklam bağlantısı: /plan → doğrudan plan oluşturma. PayTR sayfadan çıkarsa /?odeme=ok ile döner. */
{const q=new URLSearchParams(location.search),od=q.get("odeme");
  if(location.pathname.replace(/\/$/,"")==="/plan"){if(!S.paid&&!S.funnel){S.funnel=true;S.src=q.get("utm_source")||"plan";save()}history.replaceState(null,"","/"+location.search)}
  if(od){history.replaceState(null,"","/");if(od==="ok"&&S.pay?.email&&!S.paid)setTimeout(()=>{setOnPaid(startPlan);waitForAccess()},300);else if(od==="hata")setTimeout(()=>toast("Ödeme tamamlanamadı; kartından para çekilmedi."),300)}
  else resumePendingPay(()=>{if(!S.started)startPlan();else render()})}
/* Alışkanlık motoru: gün değişince geçmiş günlerin özeti kalıcı yazılır (idempotent); anonim geri dönüş sayacı. */
function daily(){if(!S.started)return;if(dailyRun(S,today()))save();
  const n=dayNo(),sent=(S.engine=S.engine||{}).sent=S.engine.sent||{};for(const d of [1,7,30])if(n>d&&!sent["d"+d]){sent["d"+d]=1;save();track("active_d"+d)}}
daily();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")daily()});
applyTheme();
if(cloudEnabled){onSave(markUnsent);import("./cloud/account.js").then(m=>m.start())}
/* Taşıma bağlantısıyla gelindiyse (Instagram → Safari, Safari → ana ekran, bilgisayar → telefon) planı bu cihaza al. */
{const mc=takeMoveFromUrl();if(mc&&!S.paid)moveIn(mc).then(()=>{toast("Planın bu cihaza taşındı.");render()}).catch(e=>toast(e.message))}
if(!S.started)track("visit");   // yeni müşteri ziyareti (panelde hunin ilk adımı)
render();enter();
setupSW();
startLive();
cookieBar();
recheck();syncPush();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")recheck()});
/* Rıza metni yayınlanmadan önce başlamış kullanıcılardan bir kez onay istenir. */
if(S.started&&!S.consent&&!location.pathname.startsWith("/yasal/"))openSheet(`<div class="hd"><div><b>Gizlilik onayı</b><span class="small">Bir kez soruyoruz</span></div></div>
<p>Namaz takibin dini inancını gösterebilecek bir veri; bu yüzden KVKK gereği açık onayını istiyoruz. Verilerin reklama kullanılmaz, istediğin an Profil'den silebilirsin.</p>
<p class="small" style="margin:8px 0 14px"><a href="/yasal/kvkk" data-legal="kvkk">Aydınlatma metni</a> · <a href="/yasal/riza" data-legal="riza">Açık rıza metni</a></p>
<button class="btn" id="rzok">Okudum, onaylıyorum</button><button class="link" id="rzno">Onaylamıyorum, verilerimi sil</button>`,bg=>{
  bg.querySelector("#rzok").addEventListener("click",()=>{S.consent={v:LEGAL_UPDATED,at:new Date().toISOString()};save();closeSheet()});
  bg.querySelector("#rzno").addEventListener("click",()=>{closeSheet();S.tab="profil";save();render();setTimeout(()=>document.getElementById("del")?.click(),300)});
  bg.querySelectorAll("[data-legal]").forEach(a=>a.addEventListener("click",closeSheet))});
