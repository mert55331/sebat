// Ödeme: plan hazır olunca "Planımı başlat" → bilgiler + sözleşme onayı → PayTR güvenli ödeme (iframe) →
// sunucu PayTR bildirimini alınca e-posta yetkilenir → bu cihaz etkinleşir → plan başlar.
// Sunucu: /api/pay (netlify/lib/pay-core.mjs). PayTR ayarlı değilse ön erişim kodu ile devam edilebilir.
import {CONFIG} from "../config.js";
import {S,save} from "../state/store.js";
import {openOv,closeOv,esc,toast} from "./dom.js";
import {claim} from "./access.js";
import {track} from "../lib/track.js";
import {pixel} from "./pixel.js";

const API="/api/pay";
const ERR={email:"E-posta adresi geçerli görünmüyor.",name:"Adını ve soyadını yaz.",phone:"Telefon numaranı yaz (ödeme kuruluşu fatura için istiyor).",consent:"Devam etmek için sözleşme onayını işaretle.",
  paytr:"Ödeme sayfası açılamadı. Biraz sonra tekrar dene.",paytr_unreachable:"Ödeme sağlayıcısına ulaşılamadı. Biraz sonra tekrar dene."};
let onPaidCb=null,polling=0;

/** summary: plan özeti HTML (ör. "Akşam ve Yatsı ile başlıyorsun"). onPaid: erişim açılınca çağrılır. */
export function openCheckout({summary="",onPaid}){onPaidCb=onPaid;track("checkout_open");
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
<details class="co-code"><summary>Erişim kodum var</summary><input class="inp" id="ccd" placeholder="Erişim kodu" autocomplete="one-time-code"><button class="btn ghost" id="ccu" style="margin-top:8px">Kodla aç</button></details>
</div>`,`<button class="btn" id="cgo">Ödemeye geç · ${CONFIG.PRICE}</button>`,o=>{
    o.querySelectorAll("[data-legal]").forEach(a=>a.addEventListener("click",()=>{S.pay={...S.pay,name:val(o,"#cn2"),email:val(o,"#ce"),phone:val(o,"#cp")};save();closeOv()}));
    o.querySelector("#ccu").addEventListener("click",()=>{if(!val(o,"#ccd"))return;S.paid=true;save();track("code_used");done()});
    o.querySelector("#cgo").addEventListener("click",()=>pay(o));
  });
}
const val=(o,s)=>o.querySelector(s).value.trim();

async function pay(o){const er=o.querySelector("#cer"),b=o.querySelector("#cgo");er.textContent="";
  const body={name:val(o,"#cn2"),email:val(o,"#ce"),phone:val(o,"#cp"),consent:o.querySelector("#cc").checked};
  if(!body.consent){er.textContent=ERR.consent;return}
  b.disabled=true;b.textContent="Ödeme sayfası hazırlanıyor…";
  let r,j;try{r=await fetch(`${API}?a=start`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});j=await r.json().catch(()=>({}))}
  catch(e){er.textContent="İnternet bağlantısı yok. Bağlanınca tekrar dene.";b.disabled=false;b.textContent=`Ödemeye geç · ${CONFIG.PRICE}`;return}
  if(r.status===503){er.textContent="Online ödeme henüz açılmadı. Erişim kodun varsa aşağıdan kullanabilirsin.";o.querySelector(".co-code").open=true;b.disabled=false;b.textContent=`Ödemeye geç · ${CONFIG.PRICE}`;return}
  if(!j.ok){er.textContent=ERR[j.error]||ERR.paytr;b.disabled=false;b.textContent=`Ödemeye geç · ${CONFIG.PRICE}`;return}
  S.pay={name:body.name,email:body.email.toLowerCase(),phone:body.phone,oid:j.oid,at:Date.now()};save();track("pay_start");
  o.querySelector(".ov-b").innerHTML=`<iframe class="paytr" src="https://www.paytr.com/odeme/guvenli/${encodeURIComponent(j.token)}" title="PayTR güvenli ödeme" allow="payment"></iframe>`;
  o.querySelector(".ov-f").innerHTML=`<p class="small" style="text-align:center">Ödeme ekranı ödeme kuruluşuna aittir. Ödemen bitince plan kendiliğinden açılır.</p>`;
}

/** PayTR sonuç sayfasından (iframe içinden) gelen mesaj. */
addEventListener("message",e=>{if(e.origin!==location.origin||!e.data?.sebatPay)return;e.data.sebatPay==="ok"?waitForAccess():failed()});

function failed(){const o=document.querySelector(".ov");if(!o)return;
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><p class="co-big">😕</p><h2>Ödeme tamamlanamadı</h2><p>Kartından para çekilmedi. Kart bilgilerini kontrol edip tekrar deneyebilirsin.</p></div>`;
  o.querySelector(".ov-f").innerHTML=`<button class="btn" id="cre">Tekrar dene</button>`;o.querySelector("#cre").addEventListener("click",()=>openCheckout({onPaid:onPaidCb}))}

/** Ödeme bitti: sunucu PayTR bildirimini alana kadar (genelde birkaç saniye) e-postayla erişimi dener. */
export async function waitForAccess(){const email=S.pay?.email;if(!email)return;
  let o=document.querySelector(".ov");if(!o){openOv("Ödeme","","",()=>{});o=document.querySelector(".ov")}
  o.querySelector(".ov-b").innerHTML=`<div class="co-wait"><span class="spin"></span><h2>Ödemen onaylanıyor</h2><p>Birkaç saniye sürer, bu ekranı kapatma.</p></div>`;
  const f=o.querySelector(".ov-f");if(f)f.innerHTML="";
  const my=++polling;let why="";
  for(let i=0;i<40&&my===polling;i++){
    try{await claim(email);S.pay={...S.pay,done:true};save();track("purchase");pixel("Purchase",{value:parseFloat(CONFIG.PRICE)||299,currency:"TRY"});return done()}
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
