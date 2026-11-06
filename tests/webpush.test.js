import {describe,it,expect} from "vitest";
import {createECDH,randomBytes,createPublicKey,verify} from "node:crypto";
import ece from "http_ece";
import {encrypt,generateVAPIDKeys,vapidHeader,sendNotification} from "../worker/webpush.js";

const b64u=b=>Buffer.from(b).toString("base64url");
function receiver(){const ecdh=createECDH("prime256v1");ecdh.generateKeys();return{ecdh,auth:randomBytes(16),keys:{p256dh:b64u(ecdh.getPublicKey()),auth:null}}}

describe("web push (WebCrypto)",()=>{
  it("şifrelenen yük tarayıcı tarafında (http_ece referansı) çözülür",async()=>{
    const r=receiver();r.keys.auth=b64u(r.auth);
    const body=await encrypt('{"title":"Akşam vakti"}',r.keys);
    const plain=ece.decrypt(Buffer.from(body),{version:"aes128gcm",privateKey:r.ecdh,authSecret:r.auth});
    expect(plain.toString()).toBe('{"title":"Akşam vakti"}');
  });
  it("VAPID imzası açık anahtarla doğrulanır",async()=>{
    const k=await generateVAPIDKeys();expect(Buffer.from(k.publicKey,"base64url").length).toBe(65);
    const h=await vapidHeader("https://fcm.googleapis.com/fcm/send/abc",{subject:"mailto:a@b.co",...k},Date.UTC(2026,0,1));
    const [,t,kk]=h.match(/^vapid t=([^,]+), k=(.+)$/);expect(kk).toBe(k.publicKey);
    const [hd,bd,sg]=t.split(".");const claims=JSON.parse(Buffer.from(bd,"base64url"));
    expect(claims).toMatchObject({aud:"https://fcm.googleapis.com",sub:"mailto:a@b.co"});
    const pub=Buffer.from(k.publicKey,"base64url");
    const key=createPublicKey({key:{kty:"EC",crv:"P-256",x:b64u(pub.subarray(1,33)),y:b64u(pub.subarray(33))},format:"jwk"});
    expect(verify("sha256",Buffer.from(hd+"."+bd),{key,dsaEncoding:"ieee-p1363"},Buffer.from(sg,"base64url"))).toBe(true);
  });
  it("hata kodunu statusCode olarak fırlatır",async()=>{
    const r=receiver();r.keys.auth=b64u(r.auth);const k=await generateVAPIDKeys();let seen;
    const fake=async(url,o)=>{seen=o;return new Response("gone",{status:410})};
    await expect(sendNotification({endpoint:"https://push.example/x",keys:r.keys},"{}",{vapidDetails:{subject:"mailto:a@b.co",...k},TTL:60,urgency:"high"},fake)).rejects.toMatchObject({statusCode:410});
    expect(seen.headers).toMatchObject({"Content-Encoding":"aes128gcm",TTL:"60",Urgency:"high"});
  });
});
