// Web Push (RFC 8030/8291/8292) yalnız WebCrypto ve fetch ile: Cloudflare Workers'ta ve Node 20+'da çalışır.
// "web-push" paketinin kullandığımız kısmıyla aynı arayüz: generateVAPIDKeys(), sendNotification(sub, payload, opts).
const te=new TextEncoder();
const b64u=buf=>{let s="";for(const c of new Uint8Array(buf))s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const unb64u=s=>{s=String(s).replace(/-/g,"+").replace(/_/g,"/");const b=atob(s+"===".slice((s.length+3)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const subtle=()=>globalThis.crypto.subtle;
async function hmac(key,data){const k=await subtle().importKey("raw",key,{name:"HMAC",hash:"SHA-256"},false,["sign"]);return new Uint8Array(await subtle().sign("HMAC",k,data))}

/** Yeni VAPID anahtar çifti (base64url: açık anahtar 65 bayt, gizli 32 bayt). */
export async function generateVAPIDKeys(){
  const kp=await subtle().generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
  const pub=new Uint8Array(await subtle().exportKey("raw",kp.publicKey)),jwk=await subtle().exportKey("jwk",kp.privateKey);
  return{publicKey:b64u(pub),privateKey:jwk.d};
}

/** VAPID yetki başlığı (RFC 8292): ES256 imzalı JWT. */
export async function vapidHeader(endpoint,{subject,publicKey,privateKey},now=Date.now()){
  const pub=unb64u(publicKey);
  const key=await subtle().importKey("jwk",{kty:"EC",crv:"P-256",d:privateKey,x:b64u(pub.slice(1,33)),y:b64u(pub.slice(33,65)),ext:true},{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
  const head=b64u(te.encode(JSON.stringify({typ:"JWT",alg:"ES256"})));
  const body=b64u(te.encode(JSON.stringify({aud:new URL(endpoint).origin,exp:Math.floor(now/1000)+12*3600,sub:subject})));
  const sig=await subtle().sign({name:"ECDSA",hash:"SHA-256"},key,te.encode(head+"."+body));
  return`vapid t=${head}.${body}.${b64u(sig)}, k=${publicKey}`;
}

/** Yükü aboneliğin anahtarlarıyla şifreler (RFC 8291, aes128gcm, tek kayıt). salt/asKeys testte sabitlenebilir. */
export async function encrypt(payload,{p256dh,auth},{salt=crypto.getRandomValues(new Uint8Array(16)),asKeys}={}){
  const ua=unb64u(p256dh),authSecret=unb64u(auth);
  const as=asKeys||await subtle().generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
  const asPub=new Uint8Array(await subtle().exportKey("raw",as.publicKey));
  const uaKey=await subtle().importKey("raw",ua,{name:"ECDH",namedCurve:"P-256"},false,[]);
  const ecdh=new Uint8Array(await subtle().deriveBits({name:"ECDH",public:uaKey},as.privateKey,256));
  const prkKey=await hmac(authSecret,ecdh);
  const ikm=await hmac(prkKey,cat(te.encode("WebPush: info\0"),ua,asPub,new Uint8Array([1])));
  const prk=await hmac(salt,ikm);
  const cek=(await hmac(prk,cat(te.encode("Content-Encoding: aes128gcm\0"),new Uint8Array([1])))).slice(0,16);
  const nonce=(await hmac(prk,cat(te.encode("Content-Encoding: nonce\0"),new Uint8Array([1])))).slice(0,12);
  const k=await subtle().importKey("raw",cek,{name:"AES-GCM"},false,["encrypt"]);
  const ct=new Uint8Array(await subtle().encrypt({name:"AES-GCM",iv:nonce},k,cat(te.encode(payload),new Uint8Array([2]))));
  const rs=new Uint8Array([0,0,16,0]); // 4096
  return cat(salt,rs,new Uint8Array([asPub.length]),asPub,ct);
}

/** Bildirimi gönderir; başarısızsa statusCode taşıyan hata fırlatır (web-push ile aynı). */
export async function sendNotification(subscription,payload,{vapidDetails,TTL=3600,urgency="normal"}={},fetcher=fetch){
  const body=await encrypt(payload,subscription.keys);
  const r=await fetcher(subscription.endpoint,{method:"POST",body,headers:{"Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream",
    TTL:String(TTL),Urgency:urgency,Authorization:await vapidHeader(subscription.endpoint,vapidDetails)}});
  if(!r.ok){const e=new Error("push "+r.status);e.statusCode=r.status;e.body=await r.text().catch(()=>"");throw e}
  return{statusCode:r.status};
}
export default{generateVAPIDKeys,sendNotification};
