// Veri taşınabilirliği: JSON dışa/içe aktarma ve (satın alma e-postasına bağlı) isteğe bağlı bulut yedek.
// Bulut yedek varsayılan kapalıdır; kullanıcı Profil'den açar. Sunucu: /api/sync (netlify/lib/sync-core.mjs).
import {S,save,onSave,replaceState} from "../state/store.js";
import {toCloud,fromCloud} from "../cloud/merge.js";
import {today} from "../state/logic.js";

const API="/api/sync";
const post=(a,body)=>fetch(`${API}?a=${a}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
export const canBackup=()=>!!S.lic?.token;
export const backupOn=()=>canBackup()&&!!S.backup?.on;

export async function pushBackup(){if(!backupOn())return;const r=await post("put",{token:S.lic.token,json:toCloud(S)});const j=await r.json().catch(()=>({}));
  if(!r.ok||!j.ok)throw new Error(j.error||r.status);S.backup={...S.backup,at:j.at};save()}
export async function enableBackup(){S.backup={on:true};save();await pushBackup()}
export async function disableBackup(remove=true){if(remove&&canBackup())await post("delete",{token:S.lic.token}).catch(()=>{});S.backup={on:false};save()}
/** Yeni cihazda satın alma açılınca: yedek varsa ve bu cihazda plan yoksa geri yükler. */
export async function restoreIfEmpty(){if(!canBackup()||S.started)return false;
  try{const r=await post("get",{token:S.lic.token});const j=await r.json();if(!j.ok||!j.json)return false;
    const keep={paid:true,lic:S.lic,backup:{on:true,at:j.at}};replaceState({...fromCloud(j.json,S),...keep});save();return true}catch(e){return false}}

/* Değişikliklerde (en fazla 30 sn'de bir) yedekle; internet yoksa sonra tekrar dener. */
let timer=0;onSave(()=>{if(!backupOn()||timer)return;timer=setTimeout(()=>{timer=0;pushBackup().catch(()=>{})},30000)});

/** Tüm verileri JSON dosyası olarak indir (satın alma jetonu ve bildirim adresi hariç). */
export function exportJSON(){const data=JSON.parse(JSON.stringify(S));delete data.lic;delete data.push;delete data.admin;
  const blob=new Blob([JSON.stringify({app:"sebat",version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`sebat-verilerim-${today()}.json`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
/** Dışa aktarılan dosyadan geri yükle. Satın alma ve bu cihazın ayarları korunur. */
export async function importJSON(file){const o=JSON.parse(await file.text());const d=o?.app==="sebat"?o.data:null;
  if(!d||typeof d!=="object"||!d.start&&!d.name)throw new Error("Bu bir Sebat yedek dosyası değil.");
  const keep={paid:S.paid,lic:S.lic,push:S.push,backup:S.backup,theme:S.theme,z:S.z};replaceState({...S,...d,...keep});save()}
