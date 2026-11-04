// 5 dakikada bir: zamanı gelen vakit bildirimlerini gönderir.
import {getStore} from "@netlify/blobs";
import webpush from "web-push";
import {makeCron} from "../lib/push-core.mjs";

export default async()=>{const r=await makeCron({store:getStore("push"),webpush})(Date.now());console.log("push-cron",JSON.stringify(r))};
export const config={schedule:"*/5 * * * *"};
