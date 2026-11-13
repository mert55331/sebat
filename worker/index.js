// Cloudflare Workers girişi: /api/* sunucu uçları, geri kalan her şey statik site (dist/).
// Zamanlanmış görev (wrangler.jsonc > triggers.crons) 5 dakikada bir vakit bildirimlerini gönderir.
import {makePushApi,makeCron} from "../netlify/lib/push-core.mjs";
import {makeAccessApi} from "../netlify/lib/access-core.mjs";
import {makeStatsApi} from "../netlify/lib/stats-core.mjs";
import {makePayApi} from "../netlify/lib/pay-core.mjs";
import {makeWaitlistApi} from "../netlify/lib/waitlist-core.mjs";
import {makeSyncApi} from "../netlify/lib/sync-core.mjs";
import {makeAuthApi,resendMailer} from "../netlify/lib/auth-core.mjs";
import {d1Store} from "./store.js";
import webpush from "./webpush.js";

export default{
  async fetch(req,env){
    const p=new URL(req.url).pathname;
    try{
      if(p==="/api/push")return await makePushApi({store:d1Store(env.DB,"push"),webpush})(req);
      if(p==="/api/access")return await makeAccessApi({store:d1Store(env.DB,"access"),env})(req);
      if(p==="/api/auth"){const host=new URL(req.url).hostname,local=host==="localhost"||host==="127.0.0.1";
        return await makeAuthApi({store:d1Store(env.DB,"access"),mailer:resendMailer(env),devEcho:local&&env.OTP_DEV_ECHO==="1"})(req)}
      if(p==="/api/waitlist")return await makeWaitlistApi({store:d1Store(env.DB,"waitlist"),key:env.ACCESS_ADMIN_KEY})(req);
      if(p==="/api/sync")return await makeSyncApi({store:d1Store(env.DB,"access")})(req);
      if(p==="/api/pay")return await makePayApi({store:d1Store(env.DB,"access"),env})(req);
      if(p==="/api/stats")return await makeStatsApi({store:d1Store(env.DB,"stats"),key:env.STATS_KEY||env.ACCESS_ADMIN_KEY,price:+(env.PAYTR_PRICE_TL||299)})(req);
    }catch(e){console.error(p,e);return new Response(JSON.stringify({error:"server"}),{status:500,headers:{"content-type":"application/json"}})}
    if(p.startsWith("/api/"))return new Response(JSON.stringify({error:"not_found"}),{status:404,headers:{"content-type":"application/json"}});
    return env.ASSETS.fetch(req);
  },
  async scheduled(event,env,ctx){
    ctx.waitUntil(makeCron({store:d1Store(env.DB,"push"),webpush})(Date.now()).then(r=>console.log("push-cron",JSON.stringify(r))));
  }
};
