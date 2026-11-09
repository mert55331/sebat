// Bulut yedek: /api/sync?a=put|get|delete
import {getStore} from "@netlify/blobs";
import {makeSyncApi} from "../lib/sync-core.mjs";

export default async req=>makeSyncApi({store:getStore("access")})(req);
