// Ödeme: plan hazır olunca "Planımı başlat" → bilgiler + sözleşme onayı → PayTR güvenli ödeme (iframe) →
// sunucu PayTR bildirimini alınca e-posta yetkilenir → bu cihaz etkinleşir → plan başlar.
// Sunucu: /api/pay (netlify/lib/pay-core.mjs). PayTR ayarlı değilse ön erişim kodu ile devam edilebilir.
import {CONFIG} from "../config.js";
import {S,save} from "../state/store.js";
import {openOv,closeOv,esc,toast} from "./dom.js";
import {claim,deviceId} from "./access.js";
import {openActivate} from "./activate.js";
import {track} from "../lib/track.js";
import {pixel} from "./pixel.js";

const API="/api/pay";
const ERR={email:"E-posta adresi geçerli görünmüyor.",name:"Adını ve soyadını yaz (ör. Ayşe Yılmaz).",phone:"Telefon numaranı yaz (ödeme kuruluşu fatura için istiyor).",consent:"Devam etmek için sözleşme onayını işaretle.",
  paytr:"Ödeme sayfası açılamadı. Biraz sonra tekrar dene.",paytr_unreachable:"Ödeme sağlayıcısına ulaşılamadı. Biraz sonra tekrar dene."};
let onPaidCb=null,polling=0,readyP=null;
/** Ödeme altyapısı açık mı (sunucu ayarı). Bir kez sorulur; ağ yoksa "bilinmiyor" → true sayılmaz. */
export function payReady(){return readyP||(readyP=fetch(`${API}?a=config`).then(r=>r.ok?r.json():{}).then(j=>!!j.ready).catch(()=>false))}

/** summary: plan özeti HTML (ör. "Akşam ve Yatsı ile başlıyorsun"). onPaid: erişim açılınca çağrılır. */
export function openCheckout({summary="",onPaid}){onPaidCb=onPaid;track("checkout_open");pixel("InitiateCheckout",{value:parseFloat(CONFIG.PRICE)||299,currency:"TRY"});
  const p=S.pay||{};
  openOv("Planını başlat",`<div class="co">
<div class="co-sum"><p class="co-l">Kişisel planın hazır</p>${summary}<ul class="co-feat"><li>66 günlük kişisel plan ve haftalık koçluk</li><li>14 ders, hareket animasyonları, hafız sesi</li><li>Vakit bildirimleri, kıble, zikirmatik, kaza takibi</li><li>Abonelik yok, tek seferlik · 2 cihaz</li></ul>
<p class="co-price">${CONFIG.PRICE}<small>KDV dahil · tek seferlik</small></p></div>
<label class="lbl2">Ad soyad<input class="inp" id="cn2" autocomplete="name" value="${esc(p.name||S.name||"")}"></label>
<label class="lbl2">E-posta<input class="inp" id="ce" type="email" inputmode="email" autocomplete="email" value="${esc(p.email||"")}" placeholder="Erişimin bu e-postaya bağlanır"></label>
<label class="lbl2">Telefon<input class="inp" id="cp" type="tel" inputmode="tel" autocomplete="tel" value="${esc(p.phone||"")}" placeholder="05xx xxx xx xx"></label>
<label class="consent"><input type="checkbox" id="cc"><span><a href="/yasal/satis" data-legal="satis">Mesafeli satış sözleşmesini</a> ve ön bilgilendirmeyi okudum, onaylıyorum. Dijital içerik hemen teslim edildiği için yasal cayma hakkım olmadığını; ${CONFIG.REFUND_DAYS} gün içinde <a href="/yasal/iade" data-legal="iade">iade</a> isteyebileceğimi biliyorum.</span></label>
<p class="err" id="cer"></p>
<p class="small co-safe">🔒 Ödeme lisanslı bir ödeme kuruluşu üzerinden alınır; kart bilgin bize ulaşmaz.</p>
<button class="link co-code" id="ccu">Zaten satın aldım / aktivasyon kodum var</button>
</div>`,`<button class="btn" id="cgo">Ödemeye geç · ${CONFIG.PRICE}</button><p class="pv-trust"><span>✓ ${CONFIG.REFUND_DAYS} gün koşulsuz iade</span><span>✓ Abonelik yok</span><span>🔒 Kart bilgin bize ulaşmaz</span></p>`,o=>{
    o.querySelectorAll("[data-legal]").forEach(a=>a.addEventListener("click",()=>{S.pay={...S.pay,name:val(o,"#cn2"),email:val(o,"#ce"),phone:val(o,"#cp")};save();closeOv()}));
    o.querySelector("#ccu").addEventListener("click",()=>{const cb=onPaidCb;closeOv();openActivate({onDone:()=>{if(S.paid&&cb)cb()}})});
    o.querySelector("#cgo").addEventListener("click",()=>pay(o));
  });
}
const val=(o,s)=>o.querySelector(s).value.trim();

async function pay(o){const er=o.querySelector("#cer"),b=o.querySelector("#cgo");er.textContent="";
  const body={name:val(o,"#cn2"),email:val(o,"#ce"),phone:val(o,"#cp"),consent:o.querySelector("#cc").checked,device:deviceId()};
  // Sunucuya gitmeden önce basit kontroller (sunucu da aynılarını yapar)
  if(body.name.split(/\s+/).filter(Boolean).length<2||body.name.length<5){er.textContent=ERR.name;o.querySelector("#cn2").focus();return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email)){er.textContent=ERR.email;o.querySelector("#ce").focus();return}
  if(body.phone.replace(/\D/g,"").length<10){er.textContent=ERR.phone;o.querySelector("#cp").focus();return}
  if(!body.consent){er.textContent=ERR.consent;return}
  b.disabled=true;b.textContent="Ödeme sayfası hazırlanıyor…";
  let r,j;try{r=await fetch(`${API}?a=start`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});j=await r.json().catch(()=>({}))}
  catch(e){er.textContent="İnternet bağlantısı yok. Bağlanınca tekrar dene.";b.disabled=false;b.textContent=`Ödemeye geç · ${CONFIG.PRICE}`;return}
  if(r.status===503){paymentClosed(o,body.email);return}
  if(!j.ok){er.textContent=(ERR[j.error]||ERR.paytr)+(j.error==="paytr"&&j.reason?` (${j.reason})`:"");b.disabled=false;b.textContent=`Ödemeye geç · ${CONFIG.PRICE}`;return}
  S.pay={name:body.name,email:body.email.toLowerCase(),phone:body.phone,oid:j.oid,at:Date.now()};save();track("pay_start");
  o.querySelector(".ov-b").innerHTML=`<iframe class="paytr" src="https://www.paytr.com/odeme/guvenli/${encodeURIComponent(j.token)}" title="PayTR güvenli ödeme" allow="payment"></iframe>`;
  o.querySelector(".ov-f").innerHTML=`<p class="small" style="text-align:center">Ödeme ekranı ödeme kuruluşuna aittir. Ödemen bitince plan kendiliğinden açılır.</p>`;
}

/** Ödeme altyapısı henüz açık değil: bunu açıkça söyle, erişim verme; isteyen ön kayıt bıraksın. */
function paymentClosed(o,email){
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><p class="co-big">🛠️</p><h2>Online ödeme henüz açık değil</h2>
<p>Ödeme altyapımızın kurulumu sürüyor; şu an kartla satın alma yapılamıyor ve ödeme alınmadan planın tam sürümü açılmıyor. Analizin ve plan önizlemen bu cihazda kayıtlı kalır.</p>
<label class="consent" style="justify-content:center"><input type="checkbox" id="wl"><span>Satış açılınca <b>${esc(email||"e-postama")}</b> haber verilsin. (E-postan yalnız bu duyuru için saklanır, sonra silinir.)</span></label>
<p class="err" id="wer"></p></div>`;
  o.querySelector(".ov-f").innerHTML=`<button class="btn" id="wgo">Haber ver</button><button class="link" id="wno">Kapat</button>`;
  o.querySelector("#wno").addEventListener("click",closeOv);
  o.querySelector("#wgo").addEventListener("click",async e=>{if(!o.querySelector("#wl").checked){o.querySelector("#wer").textContent="Onay kutusunu işaretle.";return}
    e.currentTarget.disabled=true;try{const r=await fetch("/api/waitlist",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email,consent:true})});
      if(!r.ok)throw 0;track("waitlist");toast("Tamam, satış açılınca haber vereceğiz.");closeOv()}catch(err){o.querySelector("#wer").textContent="Kaydedilemedi; biraz sonra tekrar dene.";e.currentTarget.disabled=false}})}

/** PayTR sonuç sayfasından (iframe içinden) gelen mesaj. */
addEventListener("message",e=>{if(e.origin!==location.origin||!e.data?.sebatPay)return;e.data.sebatPay==="ok"?waitForAccess():failed()});

function failed(){track("pay_fail");const o=document.querySelector(".ov");if(!o)return;
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><p class="co-big">😕</p><h2>Ödeme tamamlanamadı</h2><p>Kartından para çekilmedi. Kart bilgilerini kontrol edip tekrar deneyebilirsin.</p></div>`;
  o.querySelector(".ov-f").innerHTML=`<button class="btn" id="cre">Tekrar dene</button>`;o.querySelector("#cre").addEventListener("click",()=>openCheckout({onPaid:onPaidCb}))}

/** Ödeme bitti: sunucu PayTR bildirimini alana kadar (genelde birkaç saniye) e-postayla erişimi dener. */
export async function waitForAccess(){const email=S.pay?.email;if(!email)return;
  let o=document.querySelector(".ov");if(!o){openOv("Ödeme","","",()=>{});o=document.querySelector(".ov")}
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><span class="spin"></span><h2>Ödemen onaylanıyor</h2><p>Birkaç saniye sürer, bu ekranı kapatma.</p></div>`;
  const f=o.querySelector(".ov-f");if(f)f.innerHTML="";
  const my=++polling;let why="";
  for(let i=0;i<40&&my===polling;i++){
    try{await claim({order:S.pay.oid},email);S.pay={...S.pay,done:true};save();track("purchase");pixel("Purchase",{value:parseFloat(CONFIG.PRICE)||299,currency:"TRY"});return done()}
    catch(e){if(/cihazda|iade/.test(e.message)){why=e.message;break}}
    await new Promise(r=>setTimeout(r,i<10?2500:5000));
  }
  if(my!==polling)return;
  if(why){o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><p class="co-big">📱</p><h2>Erişim açılamadı</h2><p>${esc(why)}</p></div>`;if(f)f.innerHTML="";return}
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><p class="co-big">⏳</p><h2>Onay biraz gecikti</h2><p>Ödemen alındıysa erişimin birkaç dakika içinde açılır. Satış sayfasındaki “Satın aldım” ile <b>${esc(email)}</b> adresini yazarak da açabilirsin.</p></div>`;
  if(f)f.innerHTML=`<button class="btn" id="cwr">Tekrar kontrol et</button>`;o.querySelector("#cwr")?.addEventListener("click",waitForAccess);
}
function done(){toast("Hoş geldin! Planın başlıyor.");closeOv();const cb=onPaidCb;onPaidCb=null;if(cb)cb();}
export const setOnPaid=cb=>{onPaidCb=cb};
/**
 * Açılışta: ödeme başlatılmış ama sonucu görülmeden sayfa kapandı/yenilendiyse (iOS'ta sık olur) siparişi sessizce bir kez kontrol et.
 * Ödendiyse erişimi açıp planı başlatır; böylece kişi aynı planı ikinci kez ödemeye yönelmez.
 */
export async function resumePendingPay(onPaid){const p=S.pay;if(S.paid||!p?.oid||p.done||!p.email||Date.now()-(p.at||0)>6*3600e3)return;
  try{await claim({order:p.oid},p.email);S.pay={...p,done:true};save();track("purchase");pixel("Purchase",{value:parseFloat(CONFIG.PRICE)||299,currency:"TRY"});toast("Ödemen onaylandı. Planın başlıyor.");onPaid&&onPaid()}
  catch(e){/* ödenmemiş ya da henüz onaylanmamış: dokunma */}}
