// Planı ve satın almayı başka bir tarayıcıya / ana ekran uygulamasına taşıma.
// Neden gerekli: reklamdan gelenler çoğunlukla Instagram'ın içindeki tarayıcıda öder; oradan ana ekrana eklenemez.
// iPhone'da ana ekran uygulamasının verisi de Safari'den ayrıdır. Taşıma kodu ikisini de çözer:
//   kod = 8 karakter sunucu kodu (tek kullanımlık, 6 saat; yeni cihaz eskisinin yerine geçer)
//       + 8 karakter şifre anahtarı (yalnız bu cihazda üretilir, sunucuya HİÇ gitmez; plan verisi bununla şifrelenir).
import {S,save,replaceState} from "../state/store.js";
import {encryptWith,decryptWith} from "./backup.js";
import {toCloud,fromCloud} from "../cloud/merge.js";
import {claim} from "./access.js";

const ALPH="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const rnd=n=>{let c="";while(c.length<n)for(const x of crypto.getRandomValues(new Uint8Array(32)))if(x<248&&c.length<n)c+=ALPH[x%31];return c};
export const normMove=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
export const fmtMove=c=>normMove(c).match(/.{1,4}/g)?.join("-")||"";
/** Bağlantı: kod adres çubuğunun # kısmında durur (sunucuya gönderilmez). */
export const moveLink=c=>`${location.origin}/#tasi=${normMove(c)}`;
export const canMove=()=>!!S.lic?.token;

let cache=null;
/** Taşıma kodu üretir (aynı oturumda tekrar üretmez). Dönüş: 16 karakterlik kod. */
export async function makeMove(){
  if(cache&&cache.at>Date.now()-5*3600e3)return cache.code;
  const key=rnd(8),box=JSON.stringify(await encryptWith(key,toCloud({...S,needInstall:true})));
  let r;try{r=await fetch("/api/access?a=move",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token:S.lic.token,box})})}catch(e){throw new Error("İnternet bağlantısı yok.")}
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.ok)throw new Error("Kod oluşturulamadı. Biraz sonra tekrar dene.");
  cache={code:j.code+key,at:Date.now()};return cache.code}

/** Kodla bu cihaza taşı: erişimi açar, şifreli plan verisini çözüp yükler. */
export async function moveIn(code){
  const c=normMove(code);if(c.length!==16)throw new Error("Kod 16 karakter olmalı (ör. ABCD-EFGH-JKLM-NPQR).");
  const j=await claim({code:c.slice(0,8)});
  if(j.box){let plain=null;try{plain=await decryptWith(c.slice(8),JSON.parse(j.box))}catch(e){plain=null}
    if(plain)replaceState({...fromCloud(plain,S),paid:true,lic:S.lic,needInstall:true})}
  save();return true}

/** Açılışta adresteki taşıma kodunu alır ve adresten siler. */
export function takeMoveFromUrl(){
  const h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search),c=h.get("tasi")||q.get("tasi");
  if(!c)return null;q.delete("tasi");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:""));return c}
