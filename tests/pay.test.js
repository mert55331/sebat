import {describe,it,expect} from "vitest";
import {makePayApi,callbackHash,tokenHash,hmac64} from "../netlify/lib/pay-core.mjs";
import {makeAccessApi} from "../netlify/lib/access-core.mjs";
import {sign as _sign,emailHash as _eh} from "../netlify/lib/access-core.mjs";
const AUTH=(store,e)=>_sign(store,{kind:"auth",h:_eh(e),exp:9e15});

const mem=()=>{const m=new Map();return{m,get:async(k,o)=>{const v=m.get(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},set:async(k,v)=>{m.set(k,v)},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))}}};
const env={PAYTR_MERCHANT_ID:"123456",PAYTR_MERCHANT_KEY:"KEY",PAYTR_MERCHANT_SALT:"SALT",PAYTR_PRICE_TL:"299"};
const start=(api,b,ip="85.1.2.3")=>api(new Request("https://sebat.app/api/pay?a=start",{method:"POST",body:JSON.stringify(b),headers:{"cf-connecting-ip":ip}}));
const cb=(api,f)=>api(new Request("https://sebat.app/api/pay?a=callback",{method:"POST",body:new URLSearchParams(f).toString()}));
const buyer={email:"Ayse@X.co",name:"Ayşe Yılmaz",phone:"0532 123 45 67",consent:true};

describe("PayTR",()=>{
  it("token isteği doğru imzalanır ve alanlar PayTR'ye gider",async()=>{const store=mem();let sent;
    const api=makePayApi({store,env,now:()=>1e12,fetcher:async(url,o)=>{sent={url,f:Object.fromEntries(new URLSearchParams(o.body.toString()))};return new Response(JSON.stringify({status:"success",token:"TOK"}))}});
    const j=await (await start(api,buyer)).json();expect(j).toMatchObject({ok:true,token:"TOK"});expect(j.oid).toMatch(/^SB[A-Z0-9]+$/);
    expect(sent.url).toBe("https://www.paytr.com/odeme/api/get-token");
    const f=sent.f;expect(f).toMatchObject({merchant_id:"123456",user_ip:"85.1.2.3",email:"ayse@x.co",payment_amount:"29900",currency:"TL",no_installment:"1",test_mode:"0",merchant_ok_url:"https://sebat.app/odeme-sonuc?d=ok"});
    expect(JSON.parse(Buffer.from(f.user_basket,"base64").toString())).toEqual([["Sebat 66 günlük namaz planı","299.00",1]]);
    // PayTR dokümanındaki formül: base64(hmac_sha256(merchant_key, hash_str + merchant_salt))
    const hs=f.merchant_id+f.user_ip+f.merchant_oid+f.email+f.payment_amount+f.user_basket+f.no_installment+f.max_installment+f.currency+f.test_mode;
    expect(f.paytr_token).toBe(hmac64("KEY",hs+"SALT"));expect(f.paytr_token).toBe(tokenHash(env,f));});
  it("eksik bilgi ve onaysız ödeme reddedilir; ayarsızken 503",async()=>{const api=makePayApi({store:mem(),env,fetcher:async()=>{throw new Error("çağrılmamalı")}});
    expect((await start(api,{...buyer,consent:false})).status).toBe(400);expect((await start(api,{...buyer,phone:"12"})).status).toBe(400);expect((await start(api,{...buyer,email:"x"})).status).toBe(400);
    expect((await start(makePayApi({store:mem(),env:{}}),buyer)).status).toBe(503);});
  it("imzalı başarılı bildirim erişimi açar; sahte bildirim reddedilir; tekrar gelirse sorun olmaz",async()=>{const store=mem();
    const api=makePayApi({store,env,fetcher:async()=>new Response(JSON.stringify({status:"success",token:"T"}))});const {oid}=await (await start(api,buyer)).json();
    const acc=makeAccessApi({store,env:{}}),claim=async()=>acc(new Request("https://x/?a=claim",{method:"POST",body:JSON.stringify({auth:await AUTH(store,"ayse@x.co"),device:"device-0001"})}));
    expect((await claim()).status).toBe(404);
    expect((await cb(api,{merchant_oid:oid,status:"success",total_amount:"29900",hash:"sahte"})).status).toBe(400);expect((await claim()).status).toBe(404);
    const f={merchant_oid:oid,status:"success",total_amount:"29900"};f.hash=callbackHash(env,f);
    const r=await cb(api,f);expect(await r.text()).toBe("OK");expect((await claim()).status).toBe(200);
    expect(await (await cb(api,f)).text()).toBe("OK");});
  it("başarısız ödeme bildirimi erişim açmaz ama OK döner",async()=>{const store=mem();
    const api=makePayApi({store,env,fetcher:async()=>new Response(JSON.stringify({status:"success",token:"T"}))});const {oid}=await (await start(api,buyer)).json();
    const f={merchant_oid:oid,status:"failed",total_amount:"29900"};f.hash=callbackHash(env,f);expect(await (await cb(api,f)).text()).toBe("OK");
    expect(store.m.get("paid/"+require("node:crypto").createHash("sha256").update("ayse@x.co").digest("hex"))).toBeUndefined();});
});
