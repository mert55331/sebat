// Oturum durumu. Firebase'i yüklemez; böylece giriş yapmış kullanıcı için uygulama internetsiz ve anında açılır.
// Giriş yapılmış hesabın kimliği cihazda saklanır (OWNER) ve cihazdaki durumun kime ait olduğunu da gösterir.
import {cloudEnabled} from "./config.js";

const OWNER="sebat-owner",EMAIL="sebat-email-for-link",UNSENT="sebat-unsent";
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const put=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

/** Firebase e-posta linkiyle mi açıldık? (Firebase yüklenmeden anlamak için) */
const linkInUrl=()=>{try{const q=new URLSearchParams(location.search);return q.get("mode")==="signIn"&&!!q.get("oobCode")}catch(e){return false}};

export const session={
  owner:get(OWNER),        // {uid,email} ya da null
  stage:linkInUrl()?"busy":"email", // giriş ekranı: email | sent | askEmail | busy
  wantLogin:false,         // satış sayfasından "Giriş yap" seçildi
  sentTo:get(EMAIL),       // linkin gönderildiği e-posta
  err:"",
  loading:false            // ilk eşitleme sürüyor (yeni cihazda hesap yükleniyor)
};
export const signedIn=()=>cloudEnabled&&!!session.owner;
export function setOwner(o){session.owner=o;put(OWNER,o)}
export function setSentTo(e){session.sentTo=e;put(EMAIL,e)}
/* Hesaba henüz gönderilmemiş değişiklik işareti: uygulama kapanırsa bir sonraki açılışta cihazdaki durum öncelikli olur. */
export const markUnsent=()=>{if(session.owner)put(UNSENT,1)};
export const clearUnsent=()=>put(UNSENT,null);
export const hasUnsent=()=>!!get(UNSENT);
