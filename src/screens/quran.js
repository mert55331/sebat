// Kur'an-ı Kerim dinle: 114 sure, sure baştan sona dinlenir, ayet metni ekranda okunur, okuyucu seçimi.
// Sure verisi AlQuran Cloud API'den gelir ve bir kez açılınca telefona kaydedilir; ulaşılamazsa Alafasy için
// adresler hesaplanır (metinsiz).
import {SURAH_NAMES,RECITERS} from "../content/surahs.js";
import {AYAH_COUNTS,surahApiUrl,parseSurah,fallbackSurah} from "../lib/quran.js";
import {S,save} from "../state/store.js";
import {esc,openOv,toast} from "../ui/dom.js";
import {ico} from "../ui/icons.js";
import {play,stopAudio,pauseAudio,resumeAudio,audioErrorText} from "../ui/sound.js";

const DATA_CACHE="sebat-kuran-veri-v1";
const q=()=>S.quran||(S.quran={reciter:RECITERS[0].id,last:null});
const reciterName=id=>(RECITERS.find(r=>r.id===id)||RECITERS[0]).n;

async function loadSurah(n,edition){
  const url=surahApiUrl(n,edition);let cache=null;
  try{cache=await caches.open(DATA_CACHE);const hit=await cache.match(url);if(hit)return parseSurah(await hit.json(),n)}catch(e){}
  try{
    const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
    const r=await fetch(url,{signal:ctl.signal});clearTimeout(t);if(!r.ok)throw new Error(r.status);
    const json=await r.clone().json(),out=parseSurah(json,n);cache?.put(url,r).catch(()=>{});return out;
  }catch(e){
    if(edition==="ar.alafasy")return fallbackSurah(n);
    throw e;
  }
}

/* ===== sure listesi ===== */
export function openQuran(){
  const last=q().last;
  const row=(i)=>`<button class="qi" data-s="${i+1}"><span class="qn">${i+1}</span><span class="qt"><b>${SURAH_NAMES[i]}</b><small>${AYAH_COUNTS[i]} ayet</small></span>${ico("oynat","qp")}</button>`;
  openOv("Kur’an-ı Kerim",`
${last?`<button class="step" id="qlast" style="margin-top:0"><span class="e">${ico("oynat")}</span><span><b>Son dinlediğin: ${SURAH_NAMES[last.s-1]}</b><span>${esc(reciterName(q().reciter))}</span></span></button>`:""}
<input class="inp" id="qs" type="search" placeholder="Sure ara: Yâsîn, Mülk, 36…" autocomplete="off" style="margin:14px 0 10px;font-size:17px">
<div class="card qlist" id="ql">${SURAH_NAMES.map((_,i)=>row(i)).join("")}</div>
<p class="small" style="margin:10px 4px">Sesler: AlQuran Cloud. Bir kez açılan sure telefona kaydedilir, sonra internetsiz de dinlenebilir.</p>`,"",o=>{
    const fold=t=>t.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ’'\-\s]/g,"");
    o.querySelector("#qs").addEventListener("input",e=>{const v=fold(e.target.value);
      o.querySelectorAll(".qi").forEach(b=>{const n=+b.dataset.s;b.hidden=!!v&&!(fold(SURAH_NAMES[n-1]).includes(v)||String(n)===e.target.value.trim())})});
    o.querySelectorAll(".qi").forEach(b=>b.addEventListener("click",()=>openSurah(+b.dataset.s)));
    o.querySelector("#qlast")?.addEventListener("click",()=>openSurah(last.s));
  });
}

/* ===== sure sayfası ===== */
// Sure baştan sona dinlenir; ayet metni okumak içindir (okunan ayet vurgulanmaz: ses ile vurgu her zaman uyuşmuyordu).
export function openSurah(n){
  let data=null,playing=false,paused=false;
  const ed=()=>q().reciter;
  openOv(`${n}. ${SURAH_NAMES[n-1]}`,`<div id="qb"><div class="loader" style="min-height:40vh"><div class="sp"></div><p class="small">Sure yükleniyor…</p></div></div>`,
`<div class="qbar"><p class="small" id="qst" style="text-align:center">${AYAH_COUNTS[n-1]} ayet · ${esc(reciterName(ed()))}</p>
<div class="pctl" style="margin:6px 0 0"><button class="pp" id="qpp">▶ Dinle</button><button class="vo" id="qrs" aria-label="Baştan başlat" title="Baştan başlat">↺</button></div></div>`,o=>{
    const body=o.querySelector("#qb"),st=o.querySelector("#qst"),pp=o.querySelector("#qpp");
    const list=()=>[...(data.besmele?[data.besmele]:[]),...data.ayahs.map(a=>a.audio)].filter(Boolean);
    const info=()=>`${data.ayahs.length} ayet · ${reciterName(ed())}`;
    const ui=()=>{pp.textContent=!playing?"▶ Dinle":paused?"▶ Devam et":"❚❚ Durdur";st.textContent=playing?(paused?"Duraklatıldı · ":"Dinleniyor · ")+info():info()};
    const done=ok=>{if(!o.isConnected)return;playing=false;paused=false;ui();
      if(!ok){toast(audioErrorText());return}st.textContent="Sure bitti. Allah kabul etsin."};
    const start=()=>{if(!data)return;playing=true;paused=false;q().last={s:n};save();play(list(),done);ui()};
    const render=()=>{body.innerHTML=`<div class="seg" role="group" aria-label="Okuyucu" style="overflow-x:auto;margin-bottom:12px">${RECITERS.map(r=>`<button data-r="${r.id}" aria-pressed="${r.id===ed()}" style="white-space:nowrap">${esc(r.n)}</button>`).join("")}</div>
${data.offline?`<p class="small" style="margin-bottom:10px">İnternet yok: ayet metinleri gösterilemiyor, ses bağlantı gelince çalar.</p>`:""}
${data.besmele&&!data.offline?`<p class="ayah besm ar">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>`:""}
<div class="ayahs">${data.ayahs.map(a=>`<div class="ayah"><span class="an">${a.n}</span><span class="ar">${esc(a.text)||"&nbsp;"}</span></div>`).join("")}</div>`;
      body.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.r===ed())return;q().reciter=b.dataset.r;save();stopAudio();playing=false;load()}));
      ui()};
    const load=async()=>{body.innerHTML=`<div class="loader" style="min-height:40vh"><div class="sp"></div><p class="small">Sure yükleniyor…</p></div>`;
      try{data=await loadSurah(n,ed())}catch(e){
        body.innerHTML=`<div class="card" style="text-align:center"><p style="font-weight:600">Sure yüklenemedi</p><p class="small" style="margin:6px 0 12px">İnternet bağlantını kontrol et ya da Mişari Raşid el-Afasi’yi seç (internetsiz yedeği var).</p><button class="btn ghost" id="qre">Tekrar dene</button></div>`;
        body.querySelector("#qre").addEventListener("click",load);return}
      if(!o.isConnected)return;render()};
    pp.addEventListener("click",()=>{if(!data)return;
      if(playing&&!paused){pauseAudio();paused=true;ui();return}
      if(playing&&paused){resumeAudio();paused=false;ui();return}
      start()});
    o.querySelector("#qrs").addEventListener("click",()=>{if(!data)return;stopAudio();start()});
    load();
  });
}
