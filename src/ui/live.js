// Canlı görünüm için ekran adı: sayfa görünürken 4 sn'de bir bakılır; ekran değişince hemen, değişmese 45 sn'de bir bildirilir.
// Yönetim sayfasında çalışmaz. Gönderilen tek bilgi ekranın adıdır.
import {S} from "../state/store.js";
import {ping} from "../lib/track.js";

const Q={ad:"Ad",cins:"Cinsiyet",konum:"Şehir",bilgi:"Namaz bilgisi",vakit:"Vakitler",duzen:"Gün düzeni",uyanis:"Kalkış saati",engel:"Zorluklar",hatir:"Hatırlatma",neden:"Neden",bag:"Vakti bağlama"};
const TAB={bugun:"Bugün",yol:"Yolum",ogren:"Öğren",profil:"Profil"};
/** Şu anki ekranın adı (DOM ve durumdan). */
export function screenName(){const q=s=>document.querySelector(s);
  if(location.pathname.startsWith("/yonetim"))return null;
  if(q("iframe.paytr"))return"Kart ekranında";
  if(q("#cgo"))return"Ödeme formunda";
  if(q(".co-wait"))return"Ödeme formunda";
  if(q(".ob-prep"))return"Plan hazırlanıyor";
  if(q(".pv2"))return"Plan ekranında";
  if(q(".wl"))return"Karşılama";
  if(q(".ob .ob-q"))return`Soru: ${Q[S.obk]||S.obk}`;
  if(q(".inst"))return S.started?"Son adım":"Ana ekrana taşıma";
  if(q(".legal"))return"Yasal sayfa";
  if(S.started)return`Uygulamada: ${TAB[S.tab]||"Bugün"}`;
  return"Tanıtım sayfası"}
let last="",lastAt=0;
function tick(){if(document.visibilityState!=="visible")return;const n=screenName();if(!n)return;const t=Date.now();
  if(n!==last||t-lastAt>45000){last=n;lastAt=t;ping(n)}}
export function startLive(){tick();setInterval(tick,4000);document.addEventListener("visibilitychange",tick)}
