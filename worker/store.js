// Netlify Blobs arayüzünün (get/set/setJSON/delete/list) Cloudflare D1 üzerindeki karşılığı.
// Böylece push / erişim / sayaç çekirdekleri (netlify/lib/*-core.mjs) iki ortamda da değişmeden çalışır.
let ready=null;
export function d1Store(db,ns){
  const init=()=>ready||=db.prepare("CREATE TABLE IF NOT EXISTS kv (ns TEXT NOT NULL, k TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY (ns, k))").run().catch(e=>{ready=null;throw e});
  const one=async k=>{await init();const r=await db.prepare("SELECT v FROM kv WHERE ns=?1 AND k=?2").bind(ns,k).first();return r?r.v:null};
  return{
    async get(k,o){const v=await one(k);return v==null?null:o?.type==="json"?JSON.parse(v):v},
    async set(k,v){await init();await db.prepare("INSERT INTO kv (ns,k,v) VALUES (?1,?2,?3) ON CONFLICT(ns,k) DO UPDATE SET v=excluded.v").bind(ns,k,String(v)).run()},
    async setJSON(k,v){return this.set(k,JSON.stringify(v))},
    async delete(k){await init();await db.prepare("DELETE FROM kv WHERE ns=?1 AND k=?2").bind(ns,k).run()},
    /** Önekle eşleşen anahtar ve değerler tek sorguda (panel özeti için). */
    async entries({prefix=""}={}){await init();const {results}=await db.prepare("SELECT k,v FROM kv WHERE ns=?1 AND substr(k,1,?3)=?2 ORDER BY k").bind(ns,prefix,prefix.length).all();return results.map(r=>({key:r.k,value:r.v}))},
    async list({prefix=""}={}){await init();const {results}=await db.prepare("SELECT k FROM kv WHERE ns=?1 AND substr(k,1,?3)=?2 ORDER BY k").bind(ns,prefix,prefix.length).all();return{blobs:results.map(r=>({key:r.k}))}}
  };
}
