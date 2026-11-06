// Erişim: /.netlify/functions/access?a=shopify|claim|check|grant|revoke|reset
import {getStore} from "@netlify/blobs";
import {makeAccessApi} from "../lib/access-core.mjs";

export default async req=>makeAccessApi({store:getStore("access"),env:{SHOPIFY_WEBHOOK_SECRET:process.env.SHOPIFY_WEBHOOK_SECRET,ACCESS_ADMIN_KEY:process.env.ACCESS_ADMIN_KEY}})(req);
