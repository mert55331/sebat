// Güvenlik senaryoları: kimlik ≠ satın alma, e-posta tek başına yetmez, kullanıcı yalıtımı, jeton türleri, ödemesiz erişim yok.
import {describe,it,expect} from "vitest";
import {makeAccessApi,sign} from "../netlify/lib/access-core.mjs";
import {makeAuthApi,MAX_TRIES} from "../netlify/lib/auth-core.mjs";
import {makeSyncApi} from "../netlify/lib/sync-core.mjs";
import {makePayApi,callbackHash} from "../netlify/lib/pay-core.mjs";

const mem=()=>{const m=new Map();return{m,get:async(k,o)=>{const v=m.get(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},set:async(k,v)=>{m.set(k,v)},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))},delete:async k=>{m.delete(k)}}};
const call=(api,a,b)=>api(new Request("https://x/?a="+a,{method:"POST",body:JSON.stringify(b)}));
const J=async r=>({status:r.status,...(await r.json())});
const ENV={v:2,alg:"AES-GCM",kdf:"PBKDF2-SHA256",iter:210000,salt:"c2FsdA",iv:"aXY",ct:"Y2lwaGVy"};
function world(){let t=1e12;const store=mem(),sent=[],now=()=>t;
  const mailer=async(to,code)=>{sent.push({to,code})};
  return{store,sent,now,tick:ms=>{t+=ms},acc:makeAccessApi({store,env:{ACCESS_ADMIN_KEY:"adm"},now}),auth:makeAuthApi({store,mailer,now}),sync:makeSyncApi({store,now})}}
async function login(w,email){await call(w.auth,"start",{email});const code=w.sent.filter(x=>x.to===email).at(-1).code;return (await J(await call(w.auth,"verify",{email,code}))).auth}

describe("e-posta tek başına yetmez",()=>{
  it("yalnız e-postayla (kanıtsız) erişim açılamaz",async()=>{const w=world();await call(w.acc,"grant",{email:"a@b.co",key:"adm"});
    expect((await J(await call(w.acc,"claim",{email:"a@b.co",device:"device-0001"})))).toMatchObject({status:401,error:"proof"});});
  it("e-posta doğrulandıktan sonra açılır; satın alma yoksa yine açılmaz (kimlik ≠ satın alma)",async()=>{const w=world();
    const auth=await login(w,"a@b.co");expect((await J(await call(w.acc,"claim",{auth,device:"device-0001"})))).toMatchObject({status:404,error:"not_found"});
    await call(w.acc,"grant",{email:"a@b.co",key:"adm"});expect((await J(await call(w.acc,"claim",{auth,device:"device-0001"}))).ok).toBe(true);});
  it("başkasının doğrulama jetonu kendi e-postasının satın almasını açar, başkasınınkini değil",async()=>{const w=world();
    await call(w.acc,"grant",{email:"kurban@x.co",key:"adm"});const auth=await login(w,"saldirgan@x.co");
    expect((await J(await call(w.acc,"claim",{auth,device:"device-0002"}))).status).toBe(404);});
});

describe("tek kullanımlık kod (OTP)",()=>{
  it("yanlış kod 5 denemede kilitlenir, süresi dolar, bir kez kullanılır",async()=>{const w=world();await call(w.auth,"start",{email:"a@b.co"});const {code}=w.sent[0];
    for(let i=0;i<MAX_TRIES;i++)expect((await call(w.auth,"verify",{email:"a@b.co",code:code==="000000"?"111111":"000000"})).status).toBe(401);
    expect((await J(await call(w.auth,"verify",{email:"a@b.co",code}))).error).toBe("locked");
    await call(w.auth,"start",{email:"a@b.co"});w.tick(11*60e3);expect((await J(await call(w.auth,"verify",{email:"a@b.co",code:w.sent.at(-1).code}))).error).toBe("expired");
    await call(w.auth,"start",{email:"a@b.co"});const c=w.sent.at(-1).code;expect((await call(w.auth,"verify",{email:"a@b.co",code:c})).status).toBe(200);
    expect((await call(w.auth,"verify",{email:"a@b.co",code:c})).status).toBe(401);});
  it("e-posta başına 15 dk'da en fazla 3 kod; kod sunucuda düz metin saklanmaz",async()=>{const w=world();
    for(let i=0;i<3;i++)expect((await call(w.auth,"start",{email:"a@b.co"})).status).toBe(200);expect((await call(w.auth,"start",{email:"a@b.co"})).status).toBe(429);
    const raw=[...w.store.m.values()].join(" ");for(const s of w.sent)expect(raw).not.toContain(`"${s.code}"`);expect(raw).not.toContain("a@b.co");});
  it("e-posta servisi yoksa kod verilmez (503), cevapta kod sızmaz",async()=>{const api=makeAuthApi({store:mem(),mailer:null});
    expect((await J(await call(api,"start",{email:"a@b.co"})))).toMatchObject({status:503});
    const w=world();expect(await (await call(w.auth,"start",{email:"a@b.co"})).json()).toEqual({ok:true});});
});

describe("aktivasyon kodu ve sipariş",()=>{
  it("satıcının kodu tek kullanımlık; tahmin edilen kod işe yaramaz",async()=>{const w=world();const {code}=await J(await call(w.acc,"grant",{email:"a@b.co",key:"adm"}));
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect((await call(w.acc,"claim",{code:"AAAA-BBBB-CCCC",device:"device-0001"})).status).toBe(401);
    expect((await J(await call(w.acc,"claim",{code:code.toLowerCase(),device:"device-0001"}))).ok).toBe(true);
    expect((await call(w.acc,"claim",{code,device:"device-0002"})).status).toBe(401);});
  it("sipariş no ile yalnız ödemeyi başlatan cihaz açabilir, ödeme tamamlanmadan açılamaz",async()=>{const store=mem();
    const env={PAYTR_MERCHANT_ID:"1",PAYTR_MERCHANT_KEY:"K",PAYTR_MERCHANT_SALT:"S"};
    const pay=makePayApi({store,env,fetcher:async()=>new Response(JSON.stringify({status:"success",token:"T"}))}),acc=makeAccessApi({store});
    const {oid}=await (await pay(new Request("https://x/?a=start",{method:"POST",body:JSON.stringify({email:"a@b.co",name:"Ali Veli",phone:"05321234567",consent:true,device:"device-PAY1"})}))).json();
    expect((await call(acc,"claim",{order:oid,device:"device-PAY1"})).status).toBe(401);
    const f={merchant_oid:oid,status:"success",total_amount:"29900"};f.hash=callbackHash(env,f);
    await pay(new Request("https://x/?a=callback",{method:"POST",body:new URLSearchParams(f).toString()}));
    expect((await call(acc,"claim",{order:oid,device:"device-BASKA"})).status).toBe(401);
    expect((await J(await call(acc,"claim",{order:oid,device:"device-PAY1"}))).ok).toBe(true);});
});

describe("bulut yedek yalıtımı",()=>{
  async function two(){const w=world();for(const e of ["a@b.co","c@d.co"])await call(w.acc,"grant",{email:e,key:"adm"});
    const A=(await J(await call(w.acc,"claim",{auth:await login(w,"a@b.co"),device:"device-000A"}))).token;
    const C=(await J(await call(w.acc,"claim",{auth:await login(w,"c@d.co"),device:"device-000C"}))).token;return{w,A,C}}
  it("herkes yalnız kendi yedeğini görür",async()=>{const {w,A,C}=await two();
    await call(w.sync,"put",{token:A,json:JSON.stringify(ENV)});
    expect((await J(await call(w.sync,"get",{token:A}))).json).toBe(JSON.stringify(ENV));
    expect((await J(await call(w.sync,"get",{token:C}))).json).toBeNull();});
  it("şifresiz (düz metin) yedek reddedilir",async()=>{const {w,A}=await two();
    expect((await call(w.sync,"put",{token:A,json:JSON.stringify({name:"Ali",log:{}})})).status).toBe(422);
    expect((await call(w.sync,"put",{token:A,json:JSON.stringify({...ENV,iter:1000})})).status).toBe(422);});
  it("doğrulama jetonu yedekte, sahte/değiştirilmiş jeton hiçbir yerde kullanılamaz",async()=>{const {w}=await two();
    const auth=await login(w,"a@b.co");expect((await call(w.sync,"get",{token:auth})).status).toBe(401);
    const forged=(await sign(mem(),{kind:"lic",h:"x",d:"device-000A"}));expect((await call(w.sync,"get",{token:forged})).status).toBe(401);
    const lic=(await J(await call(w.acc,"claim",{auth,device:"device-000A"}))).token;expect((await call(w.acc,"claim",{auth:lic,device:"device-000Z"})).status).toBe(401);});
  it("cihaz sınırından düşen ya da iade edilen erişim yedeğe ulaşamaz",async()=>{const {w,A}=await two();
    await call(w.acc,"reset",{email:"a@b.co",key:"adm"});expect((await call(w.sync,"get",{token:A})).status).toBe(403);});
  it("süresi dolmuş doğrulama jetonu reddedilir",async()=>{const w=world();await call(w.acc,"grant",{email:"a@b.co",key:"adm"});const auth=await login(w,"a@b.co");
    w.tick(31*864e5);expect((await call(w.acc,"claim",{auth,device:"device-0001"})).status).toBe(401);});
});

import {makeWaitlistApi} from "../netlify/lib/waitlist-core.mjs";
describe("ön kayıt",()=>{it("onaysız kayıt yok; liste yalnız yönetici anahtarıyla",async()=>{const store=(()=>{const m=new Map();return{get:async(k,o)=>{const v=m.get(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},setJSON:async(k,v)=>{m.set(k,JSON.stringify(v))},delete:async k=>{m.delete(k)},list:async({prefix})=>({blobs:[...m.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))})}})();
  const api=makeWaitlistApi({store,key:"adm"}),c=(a,b)=>api(new Request("https://x/?a="+a,{method:"POST",body:JSON.stringify(b)}));
  expect((await c("add",{email:"a@b.co"})).status).toBe(400);expect((await c("add",{email:"a@b.co",consent:true})).status).toBe(200);
  expect((await c("list",{key:"yanlis"})).status).toBe(401);expect((await (await c("list",{key:"adm"})).json()).list[0].email).toBe("a@b.co");
  expect((await (await c("clear",{key:"adm"})).json()).deleted).toBe(1);});});

describe("ana ekrana / başka tarayıcıya taşıma",()=>{
  const setup=async()=>{const w=world();const {code}=await J(await call(w.acc,"grant",{email:"a@b.co",key:"adm"}));
    const {token}=await J(await call(w.acc,"claim",{code,device:"device-INAPP"}));return{w,token}};
  it("geçerli lisansla taşıma kodu alınır; yeni cihaz eskisinin yerine geçer (cihaz sayısı artmaz)",async()=>{const {w,token}=await setup();
    const m=await J(await call(w.acc,"move",{token,box:"sifreli-veri"}));expect(m.code).toMatch(/^[A-Z2-9]{8}$/);
    const c=await J(await call(w.acc,"claim",{code:m.code,device:"device-SAFARI"}));expect(c.ok).toBe(true);expect(c.box).toBe("sifreli-veri");
    const rec=JSON.parse([...w.store.m.entries()].find(([k])=>k.startsWith("paid/"))[1]);expect(rec.devices).toEqual(["device-SAFARI"]);
    // eski cihazın jetonu artık geçersiz, yeni cihazınki geçerli
    expect((await J(await call(w.acc,"check",{token}))).ok).toBe(false);expect((await J(await call(w.acc,"check",{token:c.token}))).ok).toBe(true);});
  it("taşıma kodu tek kullanımlık, 6 saatte biter; şifreli veri kullanıldıktan sonra silinir",async()=>{const {w,token}=await setup();
    const m=await J(await call(w.acc,"move",{token,box:"x"}));await call(w.acc,"claim",{code:m.code,device:"device-SAFARI"});
    expect((await call(w.acc,"claim",{code:m.code,device:"device-PWA"})).status).toBe(401);expect([...w.store.m.values()].join(" ")).not.toContain('"box":"x"');
    const {token:t2}=await J(await call(w.acc,"claim",{code:(await J(await call(w.acc,"code",{email:"a@b.co",key:"adm"}))).code,device:"device-PWA"}));
    const m2=await J(await call(w.acc,"move",{token:t2}));w.tick(7*3600e3);expect((await call(w.acc,"claim",{code:m2.code,device:"device-YENI"})).status).toBe(401);});
  it("lisanssız ya da sahte jetonla taşıma kodu alınamaz",async()=>{const w=world();
    expect((await call(w.acc,"move",{token:"sahte"})).status).toBe(401);
    const auth=await login(w,"a@b.co");expect((await call(w.acc,"move",{token:auth})).status).toBe(401);});
});

describe("aynı e-postayla yeniden ödeme",()=>{
  it("cihaz sınırı doluyken yeni bir ödeme, ödemeyi yapan cihazın girmesini sağlar",async()=>{const store=mem();
    const env={PAYTR_MERCHANT_ID:"1",PAYTR_MERCHANT_KEY:"K",PAYTR_MERCHANT_SALT:"S"};
    const pay=makePayApi({store,env,fetcher:async()=>new Response(JSON.stringify({status:"success",token:"T"}))}),acc=makeAccessApi({store});
    const buy=async dev=>{const {oid}=await (await pay(new Request("https://x/?a=start",{method:"POST",body:JSON.stringify({email:"a@b.co",name:"Ali Veli",phone:"05321234567",consent:true,device:dev})}))).json();
      const f={merchant_oid:oid,status:"success",total_amount:"29900"};f.hash=callbackHash(env,f);await pay(new Request("https://x/?a=callback",{method:"POST",body:new URLSearchParams(f).toString()}));return oid};
    const o1=await buy("device-AAA1");expect((await J(await call(acc,"claim",{order:o1,device:"device-AAA1"}))).ok).toBe(true);
    const o2=await buy("device-BBB2");expect((await J(await call(acc,"claim",{order:o2,device:"device-BBB2"}))).ok).toBe(true);
    // üçüncü cihaz: aynı siparişle giremez (sınır), ama yeni ödeme yaparsa girer
    const o3=await buy("device-CCC3");expect((await J(await call(acc,"claim",{order:o3,device:"device-CCC3"}))).ok).toBe(true);
    // aynı bildirimin tekrarı cihazları silmez
    const f={merchant_oid:o3,status:"success",total_amount:"29900"};f.hash=callbackHash(env,f);await pay(new Request("https://x/?a=callback",{method:"POST",body:new URLSearchParams(f).toString()}));
    const rec=JSON.parse([...store.m.entries()].find(([k])=>k.startsWith("paid/"))[1]);expect(rec.devices).toEqual(["device-BBB2","device-CCC3"]);});
});
