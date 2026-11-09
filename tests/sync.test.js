import {describe,it,expect} from "vitest";
import {makeSyncApi} from "../netlify/lib/sync-core.mjs";
import {makeAccessApi} from "../netlify/lib/access-core.mjs";
import {sign as _sign,emailHash as _eh} from "../netlify/lib/access-core.mjs";
const AUTH=(store,e)=>_sign(store,{kind:"auth",h:_eh(e),exp:9e15});

const mem=()=>{const m=new Map();return{m,get:async(k,o)=>{const v=m.get(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},set:async(k,v)=>{m.set(k,v)},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))},delete:async k=>{m.delete(k)}}};
const call=(api,a,b)=>api(new Request("https://x/?a="+a,{method:"POST",body:JSON.stringify(b)}));
async function setup(){const store=mem(),acc=makeAccessApi({store,env:{ACCESS_ADMIN_KEY:"k"}}),sync=makeSyncApi({store});
  await call(acc,"grant",{email:"a@b.co",key:"k"});await call(acc,"grant",{email:"c@d.co",key:"k"});
  const A=(await (await call(acc,"claim",{auth:await AUTH(store,"a@b.co"),device:"device-000A"})).json()).token,C=(await (await call(acc,"claim",{auth:await AUTH(store,"c@d.co"),device:"device-000C"})).json()).token;
  return{store,acc,sync,A,C}}
const ENVJ=JSON.stringify({v:2,alg:"AES-GCM",kdf:"PBKDF2-SHA256",iter:210000,salt:"c2FsdA",iv:"aXY",ct:"Y2lwaGVy"});
describe("bulut yedek",()=>{
  it("jeton sahibi kendi yedeğini yazar ve okur; başkası okuyamaz",async()=>{const {sync,A,C}=await setup();
    expect((await call(sync,"put",{token:A,json:ENVJ})).status).toBe(200);
    expect((await (await call(sync,"get",{token:A})).json()).json).toBe(ENVJ);
    expect((await (await call(sync,"get",{token:C})).json()).json).toBeNull();
    expect((await call(sync,"get",{token:"sahte.jeton"})).status).toBe(401);});
  it("iade edilince yedeğe erişim kapanır; büyük/bozuk veri reddedilir",async()=>{const {sync,acc,A}=await setup();
    expect((await call(sync,"put",{token:A,json:"{bozuk"})).status).toBe(400);expect((await call(sync,"put",{token:A,json:"x".repeat(400001)})).status).toBe(413);
    await call(acc,"revoke",{email:"a@b.co",key:"k"});expect((await call(sync,"get",{token:A})).status).toBe(403);});
  it("yedek silinebilir",async()=>{const {sync,A}=await setup();await call(sync,"put",{token:A,json:ENVJ});await call(sync,"delete",{token:A});
    expect((await (await call(sync,"get",{token:A})).json()).json).toBeNull();});
});
