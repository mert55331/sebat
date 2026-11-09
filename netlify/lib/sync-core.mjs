// Bulut yedek: satın alma jetonuyla (access-core.sign) kişinin uygulama durumunu saklar ve geri verir.
// Yalnız lisans jetonunun sahibi kendi kaydına erişir (anahtar = e-posta özeti). İade edilen erişimde yedek kapanır.
// Sunucu yalnız şifreli zarfı kabul eder: anahtar kullanıcının kurtarma kodundan cihazda türetilir, sunucuya gelmez.
import {verify} from "./access-core.mjs";

const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
export const MAX_BYTES=400000;
const b64=/^[A-Za-z0-9+/=_-]+$/;
/** Cihazda kurtarma koduyla şifrelenmiş yedek zarfı (sunucu içeriği okuyamaz). */
export const isEnvelope=e=>!!e&&typeof e==="object"&&e.v===2&&e.alg==="AES-GCM"&&e.kdf==="PBKDF2-SHA256"&&Number.isInteger(e.iter)&&e.iter>=100000
  &&[e.salt,e.iv,e.ct].every(x=>typeof x==="string"&&b64.test(x))&&Object.keys(e).length===7;

export function makeSyncApi({store,now=()=>Date.now()}){
  return async req=>{
    if(req.method!=="POST")return json({error:"method"},405);
    const a=new URL(req.url).searchParams.get("a");let b;try{b=await req.json()}catch(e){return json({error:"json"},400)}
    const t=await verify(store,b.token);if(!t||(t.kind&&t.kind!=="lic"))return json({error:"token"},401);
    const rec=await store.get("paid/"+t.h,{type:"json"});if(!rec||rec.revoked||!rec.devices.includes(t.d))return json({error:"access"},403);
    const key="state/"+t.h;
    if(a==="put"){if(typeof b.json!=="string"||b.json.length>MAX_BYTES)return json({error:"size"},413);
      let env;try{env=JSON.parse(b.json)}catch(e){return json({error:"json"},400)}
      if(!isEnvelope(env))return json({error:"plaintext"},422);   // yalnız cihazda şifrelenmiş yedek kabul edilir
      await store.setJSON(key,{json:b.json,at:now(),device:t.d});return json({ok:true,at:now()})}
    if(a==="get"){const s=await store.get(key,{type:"json"});return json(s?{ok:true,json:s.json,at:s.at}:{ok:true,json:null})}
    if(a==="delete"){await store.delete(key);return json({ok:true})}
    return json({error:"action"},400);
  };
}
