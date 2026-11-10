// PayTR iFrame API: ödeme başlatma (token) ve PayTR'nin sunucuya bildirimi (callback). Ödeme onaylanınca
// e-posta erişim kaydına işlenir (access-core.grant). Kart bilgisi hiç bize gelmez.
// Ortam: PAYTR_MERCHANT_ID, PAYTR_MERCHANT_KEY, PAYTR_MERCHANT_SALT, PAYTR_PRICE_TL (varsayılan 299), PAYTR_TEST_MODE ("1" deneme).
// PAYTR_API_URL yalnız yerel uçtan uca test içindir (sahte PayTR); canlıda tanımlanmaz.
import {createHmac,randomBytes} from "node:crypto";
import {grant,emailHash,normEmail} from "./access-core.mjs";

const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const isEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;
export const PRODUCT="Sebat 66 günlük namaz planı";
export const hmac64=(key,str)=>createHmac("sha256",key).update(str,"utf8").digest("base64");
/** PayTR get-token imzası */
export function tokenHash(env,f){return hmac64(env.PAYTR_MERCHANT_KEY,
  f.merchant_id+f.user_ip+f.merchant_oid+f.email+f.payment_amount+f.user_basket+f.no_installment+f.max_installment+f.currency+f.test_mode+env.PAYTR_MERCHANT_SALT)}
/** PayTR bildirim imzası */
export const callbackHash=(env,{merchant_oid,status,total_amount})=>hmac64(env.PAYTR_MERCHANT_KEY,merchant_oid+env.PAYTR_MERCHANT_SALT+status+total_amount);
const clientIp=req=>(req.headers.get("cf-connecting-ip")||req.headers.get("x-nf-client-connection-ip")||(req.headers.get("x-forwarded-for")||"").split(",")[0].trim()||"127.0.0.1");

export function makePayApi({store,env={},fetcher=fetch,now=()=>Date.now()}){
  const ready=!!(env.PAYTR_MERCHANT_ID&&env.PAYTR_MERCHANT_KEY&&env.PAYTR_MERCHANT_SALT);
  return async req=>{
    const u=new URL(req.url),a=u.searchParams.get("a");
    if(req.method==="GET"&&a==="config")return json({ready,price:env.PAYTR_PRICE_TL||"299"});
    if(req.method!=="POST")return json({error:"method"},405);
    if(!ready)return json({error:"not_configured"},503);
    // PayTR → bizim sunucu: ödeme sonucu. Cevap düz "OK" olmalı, yoksa PayTR tekrar dener.
    if(a==="callback"){
      const f=Object.fromEntries(new URLSearchParams(await req.text()));
      if(!f.merchant_oid||f.hash!==callbackHash(env,f))return new Response("PAYTR notification failed: bad hash",{status:400});
      if(f.status==="success"){const p=await store.get("pend/"+f.merchant_oid,{type:"json"});
        if(p&&!p.done){await grant(store,null,{hash:p.h,src:"paytr",order:f.merchant_oid,now:now()});p.done=true;p.amount=f.total_amount;await store.setJSON("pend/"+f.merchant_oid,p)}}
      return new Response("OK",{headers:{"content-type":"text/plain"}});
    }
    // Uygulama → ödeme başlat: PayTR'den iframe jetonu al
    if(a==="start"){
      let b;try{b=await req.json()}catch(e){return json({error:"json"},400)}
      const email=normEmail(b.email),name=String(b.name||"").trim().slice(0,60),phone=String(b.phone||"").replace(/[^\d+]/g,"").slice(0,20);
      if(!isEmail(email))return json({error:"email"},400);if(name.length<3)return json({error:"name"},400);if(phone.replace(/\D/g,"").length<10)return json({error:"phone"},400);
      if(b.consent!==true)return json({error:"consent"},400);
      const price=(+(env.PAYTR_PRICE_TL||299)).toFixed(2),oid="SB"+now().toString(36).toUpperCase()+randomBytes(4).toString("hex").toUpperCase();
      const origin=u.origin;
      const f={merchant_id:env.PAYTR_MERCHANT_ID,user_ip:clientIp(req),merchant_oid:oid,email,payment_amount:String(Math.round(+price*100)),
        user_basket:Buffer.from(JSON.stringify([[PRODUCT,price,1]])).toString("base64"),no_installment:"1",max_installment:"0",currency:"TL",test_mode:env.PAYTR_TEST_MODE==="1"?"1":"0"};
      const body=new URLSearchParams({...f,paytr_token:tokenHash(env,f),debug_on:env.PAYTR_TEST_MODE==="1"?"1":"0",timeout_limit:"30",lang:"tr",
        user_name:name,user_address:"Dijital ürün - adres gerekmez",user_phone:phone,merchant_ok_url:origin+"/odeme-sonuc?d=ok",merchant_fail_url:origin+"/odeme-sonuc?d=hata"});
      const device=/^[a-z0-9-]{8,64}$/i.test(String(b.device||""))?String(b.device):null;
      await store.setJSON("pend/"+oid,{h:emailHash(email),at:now(),device});  // erişimi yalnız ödemeyi başlatan cihaz sipariş noyla açabilir
      let r;try{r=await fetcher(env.PAYTR_API_URL||"https://www.paytr.com/odeme/api/get-token",{method:"POST",body,headers:{"content-type":"application/x-www-form-urlencoded"}})}catch(e){return json({error:"paytr_unreachable"},502)}
      const j=await r.json().catch(()=>({}));
      if(j.status!=="success")return json({error:"paytr",reason:String(j.reason||r.status).slice(0,200)},502);
      return json({ok:true,token:j.token,oid});
    }
    return json({error:"action"},400);
  };
}
