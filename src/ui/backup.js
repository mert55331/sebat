// Veri taşınabilirliği: JSON dışa/içe aktarma ve isteğe bağlı, UÇTAN UCA ŞİFRELİ bulut yedek.
// Yedek cihazda, kullanıcının kurtarma kodundan türetilen anahtarla (PBKDF2-SHA256 210.000 tur → AES-GCM 256) şifrelenir.
// Sunucu (/api/sync) yalnız şifreli zarfı saklar; kurtarma kodu ve anahtar sunucuya hiç gitmez.
// Geri yüklemek için iki şey gerekir: satın almayı açan doğrulama (e-posta kodu / aktivasyon kodu) + kurtarma kodu.
import {S,save,onSave,replaceState} from "../state/store.js";
import {toCloud,fromCloud} from "../cloud/merge.js";
import {today} from "../state/logic.js";

const API="/api/sync",ITER=210000,ALPH="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const post=(a,body)=>fetch(`${API}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
export const canBackup=()=>!!S.lic?.token;
export const backupOn=()=>canBackup()&&!!S.backup?.on&&!!S.backup?.code;

const te=new TextEncoder(),td=new TextDecoder();
const b64=u=>{let s="";for(const c of new Uint8Array(u))s+=String.fromCharCode(c);return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const normRecovery=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
/** 20 karakter (~99 bit), karışabilen harfler yok: XXXXX-XXXXX-XXXXX-XXXXX */
export function newRecoveryCode(){let c="";while(c.length<20)for(const x of crypto.getRandomValues(new Uint8Array(32)))if(x<248&&c.length<20)c+=ALPH[x%31];return c.match(/.{5}/g).join("-")}
async function key(code,salt){const base=await crypto.subtle.importKey("raw",te.encode(normRecovery(code)),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations:ITER},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
export async function encryptWith(code,plain){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(code,salt),te.encode(plain));
  return{v:2,alg:"AES-GCM",kdf:"PBKDF2-SHA256",iter:ITER,salt:b64(salt),iv:b64(iv),ct:b64(ct)}}
export async function decryptWith(code,env){try{const p=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(env.iv)},await key(code,unb64(env.salt)),unb64(env.ct));return td.decode(p)}
  catch(e){throw new Error("Kurtarma kodu yanlış.")}}

export async function pushBackup(){if(!backupOn())return;const env=await encryptWith(S.backup.code,toCloud(S));
  const r=await post("put",{token:S.lic.token,json:JSON.stringify(env)});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok)throw new Error(j.error||r.status);S.backup={...S.backup,at:j.at};save()}
/** Yedeği açar; kurtarma kodunu döndürür (kullanıcı bir yere kaydetmeli). */
export async function enableBackup(){const code=newRecoveryCode();S.backup={on:true,code};save();await pushBackup();return code}
export async function disableBackup(remove=true){if(remove&&canBackup())await post("delete",{token:S.lic.token}).catch(()=>{});S.backup={on:false};save()}
/** Bu satın almaya ait şifreli yedek var mı? */
export async function remoteBackup(){if(!canBackup())return null;try{const j=await (await post("get",{token:S.lic.token})).json();return j.ok&&j.json?{env:JSON.parse(j.json),at:j.at}:null}catch(e){return null}}
/** Kurtarma koduyla geri yükle. Satın alma ve bu cihazın ayarları korunur. */
export async function restoreWithCode(code,remote){const plain=await decryptWith(code,remote.env);
  replaceState({...fromCloud(plain,S),paid:true,lic:S.lic,backup:{on:true,code:normRecovery(code).match(/.{5}/g).join("-"),at:remote.at}});save()}

/* Değişikliklerde (en fazla 30 sn'de bir) yedekle; internet yoksa sonra tekrar dener. */
let timer=0;onSave(()=>{if(!backupOn()||timer)return;timer=setTimeout(()=>{timer=0;pushBackup().catch(()=>{})},30000)});

/** Tüm verileri JSON dosyası olarak indir (satın alma jetonu, kurtarma kodu ve bildirim adresi hariç). */
export function exportJSON(){const data=JSON.parse(JSON.stringify(S));delete data.lic;delete data.push;delete data.admin;delete data.backup;delete data.pay;
  const blob=new Blob([JSON.stringify({app:"sebat",version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`sebat-verilerim-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
/** Dışa aktarılan dosyadan geri yükle. Satın alma ve bu cihazın ayarları korunur; dosya ödeme durumunu değiştiremez. */
export async function importJSON(file){const o=JSON.parse(await file.text());const d=o?.app==="sebat"?o.data:null;
  if(!d||typeof d!=="object"||!d.start&&!d.name)throw new Error("Bu bir Sebat yedek dosyası değil.");
  delete d.paid;delete d.lic;delete d.backup;delete d.admin;
  const keep={paid:S.paid,lic:S.lic,push:S.push,backup:S.backup,theme:S.theme,z:S.z};replaceState({...S,...d,...keep});save()}
