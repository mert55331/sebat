// Erişim: satın alınan e-postayla bu cihazı etkinleştirme ve iade kontrolü. Sunucu: /api/access
import {S,save} from "../state/store.js";
import {render,toast} from "./dom.js";

const API="/api/access";
const DKEY="sebat-device";
export function deviceId(){let d=null;try{d=localStorage.getItem(DKEY)}catch(e){/* yok */}
  if(!d){d=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,12));try{localStorage.setItem(DKEY,d)}catch(e){/* yok */}}return d}
const post=(a,body)=>fetch(`${API}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});

const ERR={not_found:"Bu e-postayla bir satın alma bulamadık. Ödemede kullandığın e-postayı yaz; ödeme yeni yapıldıysa bir dakika sonra tekrar dene.",
  revoked:"Bu satın alma iade edilmiş görünüyor.",devices:"Bu satın alma zaten 2 cihazda açık. Cihaz değiştirdiysen bize yaz, eski cihazı kaldıralım.",
  email:"E-posta adresi geçerli görünmüyor."};
/** Satın alınan e-postayla etkinleştirir; hata mesajını fırlatır. */
export async function claim(email){
  let r;try{r=await post("claim",{email,device:deviceId()})}catch(e){throw new Error("İnternet bağlantısı yok. Bağlanınca tekrar dene.")}
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error(ERR[j.error]||"Bir sorun oldu. Biraz sonra tekrar dene.");
  S.paid=true;S.lic={email:email.trim().toLowerCase(),token:j.token,at:Date.now()};save();
  // Yeni cihaz: bulut yedeği varsa ilerleme geri gelir
  if(await (await import("./backup.js")).restoreIfEmpty())toast("İlerlemen yedekten geri yüklendi.");
}
/** Günde bir kez: iade edildiyse erişimi kapatır. İnternet yoksa ya da sunucu cevap vermezse dokunmaz. */
export async function recheck(){
  if(!S.lic?.token||Date.now()-(S.lic.at||0)<864e5||!navigator.onLine)return;
  try{const r=await post("check",{token:S.lic.token});if(!r.ok&&r.status!==401)return;const j=await r.json();
    if(j.ok){S.lic.at=Date.now();save();return}
    if(j.revoked||r.status===401){S.paid=false;delete S.lic;save();toast("Erişimin kapandı (iade). Bir yanlışlık varsa bize yaz.");render()}
  }catch(e){/* çevrimdışı: sonra tekrar denenir */}
}
