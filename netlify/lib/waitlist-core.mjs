// Satış açılınca haber verme listesi: yalnız açık onayla e-posta saklanır. Yönetici anahtarıyla listelenir/silinir.
import {emailHash,normEmail} from "./access-core.mjs";
const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const isEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;
export function makeWaitlistApi({store,key,now=()=>Date.now()}){
  return async req=>{if(req.method!=="POST")return json({error:"method"},405);const a=new URL(req.url).searchParams.get("a");
    let b;try{b=await req.json()}catch(e){return json({error:"json"},400)}
    if(a==="list"||a==="clear"){if(!key||b.key!==key)return json({error:"auth"},401);const {blobs}=await store.list({prefix:"w/"});
      if(a==="clear"){for(const x of blobs)await store.delete(x.key);return json({ok:true,deleted:blobs.length})}
      const out=[];for(const x of blobs)out.push(await store.get(x.key,{type:"json"}));return json({ok:true,list:out})}
    const email=normEmail(b.email);if(!isEmail(email))return json({error:"email"},400);if(b.consent!==true)return json({error:"consent"},400);
    await store.setJSON("w/"+emailHash(email),{email,at:now()});return json({ok:true})}}
