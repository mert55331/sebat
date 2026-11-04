// Vakit bildirimi abonelikleri: /.netlify/functions/push?a=key|subscribe|unsubscribe|done|test
import {getStore} from "@netlify/blobs";
import webpush from "web-push";
import {makePushApi} from "../lib/push-core.mjs";

export default async req=>makePushApi({store:getStore("push"),webpush})(req);
