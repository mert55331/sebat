// PayTR: /api/pay?a=config|start|callback
import {getStore} from "@netlify/blobs";
import {makePayApi} from "../lib/pay-core.mjs";

export default async req=>makePayApi({store:getStore("access"),env:process.env})(req);
