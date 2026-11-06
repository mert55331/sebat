// Anonim kullanım sayacı: POST {e} → günlük toplam. GET ?key=STATS_KEY → son 30 günün tablosu.
import {getStore} from "@netlify/blobs";
import {makeStatsApi} from "../lib/stats-core.mjs";

export default async req=>makeStatsApi({store:getStore("stats"),key:process.env.STATS_KEY||process.env.ACCESS_ADMIN_KEY})(req);
