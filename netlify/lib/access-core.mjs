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

/** Ödemeyi kaydeder (aynı e-posta ikinci kez alırsa kayıt korunur, iade işareti kalkar; yeni ödeme yapan cihaza yer açılır). */
export async function grant(store,email,{src="manual",order=null,now=Date.now(),hash=null}={}){
  const h=hash||emailHash(email),k="paid/"+h,old=await store.get(k,{type:"json"});
  const rec={...(old||{devices:[]}),src,order:order??old?.order??null,paidAt:old?.paidAt||now,revoked:false};
  // Aynı e-postayla YENİ bir ödeme geldiyse ve cihaz sınırı doluysa, ödemeyi yapan cihaza yer aç (en eski cihaz çıkar).
  if(old&&order!=null&&order!==old.order&&(old.devices||[]).length>=MAX_DEVICES)rec.devices=old.devices.slice(-(MAX_DEVICES-1));
  await store.setJSON(k,rec);if(order!=null)await store.set("order/"+order,h);return rec}
export async function revoke(store,{email,order}){
  const h=email?emailHash(email):order!=null?await store.get("order/"+order):null;if(!h)return false;
  const k="paid/"+h,rec=await store.get(k,{type:"json"});if(!rec)return false;rec.revoked=true;await store.setJSON(k,rec);return true}

/** Sahip için tek kullanımlık kurulum kodu (yalnız SHA-256 özeti burada; kodun kendisi depoda yok).
 *  İlk kullanımda sahibin e-postasına erişim tanımlanır ve kod kalıcı olarak geçersiz olur. */
export const OWNER_BOOTSTRAP={hash:"83eccec40e55b71bfc8e2dad5e0588d804e17991c21b2b1f02904b7cfae87963",email:"sebatnamaz@gmail.com"};
const sha=s=>createHash("sha256").update(s).digest("hex");

/** Aktivasyon kodu: 12 karakter (karışabilen harfler yok), tek kullanımlık, 30 gün geçerli; yalnız özeti saklanır. */
const ALPH="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const normCode=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
export async function newActivationCode(store,h,now=Date.now()){let c="";while(c.length<12)for(const x of randomBytes(16))if(x<248&&c.length<12)c+=ALPH[x%31]; // 248=8·31: eşit dağılım
  await store.setJSON("act/"+emailHash(c),{h,exp:now+30*864e5,used:false});return c.match(/.{4}/g).join("-")}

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
      if(a==="grant"){await grant(store,email,{src:"manual",now:now()});return json({ok:true,code:await newActivationCode(store,emailHash(email),now())})}
      if(a==="code"){if(!await store.get("paid/"+emailHash(email),{type:"json"}))return json({error:"not_found"},404);return json({ok:true,code:await newActivationCode(store,emailHash(email),now())})}
      if(a==="revoke")return json({ok:await revoke(store,{email})});
      const k="paid/"+emailHash(email),rec=await store.get(k,{type:"json"});if(!rec)return json({ok:false});rec.devices=[];await store.setJSON(k,rec);return json({ok:true});
    }
    // Uygulama: bu cihazı etkinleştir. Yalnız e-posta YETMEZ; üç kanıttan biri gerekir:
    //  1) e-posta doğrulama jetonu (auth-core: tek kullanımlık kod) — kimlik kanıtı,
    //  2) satıcının verdiği tek kullanımlık aktivasyon kodu,
    //  3) ödemeyi bu cihazın başlattığı sipariş (sipariş no + aynı cihaz kimliği).
    // Satın alma (paid kaydı) ayrıca ve her durumda kontrol edilir.
    if(a==="claim"){
      const device=String(b.device||"");if(!/^[a-z0-9-]{8,64}$/i.test(device))return json({error:"device"},400);
      let h=null,codeKey=null;
      if(b.auth){const t=await verify(store,b.auth);if(!t||t.kind!=="auth"||!(t.exp>now()))return json({error:"auth"},401);h=t.h}
      else if(b.code){const c=normCode(b.code);if(c.length<8)return json({error:"code"},400);codeKey="act/"+emailHash(c);let r=await store.get(codeKey,{type:"json"});
        if(!r&&same(sha(c),OWNER_BOOTSTRAP.hash)&&!await store.get("bootstrap-used")){   // sahibin ilk girişi
          await grant(store,OWNER_BOOTSTRAP.email,{src:"owner",now:now()});await store.set("bootstrap-used",String(now()));
          r={h:emailHash(OWNER_BOOTSTRAP.email),exp:now()+864e5,used:false};await store.setJSON(codeKey,r)}
        if(!r||r.used||r.exp<now())return json({error:"code"},401);h=r.h}
      else if(b.order){const p=await store.get("pend/"+String(b.order),{type:"json"});if(!p||!p.done||p.device!==device)return json({error:"order"},401);h=p.h}
      else return json({error:"proof"},401);
      const k="paid/"+h,rec=await store.get(k,{type:"json"});
      if(!rec)return json({error:"not_found"},404);if(rec.revoked)return json({error:"revoked"},403);
      const act=codeKey?await store.get(codeKey,{type:"json"}):null;
      if(!rec.devices.includes(device)){
        const i=act?.replace?rec.devices.indexOf(act.replace):-1;
        if(i>=0)rec.devices[i]=device;   // taşıma: eski cihazın yerine
        else{if(rec.devices.length>=MAX_DEVICES)return json({error:"devices",max:MAX_DEVICES},409);rec.devices.push(device)}
        await store.setJSON(k,rec)}
      const box=act?.box||null;
      if(act){act.used=now();delete act.box;await store.setJSON(codeKey,act)}
      return json({ok:true,token:await sign(store,{kind:"lic",h,d:device}),...(box?{box}:{})});
    }
    // Uygulama: başka bir tarayıcıya / ana ekran uygulamasına taşı. Geçerli lisans jetonu gerekir.
    // 8 karakterlik tek kullanımlık taşıma kodu (6 saat) döner; yeni cihaz eskisinin YERİNE geçer (cihaz sayısı artmaz).
    // box: istemcinin kendi anahtarıyla şifrelediği plan verisi (sunucu çözemez; anahtar kodun ikinci yarısıdır ve sunucuya gelmez).
    if(a==="move"){
      const t=await verify(store,b.token);if(!t||t.kind!=="lic")return json({error:"token"},401);
      const rec=await store.get("paid/"+t.h,{type:"json"});if(!rec||rec.revoked||!rec.devices.includes(t.d))return json({error:"token"},401);
      const box=b.box==null?null:String(b.box);if(box&&box.length>262144)return json({error:"box"},413);
      let c="";while(c.length<8)for(const x of randomBytes(16))if(x<248&&c.length<8)c+=ALPH[x%31];
      await store.setJSON("act/"+emailHash(c),{h:t.h,exp:now()+6*3600e3,used:false,replace:t.d,box});
      return json({ok:true,code:c});
    }
    // Uygulama: erişim hâlâ geçerli mi (iade kontrolü)
    if(a==="check"){
      const t=await verify(store,b.token);if(!t||(t.kind&&t.kind!=="lic"))return json({ok:false,error:"token"},401);
      const rec=await store.get("paid/"+t.h,{type:"json"});
      if(!rec||rec.revoked)return json({ok:false,revoked:true});
      return json({ok:rec.devices.includes(t.d),revoked:false});
    }
    return json({error:"action"},400);
  };
}
