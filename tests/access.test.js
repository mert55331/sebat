import {describe,it,expect} from "vitest";
import {createHmac} from "node:crypto";
import {makeAccessApi,emailHash} from "../netlify/lib/access-core.mjs";

const mem=()=>{const m=new Map();return{m,get:async(k,o)=>{const v=m.get(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},set:async(k,v)=>{m.set(k,v)},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))}}};
const env={SHOPIFY_WEBHOOK_SECRET:"shh",ACCESS_ADMIN_KEY:"adm"};
const call=(api,a,body,headers={})=>api(new Request("https://x/f?a="+a,{method:"POST",body:typeof body==="string"?body:JSON.stringify(body),headers}));
const shop=(api,topic,o,secret="shh")=>{const raw=JSON.stringify(o);return call(api,"shopify",raw,{"x-shopify-topic":topic,"x-shopify-hmac-sha256":createHmac("sha256",secret).update(raw).digest("base64")})};
const dev=n=>"device-"+String(n).padStart(4,"0");

describe("erişim",()=>{
  it("Shopify ödemesi e-postayı açar; imzasız istek reddedilir",async()=>{const store=mem(),api=makeAccessApi({store,env});
    expect((await shop(api,"orders/paid",{id:1,email:"a@b.co"},"yanlis")).status).toBe(401);
    expect((await call(api,"claim",{email:"a@b.co",device:dev(1)})).status).toBe(404);
    expect((await shop(api,"orders/paid",{id:1,email:"A@B.co "})).status).toBe(200);
    const r=await (await call(api,"claim",{email:"a@b.co",device:dev(1)})).json();expect(r.ok).toBe(true);
    expect((await (await call(api,"check",{token:r.token})).json()).ok).toBe(true);
    expect(store.m.has("paid/"+emailHash("a@b.co"))).toBe(true);expect([...store.m.keys()].join()).not.toContain("a@b.co");});
  it("en fazla 2 cihaz; aynı cihaz tekrar açabilir; yönetici sıfırlayabilir",async()=>{const store=mem(),api=makeAccessApi({store,env});await shop(api,"orders/paid",{id:2,email:"x@y.co"});
    expect((await call(api,"claim",{email:"x@y.co",device:dev(1)})).status).toBe(200);
    expect((await call(api,"claim",{email:"x@y.co",device:dev(2)})).status).toBe(200);
    expect((await call(api,"claim",{email:"x@y.co",device:dev(1)})).status).toBe(200);
    expect((await call(api,"claim",{email:"x@y.co",device:dev(3)})).status).toBe(409);
    expect((await call(api,"reset",{email:"x@y.co",key:"no"})).status).toBe(401);
    await call(api,"reset",{email:"x@y.co",key:"adm"});expect((await call(api,"claim",{email:"x@y.co",device:dev(3)})).status).toBe(200);});
  it("iade erişimi kapatır, yeni ödeme açar",async()=>{const store=mem(),api=makeAccessApi({store,env});await shop(api,"orders/paid",{id:7,email:"r@s.co"});
    const {token}=await (await call(api,"claim",{email:"r@s.co",device:dev(1)})).json();
    await shop(api,"refunds/create",{order_id:7});
    expect(await (await call(api,"check",{token})).json()).toMatchObject({ok:false,revoked:true});
    expect((await call(api,"claim",{email:"r@s.co",device:dev(1)})).status).toBe(403);
    await shop(api,"orders/paid",{id:8,email:"r@s.co"});expect((await (await call(api,"check",{token})).json()).ok).toBe(true);});
  it("sahte jeton ve yönetici anahtarı olmadan elle erişim reddedilir",async()=>{const store=mem(),api=makeAccessApi({store,env});
    expect((await call(api,"check",{token:"abc.def"})).status).toBe(401);
    expect((await call(api,"grant",{email:"m@n.co"})).status).toBe(401);
    expect((await call(api,"grant",{email:"m@n.co",key:"adm"})).status).toBe(200);
    expect((await call(api,"claim",{email:"m@n.co",device:dev(1)})).status).toBe(200);
    expect((await makeAccessApi({store:mem(),env:{}})(new Request("https://x/f?a=grant",{method:"POST",body:'{"email":"m@n.co","key":""}'}))).status).toBe(401);});
});
