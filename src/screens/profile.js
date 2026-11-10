import {ANCHORS,BARRIERS,LEARN} from "../content/coach.js";
import {CITIES,PRAY} from "../content/vakit.js";
import {addDays} from "../lib/time.js";
import {readyScreen} from "./lesson.js";
import {togglePause} from "./today.js";
import {dayNo,fem,learning,planTxt,today} from "../state/logic.js";
import {S,replaceState,save} from "../state/store.js";
import {env,openInstall} from "../ui/pwa.js";
import {pushState,pushOn,enablePush,disablePush,testPush} from "../ui/push.js";
import {setTheme,setCalm} from "../ui/theme.js";
import {sfx} from "../ui/sound.js";
import {session,signedIn} from "../cloud/session.js";
import {app,esc,render,toast,openSheet,closeSheet} from "../ui/dom.js";
import {ico} from "../ui/icons.js";
import {CONFIG} from "../config.js";
import {planProfile} from "../lib/plan.js";
import {legalLinks} from "./legal.js";
import {setCookie} from "../ui/pixel.js";
import {track} from "../lib/track.js";
import {canBackup,backupOn,enableBackup,disableBackup,exportJSON,importJSON} from "../ui/backup.js";
import {cityCard,cityFromList,cityFromPosition} from "../ui/location.js";

export function renderProfile(){
  const sel=(id,opts,cur)=>`<select id="${id}">${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]===cur?"selected":""}>${o[1]}</option>`).join("")}</select>`;
  const days=Object.values(S.log).filter(L=>Object.keys(L).length).length,cnt=Object.values(S.log).reduce((a,L)=>a+Object.keys(L).length,0),memo=Object.values(S.memo).filter(Boolean).length;
  app.innerHTML=`<div class="phero"><span class="av">${esc(S.name.charAt(0).toUpperCase())}</span><span class="t"><b>${esc(S.name)}</b><span>${planProfile(S).name} · ${esc(S.city.name)}</span></span>
<div class="ph-st"><span><b>${Math.min(dayNo(),66)}</b>gün</span><span><b>${days}</b>namazlı gün</span><span><b>${cnt}</b>vakit</span><span><b>${memo}</b>ezber</span></div></div>
<p class="sec" style="margin-top:4px">Planım</p>
<div class="card"><p style="font-weight:600">Neden başladım</p><textarea class="inp" id="why" style="min-height:70px;font-size:17px;margin-top:6px">${esc(S.why)}</textarea>
<p style="font-weight:600;margin-top:10px">Engellerim</p><div class="chips" style="margin-top:6px">${BARRIERS.map(b=>`<button class="chip" data-br="${b[0]}" aria-pressed="${S.barriers.includes(b[0])}">${b[2]} ${b[1]}</button>`).join("")}</div></div>
${learning()?"":`<div class="card" style="margin-top:12px"><p style="font-weight:600;margin-bottom:4px">Vakitlerim ve planlarım</p>${PRAY.map(v=>{const on=S.habits.some(h=>h.k===v.k);return `<div class="sw"><span>${v.n}${on?`<small>${S.plans[v.k]?"Plan: "+planTxt(v.k):"Plan yok"}</small>`:"<small>Takipte değil</small>"}</span><span style="display:flex;gap:8px;align-items:center">${on?sel("pl-"+v.k,[["","Plan seç"],...(v.k==="sabah"?ANCHORS.sabah:ANCHORS.def).map(a=>[a,a])],S.plans[v.k]||""):""}<button class="tog" data-hb="${v.k}" aria-pressed="${on}" aria-label="${v.n}"></button></span></div>`}).join("")}</div>`}
<p class="sec">Hatırlatmalar</p>
<div class="card"><div class="sw"><span class="si">${ico("zil")}</span><span class="sl">Vakit bildirimleri<small>${pushNote()}</small></span>${pushState()==="install"?'<button class="pill" id="pinst">Ana ekrana ekle</button>':`<button class="tog" id="pt" aria-pressed="${pushOn()}" ${pushState()==="ok"||pushOn()?"":"disabled"}></button>`}</div>
<div class="sw"><span class="si">${ico("takvim")}</span><span class="sl">Hangi vakitler</span><span class="seg" role="group" aria-label="Hangi vakitler">${[["mine","Benim vakitlerim"],["all","Beş vakit"]].map(([v,l])=>`<button data-nall="${v}" aria-pressed="${(S.notif.all?"all":"mine")===v}">${l}</button>`).join("")}</span></div>
<div class="sw"><span class="si">${ico("saat")}</span><span class="sl">Vakit çıkmadan hatırlat</span>${sel("nb",[["0","Kapalı"],["15","15 dk önce"],["30","30 dk önce"],["60","1 saat önce"]],String(S.notif.before??30))}</div>
<div class="sw"><span class="si">${ico("ay")}</span><span class="sl">Gece sessiz saatleri<small>23:00–06:00 bildirim yok (sabah vakti hariç)</small></span><button class="tog" id="nq" aria-pressed="${S.notif.quiet!==false}"></button></div>
${pushOn()?'<div class="sw"><span class="si">${ico("telefon")}</span><span class="sl">Deneme<small>Bildirimlerin geldiğini kontrol et</small></span><button class="pill" id="ptest">Test bildirimi gönder</button></div>':""}
<div class="sw"><span class="si">${ico("ses")}</span><span class="sl">Vakit girince ses<small>Uygulama açıkken zil çalar</small></span><button class="tog" id="vs" aria-pressed="${S.notif.sound!==false}"></button></div>
<div class="sw"><span class="si">${ico("tesbih")}</span><span class="sl">Uygulama sesleri<small>Zikirmatik, işaretleme, kıble</small></span><button class="tog" id="snd" aria-pressed="${S.sound!==false}"></button></div></div>
<p class="sec">Destekçi</p>
<div class="card buddy"><span class="si big">${ico("kalp")}</span><p>Bir yakınına yolunu anlat, sana dua etsin ve arada sorsun. Davetle o da Sebat’ı tanır; senin vakitlerini ve ilerlemeni görmez.</p><input class="inp" id="bd" placeholder="Destekçinin adı (isteğe bağlı)" value="${esc(S.buddy)}" style="margin-top:10px;font-size:17px"><button class="btn ghost" id="bdb" style="margin-top:8px">Davet gönder</button></div>
<p class="sec">Genel</p>
<div class="card"><div class="sw"><span class="si">${ico("konum")}</span><span class="sl">Konum<small>${esc(S.city.name)}${S.city.precise?" · tam konum":""}</small></span>${sel("ct",[["","Şehir seç"],...CITIES.map(c=>[c[0],c[0]])],"")}</div>
${navigator.geolocation?`<div class="sw"><span class="si">${ico("kible")}</span><span class="sl">Telefonun konumu<small>En doğru vakitler ve kıble</small></span><button class="pill" id="geo">📍 Kullan</button></div>`:""}
${fem()?`<div class="sw"><span class="si">${ico("kalp")}</span><span class="sl">Özel gün modu<small>Açıkken kaza sayılmaz</small></span><button class="tog" id="pz" aria-pressed="${!!S.pauseFrom}"></button></div>`:""}
<div class="sw"><span class="si">${ico("gunes")}</span><span class="sl">Görünüm</span><span class="seg" role="group" aria-label="Görünüm">${[["system","Sistem"],["light","Gündüz"],["dark","Gece"]].map(([v,l])=>`<button data-th="${v}" aria-pressed="${(S.theme||"system")===v}">${l}</button>`).join("")}</span></div>
<div class="sw"><span class="si">${ico("filiz")}</span><span class="sl">Huzur teması<small>Şeffaf yüzeyler, yumuşak renkler</small></span><button class="tog" id="calm" aria-pressed="${S.calm!==false}" aria-label="Huzur teması"></button></div>
<div class="sw"><span class="si">${ico("yazi")}</span><span class="sl">Büyük yazı</span><button class="tog" id="zz" aria-pressed="${S.z>1}"></button></div>
${env().standalone?"":`<div class="sw"><span class="si">${ico("telefon")}</span><span class="sl">Ana ekrana ekle<small>Uygulama gibi açılır, internetsiz çalışır</small></span><button class="pill" id="ins">Nasıl?</button></div>`}</div>
${signedIn()?`<p class="sec">Hesap</p>
<div class="card"><div class="sw"><span class="si">${ico("kisi")}</span><span class="sl">E-posta<small>${esc(session.owner.email||"")}</small></span><button class="pill" id="lo">Çıkış yap</button></div>
<p class="small" style="padding:8px 0 0">İlerlemen hesabına kaydediliyor; başka bir telefonda aynı e-postayla giriş yaparsan kaldığın yerden devam edersin.</p></div>`:""}
<p class="sec">Verilerim</p>
<div class="card">${canBackup()?`<div class="sw"><span class="si">${ico("kalkan")}</span><span class="sl">Buluta yedekle<small>${backupOn()?(S.backup.at?`Uçtan uca şifreli · son yedek: ${new Date(S.backup.at).toLocaleString("tr-TR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}`:"Açık"):"Telefon değişince ilerlemen geri gelir. Cihazında, yalnız senin bildiğin kurtarma koduyla şifrelenir; biz bile okuyamayız."}</small></span><button class="tog" id="bk1" aria-pressed="${backupOn()}"></button></div>`:""}
<div class="sw"><span class="si">${ico("kitap")}</span><span class="sl">Verilerimi indir<small>Tüm kayıtların, JSON dosyası olarak</small></span><button class="pill" id="exp">İndir</button></div>
<div class="sw"><span class="si">${ico("takvim")}</span><span class="sl">Dosyadan geri yükle<small>Daha önce indirdiğin Sebat dosyası</small></span><button class="pill" id="impb">Seç</button><input type="file" id="imp" accept="application/json,.json" hidden></div></div>
<p class="sec">Yasal ve gizlilik</p>
<div class="card"><div class="legal-links">${legalLinks()}</div>
${CONFIG.META_PIXEL?`<div class="sw"><span class="sl">Çerez tercihi<small>Pazarlama ölçümü (Meta pikseli)</small></span><span class="seg" role="group" aria-label="Çerez tercihi">${[["need","Zorunlu"],["all","Hepsi"]].map(([v,l])=>`<button data-ck="${v}" aria-pressed="${(S.cookie||"need")===v}">${l}</button>`).join("")}</span></div>`:""}
<div class="sw"><span class="sl">Verilerimi sil<small>İlerleme, ayarlar, bildirim aboneliği${signedIn()?" ve hesabın":""} silinir; geri alınamaz.</small></span><button class="pill" id="del" style="background:var(--warn-soft);color:var(--warn)">Sil</button></div></div>
${isAdmin()?`<details class="card" style="margin-top:12px"><summary style="font-weight:600;cursor:pointer">Yönetim</summary>
<p class="small" style="margin:8px 0">Netlify'daki ACCESS_ADMIN_KEY ile çalışır (anahtar yalnız bu cihazda saklanır).</p>
<input class="inp" id="ak" type="password" placeholder="Yönetici anahtarı" value="${esc(adminKey())}" style="font-size:16px">
<input class="inp" id="ae" type="email" placeholder="Müşteri e-postası" style="font-size:16px;margin-top:8px">
<div class="chips" style="margin-top:8px"><button class="chip" data-adm="grant">Erişim ver</button><button class="chip" data-adm="revoke">Erişimi kapat</button><button class="chip" data-adm="code">Yeni aktivasyon kodu</button><button class="chip" data-adm="reset">Cihazları sıfırla</button><button class="chip" id="ast">Son 7 gün istatistik</button></div>
<div id="aout" class="small" style="margin-top:8px;white-space:pre-wrap"></div></details>`:""}
${isAdmin()?`<details class="card" style="margin-top:12px"><summary style="font-weight:600;cursor:pointer">Demo araçları</summary>
<div class="sw"><span>Yolun kaçıncı günü?</span>${sel("dj",Array.from({length:66},(_,i)=>[String(i+1),String(i+1)]),String(Math.min(dayNo(),66)))}</div>
<div class="sw"><span>Saat kilidini kaldır</span><button class="tog" id="lk" aria-pressed="${S.lockOff}"></button></div>
${learning()?`<div class="sw"><span>Bugünün ders kilidini aç</span><button class="pill" id="ul">Aç</button></div><div class="sw"><span>Tüm dersleri bitir</span><button class="pill" id="fl">Bitir</button></div>`:`<div class="sw"><span>Haftalık değerlendirmeyi göster</span><button class="pill" id="ck">Göster</button></div>`}
</details>
`:""}
<p class="small" id="ver" style="text-align:center;margin:18px 0 0">Sebat · sürüm ${__APP_VERSION__}</p>`;
  const $=id=>document.getElementById(id);
  $("why").addEventListener("change",e=>{S.why=e.target.value.trim();save();toast("Kaydedildi.")});
  app.querySelectorAll("[data-br]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.br;S.barriers=S.barriers.includes(k)?S.barriers.filter(x=>x!==k):[...S.barriers,k];save();render()}));
  app.querySelectorAll("[id^=pl-]").forEach(s=>s.addEventListener("change",e=>{const k=e.target.id.slice(3);if(e.target.value)S.plans[k]=e.target.value;else delete S.plans[k];save();toast("Plan güncellendi.");render()}));
  app.querySelectorAll("[data-hb]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.hb;if(S.habits.some(h=>h.k===k)){if(S.habits.length===1)return toast("En az bir vakit kalmalı.");S.habits=S.habits.filter(h=>h.k!==k)}else S.habits.push({k,from:today()});save();render()}));
  $("vs").addEventListener("click",()=>{S.notif.sound=S.notif.sound===false;save();if(S.notif.sound)sfx.vakit();render()});
  $("snd").addEventListener("click",()=>{S.sound=S.sound===false;save();if(S.sound)sfx.done();render()});
  $("pt")?.addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;
    try{if(pushOn()){await disablePush();toast("Bildirimler kapandı.")}else{await enablePush();toast("Bildirimler açık. Vakit girince haber vereceğim.")}}
    catch(err){toast(pushError(err))}render()});
  $("pinst")?.addEventListener("click",openInstall);
  $("ptest")?.addEventListener("click",async e=>{const b=e.currentTarget;b.textContent="Gönderiliyor…";try{await testPush();toast("Test bildirimi gönderildi; birkaç saniyede gelir.")}catch(err){toast("Test bildirimi gönderilemedi. Bildirimleri kapatıp yeniden aç.")}b.textContent="Test bildirimi gönder"});
  app.querySelectorAll("[data-nall]").forEach(b=>b.addEventListener("click",()=>{S.notif.all=b.dataset.nall==="all";save();render()}));
  $("calm").addEventListener("click",()=>{setCalm(S.calm===false);render()});
  $("nq").addEventListener("click",()=>{S.notif.quiet=S.notif.quiet===false;save();render()});
  $("nb").addEventListener("change",e=>{S.notif.before=+e.target.value;save()});
  $("bdb").addEventListener("click",async()=>{S.buddy=$("bd").value.trim();save();const url=location.origin+"/?davet=1";
    const text=`${S.buddy?S.buddy+", ":""}66 günde namazı alışkanlık hâline getirmek için Sebat’la bir yola başladım. Bana dua eder misin, arada da “nasıl gidiyor?” diye sorar mısın?`;
    if(navigator.share){try{await navigator.share({title:"Sebat",text,url});return}catch(e){if(e?.name==="AbortError")return}}
    (navigator.clipboard?navigator.clipboard.writeText(text+" "+url):Promise.reject()).then(()=>toast("Davet mesajı kopyalandı; istediğin yerden gönder."),()=>toast(url))});
  // Konum değişikliği onaylatılır: yeni yerin vakitleri ve kıblesi gösterilir.
  const confirmCity=c=>openSheet(`<div class="hd"><div><b>Konumun doğru mu?</b><span class="small">Vakitler ve kıble buna göre değişecek.</span></div></div>${cityCard(c)}<button class="btn" id="cy">Evet, bu konumu kullan</button><button class="link" id="cn">Vazgeç</button>`,bg=>{
    bg.querySelector("#cy").addEventListener("click",()=>{S.city=c;save();closeSheet();toast(`Konum: ${c.name}. Vakitler güncellendi.`);render()});
    bg.querySelector("#cn").addEventListener("click",()=>{closeSheet();render()})});
  $("ct").addEventListener("change",e=>{const c=cityFromList(e.target.value);if(c)confirmCity(c)});
  $("geo")?.addEventListener("click",e=>{const b=e.currentTarget;b.textContent="Alınıyor…";
    navigator.geolocation.getCurrentPosition(p=>{b.textContent="📍 Kullan";confirmCity(cityFromPosition(p))},()=>{b.textContent="📍 Kullan";toast("Konum izni verilmedi.")},{timeout:10000,enableHighAccuracy:true})});
  $("pz")?.addEventListener("click",togglePause);
  $("ins")?.addEventListener("click",openInstall);
  $("lo")?.addEventListener("click",()=>{if(confirm("Çıkış yapılsın mı? İlerlemen hesabında kalır."))import("../cloud/account.js").then(m=>m.logout())});
  app.querySelectorAll("[data-th]").forEach(b=>b.addEventListener("click",()=>{setTheme(b.dataset.th);render()}));
  $("zz").addEventListener("click",()=>{S.z=S.z>1?1:1.15;save();render()});
  $("dj")?.addEventListener("change",e=>{const ns=addDays(today(),-(+e.target.value-1));S.habits.forEach(h=>h.from=ns);S.start=ns;S.startMin=null;S.lastCheck=ns;S.pauses=[];S.pauseFrom=null;save();toast(`Gün ${e.target.value}`);render()});
  $("lk")?.addEventListener("click",()=>{S.lockOff=!S.lockOff;save();render()});
  $("ck")?.addEventListener("click",()=>{S.lastCheck=addDays(today(),-7);S.tab="bugun";save();render()});
  const out=t=>{$("aout").textContent=t};
  app.querySelectorAll("[data-adm]").forEach(b=>b.addEventListener("click",async()=>{const key=$("ak").value.trim(),email=$("ae").value.trim();setAdminKey(key);
    try{const r=await fetch(`/api/access?a=${b.dataset.adm}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({key,email})});const j=await r.json();
      out(r.status===401?"Anahtar yanlış ya da Cloudflare'de ACCESS_ADMIN_KEY tanımlı değil.":j.ok?`Tamam: ${email} · ${b.textContent}${j.code?`\nAktivasyon kodu (alıcıya gönder, tek kullanımlık, 30 gün): ${j.code}`:""}`:`Olmadı: ${j.error||"kayıt yok"}`)}catch(e){out("Sunucuya ulaşılamadı.")}}));
  $("ast")?.addEventListener("click",async()=>{const key=$("ak").value.trim();setAdminKey(key);
    try{const r=await fetch(`/api/stats?key=${encodeURIComponent(key)}`);if(!r.ok)return out("Anahtar yanlış.");const j=await r.json();
      out(j.days.slice(0,7).map(d=>`${d.day}: `+j.events.filter(e=>d[e]).map(e=>`${e} ${d[e]}`).join(", ")||"-").join("\n"))}catch(e){out("Sunucuya ulaşılamadı.")}});
  $("ul")?.addEventListener("click",()=>{delete S.lessonDay[today()];S.tab="bugun";save();render()});
  $("fl")?.addEventListener("click",()=>{LEARN.forEach((_,i)=>S.lessons[i]=true);save();readyScreen()});
  app.querySelectorAll("[data-ck]").forEach(b=>b.addEventListener("click",()=>{setCookie(b.dataset.ck);render()}));
  $("del").addEventListener("click",deleteAll);
  $("bk1")?.addEventListener("click",async e=>{e.currentTarget.disabled=true;try{if(backupOn()){await disableBackup(true);toast("Yedek kapandı ve buluttaki kopya silindi.")}else{const code=await enableBackup();track("backup_on");showRecovery(code);return}}catch(err){toast("Yedek şu an güncellenemedi; internetini kontrol et.")}render()});
  $("exp").addEventListener("click",()=>{exportJSON();track("export")});
  $("impb").addEventListener("click",()=>$("imp").click());
  $("imp").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;if(!confirm("Bu cihazdaki ilerleme, dosyadakiyle değiştirilsin mi?"))return;
    try{await importJSON(f);toast("Veriler geri yüklendi.");render()}catch(err){toast(err.message||"Dosya okunamadı.")}});
  // Yönetici modu: sürüm satırına 7 kez dokun (yalnız bu cihazda demo araçlarını açar/kapatır).
  let taps=0;$("ver").addEventListener("click",()=>{if(++taps<7)return;taps=0;S.admin=!S.admin;save();toast(S.admin?"Yönetici modu açık.":"Yönetici modu kapalı.");render()});
}

const AK="sebat-admin-key";
const adminKey=()=>{try{return localStorage.getItem(AK)||""}catch(e){return""}};
const setAdminKey=k=>{try{localStorage.setItem(AK,k)}catch(e){/* yok */}};
/** Kurtarma kodu bir kez gösterilir; kaydettiği onaylanmadan kapanmaz. */
function showRecovery(code){openSheet(`<div class="hd"><div><b>Kurtarma kodun</b><span class="small">Bunu bir yere kaydet</span></div></div>
<p>Yedeğin bu kodla şifrelendi. Telefon değiştirdiğinde yedeği açmak için gerekecek. <b>Kodu kaybedersen yedek açılamaz</b>; biz de göremeyiz.</p>
<p class="rcode" id="rc">${code}</p><button class="btn ghost" id="rcp">Kopyala</button>
<label class="consent"><input type="checkbox" id="rok"><span>Kodu güvenli bir yere kaydettim.</span></label><button class="btn" id="rdone" disabled>Tamam</button>`,bg=>{
  bg.querySelector("#rcp").addEventListener("click",()=>navigator.clipboard?.writeText(code).then(()=>toast("Kopyalandı."),()=>{}));
  bg.querySelector("#rok").addEventListener("change",e=>{bg.querySelector("#rdone").disabled=!e.target.checked});
  bg.querySelector("#rdone").addEventListener("click",()=>{closeSheet();toast("Yedek açık.");render()});
  bg.addEventListener("click",e=>{if(e.target===bg)e.stopImmediatePropagation()},true)})}

const isAdmin=()=>import.meta.env.DEV||!!S.admin||(signedIn()&&CONFIG.ADMINS.includes((session.owner.email||"").toLowerCase()));

/** Verilerimi sil: bildirim aboneliği sunucudan, hesap (varsa) Firebase'den, ilerleme cihazdan silinir. */
async function deleteAll(){
  if(!confirm("Tüm ilerlemen, ayarların"+(signedIn()?", hesabın":"")+" ve bildirim aboneliğin silinsin mi? Bu işlem geri alınamaz."))return;
  track("delete");
  if(pushOn())await disablePush().catch(()=>{});
  await disableBackup(true).catch(()=>{});
  if(signedIn()){try{await (await import("../cloud/account.js")).deleteAccount();return}catch(e){toast(String(e?.message||"Hesap silinemedi. Çıkış yapıp tekrar giriş yaptıktan sonra dene."));return}}
  replaceState();try{localStorage.clear()}catch(e){/* yok */}
  location.replace("/");
}

function pushNote(){const st=pushState();
  if(pushOn())return"Açık · vakit girince ve çıkmadan önce";
  if(st==="install")return"iPhone’da bildirim için önce Sebat’ı ana ekrana ekle";
  if(st==="unsupported")return"Bu tarayıcı bildirimleri desteklemiyor";
  if(st==="denied")return"İzin verilmedi: telefon ayarlarından Sebat’a bildirim izni ver";
  return"Uygulama kapalıyken de vakitleri haber verir"}
function pushError(e){const m=String(e?.message||e);
  if(m==="denied")return"Bildirim izni verilmedi. Telefon ayarlarından açabilirsin.";
  if(m==="install")return"iPhone’da önce Sebat’ı ana ekrana ekle.";
  if(m.startsWith("server"))return"Bildirim sunucusuna ulaşılamadı. Biraz sonra tekrar dene.";
  return"Bildirimler açılamadı ("+m+")."}
