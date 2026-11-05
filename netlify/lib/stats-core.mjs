// Sayaç çekirdeği (testli). Kişi, IP ya da cihaz bilgisi saklanmaz; yalnız "gün/olay → sayı".
import {EVENTS} from "../../src/lib/track.js";

const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const day=(t=Date.now())=>new Date(t+3*3600e3).toISOString().slice(0,10); // Türkiye günü

export function makeStatsApi({store,key,now=()=>Date.now()}){
  return async req=>{
    const u=new URL(req.url);
    if(req.method==="POST"){
      let b;try{b=JSON.parse(await req.text())}catch(e){return json({error:"json"},400)}
      if(!EVENTS.includes(b?.e))return json({error:"event"},400);
      const k=`${day(now())}/${b.e}`,n=+(await store.get(k)||0);await store.set(k,String(n+1));return json({ok:true});
    }
    if(req.method==="GET"){
      if(!key||u.searchParams.get("key")!==key)return json({error:"auth"},401);
      const days=Array.from({length:30},(_,i)=>day(now()-i*864e5));const rows={};
      const {blobs}=await store.list();for(const {key:k} of blobs){const [d,e]=k.split("/");if(days.includes(d))(rows[d]||={})[e]=+(await store.get(k)||0)}
      return json({events:EVENTS,days:days.map(d=>({day:d,...rows[d]}))});
    }
    return json({error:"method"},405);
  };
}
