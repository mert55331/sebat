// Erişim (lisans) sunucusu: ödeme sağlayıcısından gelen "ödendi" bildirimi e-postayı yetkilendirir;
// kullanıcı aynı e-postayla en fazla MAX_DEVICES cihazda uygulamayı açar. İade gelirse erişim kapanır.
// Depo (Netlify Blobs) dışarıdan verilir; testler sahte depoyla çalışır. E-postalar özetlenmiş (SHA-256) saklanır.
import {createHash,createHmac,randomBytes,timingSafeEqual} from "node:crypto";

export const MAX_DEVICES=2;
const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
export const normEmail=e=>String(e||"").trim().toLowerCase();
const isEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;
export const emailHash=e=>createHash("sha256").update(normEmail(e)).digest("hex");
const b64u=b=>Buffer.from(b).toString("base64url");
const same=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)};

async function secret(store){let s=await store.get("secret");if(!s){s=randomBytes(32).toString("hex");await store.set("secret",s)}return s}
export async function sign(store,payload){const p=b64u(JSON.stringify(payload));return p+"."+createHmac("sha256",await secret(store)).update(p).digest("base64url")}
export async function verify(store,token){const [p,sig]=String(token||"").split(".");if(!p||!sig)return null;
  if(!same(sig,createHmac("sha256",await secret(store)).update(p).digest("base64url")))return null;try{return JSON.parse(Buffer.from(p,"base64url").toString())}catch(e){return null}}

/** Ödemeyi kaydeder (aynı e-posta ikinci kez alırsa kayıt korunur, iade işareti kalkar). */
export async function grant(store,email,{src="manual",order=null,now=Date.now(),hash=null}={}){
  const h=hash||emailHash(email),k="paid/"+h,old=await store.get(k,{type:"json"});
  const rec={...(old||{devices:[]}),src,order:order??old?.order??null,paidAt:old?.paidAt||now,revoked:false};
  await store.setJSON(k,rec);if(order!=null)await store.set("order/"+order,h);return rec}
export async function revoke(store,{email,order}){
  const h=email?emailHash(email):order!=null?await store.get("order/"+order):null;if(!h)return false;
  const k="paid/"+h,rec=await store.get(k,{type:"json"});if(!rec)return false;rec.revoked=true;await store.setJSON(k,rec);return true}

/** Shopify webhook imzası: gövdenin HMAC-SHA256'sı (base64), X-Shopify-Hmac-Sha256 başlığında. */
export const shopifyOk=(raw,header,secretKey)=>!!secretKey&&!!header&&same(createHmac("sha256",secretKey).update(raw,"utf8").digest("base64"),header);

export function makeAccessApi({store,env={},now=()=>Date.now()}){
  return async req=>{
    const a=new URL(req.url).searchParams.get("a");
    if(req.method!=="POST")return json({error:"method"},405);
    const raw=await req.text();
    // Shopify: orders/paid → erişim aç, refunds/create ya da orders/cancelled → kapat
    if(a==="shopify"){
      if(!shopifyOk(raw,req.headers.get("x-shopify-hmac-sha256"),env.SHOPIFY_WEBHOOK_SECRET))return json({error:"signature"},401);
      const topic=req.headers.get("x-shopify-topic")||"";let o;try{o=JSON.parse(raw)}catch(e){return json({error:"json"},400)}
      if(topic==="orders/paid"){const email=o.email||o.contact_email||o.customer?.email;if(!isEmail(normEmail(email)))return json({ok:true,skipped:"email"});
        await grant(store,email,{src:"shopify",order:o.id,now:now()});return json({ok:true})}
      if(topic==="refunds/create"){await revoke(store,{order:o.order_id});return json({ok:true})}
      if(topic==="orders/cancelled"){await revoke(store,{order:o.id,email:o.email});return json({ok:true})}
      return json({ok:true,skipped:topic});
    }
    let b;try{b=JSON.parse(raw||"{}")}catch(e){return json({error:"json"},400)}
    // Yönetici: elle erişim ver/kapat ya da cihazları sıfırla (ör. havale, hediye, test)
    if(a==="grant"||a==="revoke"||a==="reset"){
      if(!env.ACCESS_ADMIN_KEY||!same(b.key||"",env.ACCESS_ADMIN_KEY))return json({error:"auth"},401);
      const email=normEmail(b.email);if(!isEmail(email))return json({error:"email"},400);
      if(a==="grant"){await grant(store,email,{src:"manual",now:now()});return json({ok:true})}
      if(a==="revoke")return json({ok:await revoke(store,{email})});
      const k="paid/"+emailHash(email),rec=await store.get(k,{type:"json"});if(!rec)return json({ok:false});rec.devices=[];await store.setJSON(k,rec);return json({ok:true});
    }
    // Uygulama: satın alınan e-postayla bu cihazı etkinleştir
    if(a==="claim"){
      const email=normEmail(b.email),device=String(b.device||"");
      if(!isEmail(email))return json({error:"email"},400);if(!/^[a-z0-9-]{8,64}$/i.test(device))return json({error:"device"},400);
      const k="paid/"+emailHash(email),rec=await store.get(k,{type:"json"});
      if(!rec)return json({error:"not_found"},404);if(rec.revoked)return json({error:"revoked"},403);
      if(!rec.devices.includes(device)){if(rec.devices.length>=MAX_DEVICES)return json({error:"devices",max:MAX_DEVICES},409);rec.devices.push(device);await store.setJSON(k,rec)}
      return json({ok:true,token:await sign(store,{h:emailHash(email),d:device})});
    }
    // Uygulama: erişim hâlâ geçerli mi (iade kontrolü)
    if(a==="check"){
      const t=await verify(store,b.token);if(!t)return json({ok:false,error:"token"},401);
      const rec=await store.get("paid/"+t.h,{type:"json"});
      if(!rec||rec.revoked)return json({ok:false,revoked:true});
      return json({ok:rec.devices.includes(t.d),revoked:false});
    }
    return json({error:"action"},400);
  };
}
