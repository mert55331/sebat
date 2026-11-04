// Kur'an-ı Kerim dinle: 114 sure, ayet ayet okuma, okunan ayetin vurgulanması, okuyucu seçimi, ezber için tekrar.
// Sure verisi AlQuran Cloud API'den gelir ve bir kez açılınca telefona kaydedilir; ulaşılamazsa Alafasy için
// adresler hesaplanır (metinsiz).
import {SURAH_NAMES,RECITERS} from "../content/surahs.js";
import {AYAH_COUNTS,surahApiUrl,parseSurah,fallbackSurah} from "../lib/quran.js";
import {S,save} from "../state/store.js";
import {esc,openOv,toast} from "../ui/dom.js";
import {ico} from "../ui/icons.js";
import {play,stopAudio,pauseAudio,resumeAudio} from "../ui/sound.js";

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
${last?`<button class="step" id="qlast" style="margin-top:0"><span class="e">${ico("oynat")}</span><span><b>Kaldığın yer: ${SURAH_NAMES[last.s-1]}, ${last.a}. ayet</b><span>${esc(reciterName(q().reciter))}</span></span></button>`:""}
<input class="inp" id="qs" type="search" placeholder="Sure ara: Yâsîn, Mülk, 36…" autocomplete="off" style="margin:14px 0 10px;font-size:17px">
<div class="card qlist" id="ql">${SURAH_NAMES.map((_,i)=>row(i)).join("")}</div>
<p class="small" style="margin:10px 4px">Sesler: AlQuran Cloud. Bir kez açılan sure telefona kaydedilir, sonra internetsiz de dinlenebilir.</p>`,"",o=>{
    const fold=t=>t.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ’'\-\s]/g,"");
    o.querySelector("#qs").addEventListener("input",e=>{const v=fold(e.target.value);
      o.querySelectorAll(".qi").forEach(b=>{const n=+b.dataset.s;b.hidden=!!v&&!(fold(SURAH_NAMES[n-1]).includes(v)||String(n)===e.target.value.trim())})});
    o.querySelectorAll(".qi").forEach(b=>b.addEventListener("click",()=>openSurah(+b.dataset.s)));
    o.querySelector("#qlast")?.addEventListener("click",()=>openSurah(last.s,last.a));
  });
}

/* ===== sure sayfası ===== */
export function openSurah(n,startAyah=1){
  let data=null,cur=-1,playing=false,paused=false,repeat=false;
  const ed=()=>q().reciter;
  openOv(`${n}. ${SURAH_NAMES[n-1]}`,`<div id="qb"><div class="loader" style="min-height:40vh"><div class="sp"></div><p class="small">Sure yükleniyor…</p></div></div>`,
`<div class="qbar"><p class="small" id="qst" style="text-align:center">${AYAH_COUNTS[n-1]} ayet · ${esc(reciterName(ed()))}</p>
<div class="pctl" style="margin:6px 0 0"><button class="pv" id="qpv" aria-label="Önceki ayet">‹</button><button class="pp" id="qpp">▶ Dinle</button><button class="nx" id="qnx" aria-label="Sonraki ayet">›</button><button class="vo" id="qrp" aria-pressed="false" aria-label="Ayeti tekrarla" title="Ayeti tekrarla (ezber)">↻</button></div></div>`,o=>{
    const body=o.querySelector("#qb"),st=o.querySelector("#qst"),pp=o.querySelector("#qpp"),rp=o.querySelector("#qrp");
    // çalma listesi: [Besmele?, 1. ayet, …]; liste sırası → ayet indeksi (Besmele = -1)
    const items=()=>[...(data.besmele?[{url:data.besmele,i:-1}]:[]),...data.ayahs.map((a,i)=>({url:a.audio,i}))].filter(x=>x.url);
    const mark=i=>{cur=i;o.querySelectorAll(".ayah.on").forEach(e=>e.classList.remove("on"));
      const el=o.querySelector(i<0?"#besm":`[data-a="${i}"]`);if(el){el.classList.add("on");el.scrollIntoView({block:"center",behavior:"smooth"})}
      if(i>=0){q().last={s:n,a:data.ayahs[i].n};save()}
      st.textContent=i<0?`Besmele · ${reciterName(ed())}`:`${data.ayahs[i].n}. ayet / ${data.ayahs.length} · ${reciterName(ed())}`};
    const ui=()=>{pp.textContent=!playing?"▶ Dinle":paused?"▶ Devam et":"❚❚ Durdur";rp.setAttribute("aria-pressed",repeat)};
    const done=ok=>{if(!o.isConnected)return;
      if(!ok){playing=false;ui();toast(navigator.onLine?"Ses çalınamadı, tekrar dene.":"Bu ses için internet gerekiyor.");return}
      if(repeat&&cur>=0){start(cur);return}   // ezber: aynı ayeti tekrar et
      playing=false;cur=-1;ui();st.textContent="Sure bitti. Allah kabul etsin."};
    function start(ayahIdx){if(!data)return;const list=items();let k=list.findIndex(x=>x.i===ayahIdx);if(k<0)k=0;
      if(repeat&&ayahIdx>=0)list.splice(k+1);   // tekrar modunda yalnız bu ayet
      playing=true;paused=false;play(list.map(x=>x.url),done,{start:k,onItem:j=>mark(list[j].i)});ui()}
    const render=()=>{body.innerHTML=`<div class="seg" role="group" aria-label="Okuyucu" style="overflow-x:auto;margin-bottom:12px">${RECITERS.map(r=>`<button data-r="${r.id}" aria-pressed="${r.id===ed()}" style="white-space:nowrap">${esc(r.n)}</button>`).join("")}</div>
${data.offline?`<p class="small" style="margin-bottom:10px">İnternet yok: ayet metinleri gösterilemiyor, sesler bağlantı gelince çalar.</p>`:""}
${data.besmele&&!data.offline?`<p class="ayah besm ar" id="besm">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>`:""}
<div class="ayahs">${data.ayahs.map((a,i)=>`<button class="ayah" data-a="${i}"><span class="an">${a.n}</span><span class="ar">${esc(a.text)||"&nbsp;"}</span></button>`).join("")}</div>`;
      body.querySelectorAll("[data-a]").forEach(b=>b.addEventListener("click",()=>start(+b.dataset.a)));
      body.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{if(b.dataset.r===ed())return;q().reciter=b.dataset.r;save();stopAudio();playing=false;load(cur)}));
      ui()};
    const load=async(resumeAt=-1)=>{body.innerHTML=`<div class="loader" style="min-height:40vh"><div class="sp"></div><p class="small">Sure yükleniyor…</p></div>`;
      try{data=await loadSurah(n,ed())}catch(e){
        body.innerHTML=`<div class="card" style="text-align:center"><p style="font-weight:800">Sure yüklenemedi</p><p class="small" style="margin:6px 0 12px">İnternet bağlantını kontrol et ya da Mişari Raşid el-Afasi’yi seç (internetsiz yedeği var).</p><button class="btn ghost" id="qre">Tekrar dene</button></div>`;
        body.querySelector("#qre").addEventListener("click",()=>load(resumeAt));return}
      if(!o.isConnected)return;render();st.textContent=`${data.ayahs.length} ayet · ${reciterName(ed())}`;
      const s=resumeAt>=0?resumeAt:startAyah>1?startAyah-1:-2;
      if(s>=0){const el=body.querySelector(`[data-a="${s}"]`);el?.scrollIntoView({block:"center"});if(resumeAt>=0||startAyah>1)el?.classList.add("on")}};
    pp.addEventListener("click",()=>{if(!data)return;
      if(playing&&!paused){pauseAudio();paused=true;ui();return}
      if(playing&&paused){resumeAudio();paused=false;ui();return}
      const first=o.querySelector(".ayah.on");start(first?(first.id==="besm"?-1:+first.dataset.a):(data.besmele?-1:0))});
    o.querySelector("#qpv").addEventListener("click",()=>data&&start(Math.max(0,cur-1)));
    o.querySelector("#qnx").addEventListener("click",()=>data&&start(Math.min(data.ayahs.length-1,cur+1)));
    rp.addEventListener("click",()=>{repeat=!repeat;ui();if(repeat)toast("Ezber modu: seçtiğin ayet tekrar tekrar okunur.")});
    load();
  });
}
