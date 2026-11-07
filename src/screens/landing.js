// İlk ekran (tanıtım ve satış): uygulamanın ekranından bir görünüm, özellikler, nasıl çalıştığı, 66 günlük yol, fiyat, SSS.
import {openCheckout} from "../ui/checkout.js";
import {claim} from "../ui/access.js";
import {legalLinks} from "./legal.js";
import {track} from "../lib/track.js";
import {CONFIG,SELLER} from "../config.js";
import ICON from "../assets/logo.svg";
import {cloudEnabled} from "../cloud/config.js";
import {session} from "../cloud/session.js";
import {PHASE4} from "../content/coach.js";
import {S,save} from "../state/store.js";
import {app,render,esc} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";

/** Telefon çerçevesinde uygulamanın Bugün ekranından bir kesit (görsel; gerçek veri değil). */
function phone(){
  const rows=[["sabah","Sabah","06:00",true],["ogle","Öğle","12:53",true],["ikindi","İkindi","15:42",true],["aksam","Akşam","18:10",false],["yatsi","Yatsı","19:31",false]];
  const R=2*Math.PI*30;
  return`<div class="phone" aria-hidden="true"><div class="ph-scr">
<div class="ph-top"><span class="ph-av">A</span><span><b>Selam Ayşe</b><small>Gün 12 · İstanbul</small></span></div>
<div class="ph-next" style="background:var(--v-aksam-g);color:var(--v-aksam-t)"><div class="ph-ring"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="30" fill="none" stroke-width="6" style="stroke:color-mix(in srgb,currentColor 14%,transparent)"/><circle class="ph-prog" cx="36" cy="36" r="30" fill="none" stroke-width="6" stroke-linecap="round" stroke-dasharray="${R.toFixed(1)}" style="stroke:var(--v-aksam-c)" transform="rotate(-90 36 36)"/></svg><span>${vIcon("aksam")}</span></div>
<div><small>SIRADAKİ · AKŞAM</small><b>1<i>sa</i> 23<i>dk</i></b><em>18:10’da vakit giriyor</em></div></div>
<div class="ph-list">${rows.map(([k,n,t,d])=>`<div class="ph-row"><span class="ph-ic">${vIcon(k)}</span><span><b>${n}</b><small>${t}</small></span><span class="ph-k ${d?"on":""}">${d?ico("tik"):""}</span></div>`).join("")}</div>
<div class="ph-tools">${[["kible","Kıble"],["tesbih","Zikir"],["takvim","Kaza"],["kitap","Dualar"]].map(([i,n])=>`<span><i>${ico(i)}</i>${n}</span>`).join("")}</div>
<div class="ph-tip"><b>Günün hatırlatması</b>Vakit girdikten sonraki ilk 10 dakika, günün en kolay anıdır.</div>
</div></div>
<div class="badge b1">${ico("tik")} İkindi kılındı</div><div class="badge b2">${ico("kible")} Kıble 152°</div>`}

export function renderLanding(){
  const launched=CONFIG.SHOP_URL!=="#";
  const feats=[
    ["filiz","Bilmiyorsan öğrenerek başla","Günde 5 dakikalık 14 dersle abdestten son oturuşa kadar. Her hareketi figürle adım adım izle."],
    ["takvim","Vakit takibi ve hatırlatma","Şehrine göre vakitler, vakit girince bildirim. Kaçırırsan kaza olarak kaydedilir; seri baskısı yok."],
    ["ses","Hafız sesiyle","Fatiha, sureler ve namaz duaları hafız sesiyle. Kur’an-ı Kerim’in 114 suresini 5 hafızdan dinle."],
    ["kible","Kıble ve zikirmatik","Pusulalı kıble bulucu, namaz sonrası tesbihat için zikirmatik, kaza takibi."]
  ];
  const steps=[["Ücretsiz analiz","1 dakikalık sorular: namazı biliyor musun, hangi vakitleri kılıyorsun, seni ne zorluyor, günün nasıl geçiyor."],["Analiz sonucun ve planın","Nereden başlayacağını, ilk adımını ve 66 günlük yolunu görürsün. Planın tamamını tek seferlik ödemeyle açarsın."],["Her gün küçük bir adım","Vakit girince hatırlatma, kaçırınca çözüm önerisi, haftada bir değerlendirme."]];
  const faq=[["İnternet olmadan çalışır mı?","Evet. Ana ekrana ekledikten sonra vakitler, dersler ve takip internetsiz çalışır. Kur’an dinlemek için bir kez internet gerekir."],
    ["Telefonumu değiştirirsem ne olur?","Erişimin satın aldığın e-postaya bağlı: yeni telefonda “Satın aldım”a dokunup e-postanı yazman yeterli (en fazla 2 cihaz). İlerleme kayıtların telefonunda tutulur."],
    ["Nasıl teslim edilir, iade var mı?","Dijital bir üründür; ödeme onaylanınca erişimin hemen açılır. ${CONFIG.REFUND_DAYS} gün içinde gerekçe göstermeden iade isteyebilirsin."],
    ["Kadınlar için özel gün modu var mı?","Var. Açıkken namaz beklenmez, kaza sayılmaz; bittiğinde kaldığın yerden devam edersin."],
    ["Abonelik mi?","Hayır, tek seferlik ödeme. Bütün özellikler ve sonraki güncellemeler dahil."]];
  app.innerHTML=`<div class="land">
<header class="l-top"><p class="brand"><img src="${ICON}" alt="">Sebat</p>${cloudEnabled?'<button class="link l-login" id="lgn">Giriş yap</button>':""}</header>
<section class="l-hero">
  <div class="l-copy">
    <p class="l-eyebrow">Kişisel namaz koçu · 66 gün</p>
    <h1>Namazı hayatının kalıcı bir parçası yap.</h1>
    <p class="lead">1 dakikalık <b>ücretsiz analizle</b> nerede olduğunu gör: namaz bilgin, kıldığın vakitler, seni zorlayanlar. Sonra sana özel 66 günlük planla adım adım ilerle.</p>
    <div class="l-cta"><button class="btn" id="buy">Ücretsiz analizi başlat</button><p class="small l-sub">1 dakika · kayıt gerekmez · kişisel plan ${CONFIG.PRICE}, tek seferlik</p><div class="l-trust"><span>✓ Sana göre 66 günlük yol</span><span>✓ Şehrine göre vakitler</span><span>✓ ${CONFIG.REFUND_DAYS} gün iade</span></div><button class="link" id="has">${launched?"Satın aldım, uygulamayı aç":"Satın aldım / erişim kodum var"}</button></div>
    <div id="box" hidden><p class="small" style="margin:0 0 6px">Ödemede kullandığın e-posta adresini yaz; bu cihazda uygulaman açılsın (en fazla 2 cihaz).</p><input class="inp" id="pe" type="email" placeholder="E-posta adresin" autocomplete="email" inputmode="email"><p class="err" id="per"></p><button class="btn" id="claim">Erişimimi aç</button>
${launched?"":`<p class="small" style="margin:14px 0 6px">Satış başlamadan önce: ön erişim kodu</p><input class="inp" id="cd" placeholder="Erişim kodu" autocomplete="one-time-code"><p class="err" id="er"></p><button class="btn ghost" id="use">Kodla aç</button>`}</div>
  </div>
  <div class="l-visual">${phone()}</div>
</section>
<section class="l-sec"><h2>Neler var?</h2><div class="l-feats">${feats.map(([i,t,d])=>`<div class="l-feat"><span class="tic">${ico(i)}</span><b>${t}</b><p>${d}</p></div>`).join("")}</div></section>
<section class="l-sec"><h2>Nasıl çalışır?</h2><ol class="l-steps">${steps.map(([t,d],i)=>`<li><span class="l-n">${i+1}</span><span><b>${t}</b><p>${d}</p></span></li>`).join("")}</ol></section>
<section class="l-sec"><h2>66 günlük yol</h2><p class="lead" style="margin-top:-6px">Araştırmalar bir alışkanlığın çoğu insanda iki ay civarında oturduğunu gösteriyor. Yol dört aşamada ilerler:</p>
  <div class="l-path">${PHASE4.map((p,i)=>`<div class="l-ph" style="--w:${p.t-p.f+1}"><span class="l-bar"></span><b>${p.n}</b><small>Gün ${p.f}–${p.t}</small><p>${p.d}</p></div>`).join("")}</div></section>
<section class="l-sec l-price" id="fiyat"><p class="l-eyebrow">Ürün · dijital içerik</p><h2 style="margin:4px 0 0">Sebat · 66 Günlük Namaz Koçu</h2><p class="price">${CONFIG.PRICE}<small> KDV dahil · tek seferlik</small></p><ul class="feat"><li>Kişiye özel 66 günlük plan ve haftalık koçluk</li><li>14 ders, hareket animasyonları, hafız sesi</li><li>Vakit bildirimleri, kıble, zikirmatik, kaza takibi, Kur’an dinle</li><li>Abonelik yok · tek kişi, 2 cihaz · güncellemeler dahil</li><li>Teslimat: ödeme onaylanınca erişim hemen açılır</li><li>${CONFIG.REFUND_DAYS} gün içinde koşulsuz iade</li></ul>
<button class="btn" id="buy2">Ücretsiz analizi başlat</button><button class="btn ghost" id="buynow" style="margin-top:8px">Hemen satın al · ${CONFIG.PRICE}</button>
<p class="small" style="margin-top:8px">🔒 PayTR güvencesiyle kredi/banka kartı · <a href="/yasal/onbilgi" data-legal="onbilgi">Ön bilgilendirme</a> · <a href="/yasal/satis" data-legal="satis">Mesafeli satış sözleşmesi</a></p></section>
<section class="l-sec"><h2>Sık sorulanlar</h2>${faq.map(([q,a])=>`<details class="l-faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
<footer class="l-footer"><p class="brand" style="justify-content:center"><img src="${ICON}" alt="">Sebat</p><p class="small">Namazı alışkanlık hâline getir</p>
<nav class="l-foot">${legalLinks()}</nav>
<p class="small l-seller">${esc(SELLER.name)}${SELLER.address?` · ${esc(SELLER.address)}`:""}<br>${SELLER.email?`<a href="mailto:${SELLER.email}">${SELLER.email}</a>`:""}${SELLER.phone?` · ${esc(SELLER.phone)}`:""}</p>
<p class="small l-pay">Güvenli ödeme: PayTR · Visa · Mastercard · Troy</p></footer>
</div>`;
  const show=()=>{const b=document.getElementById("box");b.hidden=false;b.scrollIntoView({block:"center",behavior:"smooth"});document.getElementById("pe").focus({preventScroll:true})};
  const buy=()=>{track("buy_click");S.funnel=true;if(!S.obk)S.obk="ad";save();render();scrollTo(0,0)};
  document.getElementById("buy").addEventListener("click",buy);document.getElementById("buy2").addEventListener("click",buy);
  document.getElementById("has").addEventListener("click",show);
  // Doğrudan satın alma: ödeme sonrası kişisel plan soruları açılır.
  document.getElementById("buynow").addEventListener("click",()=>{track("buy_click");openCheckout({summary:`<p class="co-plan">Sebat · 66 Günlük Namaz Koçu</p><p class="co-pn" style="margin:0 0 8px">Ödemeden sonra birkaç soruyla planın hazırlanır.</p>`,onPaid:()=>{S.funnel=true;if(!S.obk||S.obk==="hazir")S.obk="ad";save();render();scrollTo(0,0)}})});
  document.getElementById("lgn")?.addEventListener("click",()=>{session.wantLogin=true;render();scrollTo(0,0)});
  document.getElementById("claim").addEventListener("click",async e=>{const b=e.currentTarget,em=document.getElementById("pe").value.trim(),er=document.getElementById("per");
    if(!em){er.textContent="E-postanı yaz.";return}b.disabled=true;b.textContent="Kontrol ediliyor…";er.textContent="";
    try{await claim(em);track("code_used");render();scrollTo(0,0)}catch(err){er.textContent=err.message;b.disabled=false;b.textContent="Erişimimi aç"}});
  document.getElementById("use")?.addEventListener("click",()=>{if(!document.getElementById("cd").value.trim()){document.getElementById("er").textContent="Kodu yaz.";return}S.paid=true;save();track("code_used");render();scrollTo(0,0)});
  track("landing");
}
