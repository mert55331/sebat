// Erişim: bu cihazı etkinleştirme (e-posta kodu, aktivasyon kodu ya da bu cihazın ödemesi) ve iade kontrolü.
// Sunucu: /api/auth (kimlik), /api/access (satın alma ve lisans)
import {S,save} from "../state/store.js";
import {render,toast} from "./dom.js";

const API="/api/access";
const DKEY="sebat-device";
export function deviceId(){let d=null;try{d=localStorage.getItem(DKEY)}catch(e){/* yok */}
  if(!d){d=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));try{localStorage.setItem(DKEY,d)}catch(e){/* yok */}}return d}
const post=(a,body)=>fetch(`${API}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});

const ERR={not_found:"Bu e-postayla tamamlanmış bir satın alma bulamadık. Ödemede kullandığın e-postayı doğrula; ödeme yeni yapıldıysa bir dakika sonra tekrar dene.",
  revoked:"Bu satın alma iade edilmiş görünüyor.",devices:"Bu satın alma zaten 2 cihazda açık. Cihaz değiştirdiysen bize yaz, eski cihazı kaldıralım.",
  email:"E-posta adresi geçerli görünmüyor.",code:"Kod geçersiz, süresi dolmuş ya da daha önce kullanılmış.",auth:"Doğrulamanın süresi dolmuş; e-postanı yeniden doğrula.",
  order:"Ödeme henüz onaylanmadı.",proof:"Doğrulama gerekli.",mail_not_configured:"E-posta ile doğrulama henüz açık değil. Satıcıdan aldığın aktivasyon koduyla girebilirsin.",
  rate:"Çok sık kod istendi. Birkaç dakika sonra tekrar dene.",wrong:"Kod yanlış.",locked:"Çok fazla yanlış deneme. Yeni kod iste.",expired:"Kodun süresi dolmuş. Yeni kod iste.",mail_failed:"E-posta gönderilemedi. Biraz sonra tekrar dene."};
const call=async(api,a,body)=>{let r;try{r=await fetch(`${api}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)})}catch(e){throw new Error("İnternet bağlantısı yok. Bağlanınca tekrar dene.")}
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok){const e=new Error(ERR[j.error]||"Bir sorun oldu. Biraz sonra tekrar dene.");e.code=j.error;throw e}return j};

/* Kimlik (e-posta sahipliği) — satın almadan ayrı: önce kod gönderilir, sonra doğrulanır. */
export const sendEmailCode=email=>call("/api/auth","start",{email});
export async function verifyEmailCode(email,code){return (await call("/api/auth","verify",{email,code})).auth}

/**
 * Bu cihazı etkinleştirir. proof: {auth} (doğrulanmış e-posta) | {code} (satıcının aktivasyon kodu) | {order} (bu cihazın ödemesi).
 * Yalnız e-posta ile etkinleştirme yoktur. Sunucu ayrıca satın alma kaydını kontrol eder.
 */
export async function claim(proof,email=""){
  const j=await call(API,"claim",{...proof,device:deviceId()});
  S.paid=true;S.lic={email:String(email).trim().toLowerCase(),token:j.token,at:Date.now()};save();return j}
/** Günde bir kez: iade edildiyse erişimi kapatır. İnternet yoksa ya da sunucu cevap vermezse dokunmaz. */
export async function recheck(){
  if(!S.lic?.token||Date.now()-(S.lic.at||0)<864e5||!navigator.onLine)return;
  try{const r=await post("check",{token:S.lic.token});if(!r.ok&&r.status!==401)return;const j=await r.json();
    if(j.ok){S.lic.at=Date.now();save();return}
    if(j.revoked||r.status===401){S.paid=false;delete S.lic;save();toast("Erişimin kapandı (iade). Bir yanlışlık varsa bize yaz.");render()}
  }catch(e){/* çevrimdışı: sonra tekrar denenir */}
}
