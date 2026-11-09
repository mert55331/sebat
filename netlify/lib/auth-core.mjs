// Kimlik doğrulama: e-postaya 6 haneli tek kullanımlık kod (OTP). Satın alma kontrolünden ayrıdır:
// bu jeton yalnız "bu e-postanın sahibi benim" der; erişim için ayrıca ödeme kaydı aranır (access-core claim).
// Güvenlik: kod yalnız özetiyle saklanır, 10 dk geçerli, 5 yanlış denemede iptal; e-posta başına 15 dk'da en fazla 3 kod.
import {createHash,randomInt,timingSafeEqual} from "node:crypto";
import {sign,emailHash,normEmail} from "./access-core.mjs";

const json=(b,s=200)=>new Response(JSON.stringify(b),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
const isEmail=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;
const hashCode=(h,code)=>createHash("sha256").update(h+":"+code).digest("hex");
const same=(a,b)=>a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export const OTP_TTL=10*60e3,MAX_TRIES=5,MAX_SENDS=3,SEND_WINDOW=15*60e3,AUTH_TTL=30*864e5;

/** Resend ile e-posta (RESEND_API_KEY, MAIL_FROM). Yoksa null: e-posta doğrulaması kapalı. */
export function resendMailer(env,fetcher=fetch){if(!env.RESEND_API_KEY||!env.MAIL_FROM)return null;
  return async(to,code)=>{const r=await fetcher("https://api.resend.com/emails",{method:"POST",headers:{authorization:`Bearer ${env.RESEND_API_KEY}`,"content-type":"application/json"},
    body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject:`Sebat giriş kodun: ${code}`,text:`Sebat'a giriş kodun: ${code}\n\nKod 10 dakika geçerli. Bu isteği sen yapmadıysan bu e-postayı yok sayabilirsin.`})});
    if(!r.ok)throw new Error("mail "+r.status)}}

/** mailer(to, code): kodu gönderir. devEcho: yalnız yerel geliştirmede kodu cevapta döndürür. */
export function makeAuthApi({store,mailer,devEcho=false,now=()=>Date.now()}){
  return async req=>{
    if(req.method!=="POST")return json({error:"method"},405);
    const a=new URL(req.url).searchParams.get("a");let b;try{b=await req.json()}catch(e){return json({error:"json"},400)}
    const email=normEmail(b.email);if(!isEmail(email))return json({error:"email"},400);const h=emailHash(email),key="otp/"+h;
    if(a==="start"){
      if(!mailer&&!devEcho)return json({error:"mail_not_configured"},503);
      const old=await store.get(key,{type:"json"}),sends=(old?.sends||[]).filter(t=>t>now()-SEND_WINDOW);
      if(sends.length>=MAX_SENDS)return json({error:"rate",retryAfter:Math.ceil((sends[0]+SEND_WINDOW-now())/1000)},429);
      const code=String(randomInt(0,1e6)).padStart(6,"0");
      await store.setJSON(key,{c:hashCode(h,code),exp:now()+OTP_TTL,tries:0,sends:[...sends,now()]});
      if(mailer){try{await mailer(email,code)}catch(e){return json({error:"mail_failed"},502)}}
      return json(devEcho&&!mailer?{ok:true,dev:code}:{ok:true});
    }
    if(a==="verify"){
      const rec=await store.get(key,{type:"json"});if(!rec||!rec.c||rec.exp<now())return json({error:"expired"},401);
      if(rec.tries>=MAX_TRIES)return json({error:"locked"},429);
      const code=String(b.code||"").replace(/\D/g,"");
      if(code.length!==6||!same(hashCode(h,code),rec.c)){rec.tries++;await store.setJSON(key,rec);return json({error:"wrong",left:MAX_TRIES-rec.tries},401)}
      await store.setJSON(key,{sends:rec.sends});   // kod tek kullanımlık
      return json({ok:true,auth:await sign(store,{kind:"auth",h,exp:now()+AUTH_TTL})});
    }
    return json({error:"action"},400);
  };
}
