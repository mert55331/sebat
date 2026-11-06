import {EZBER} from "../content/texts.js";
import {VN} from "../content/vakit.js";
import {dirName} from "../lib/qibla.js";
import {kazaList,lg,qibla} from "../state/logic.js";
import {S,save} from "../state/store.js";
import {closeOv,esc,openOv,toast} from "../ui/dom.js";
import {vIcon,ico} from "../ui/icons.js";
import {sfx,buzz,recite,stopAudio,canRecite} from "../ui/sound.js";
import {ARABIC} from "../content/arabic.js";
import {readsHTML} from "../ui/player.js";

/* ===== kıble pusulası ===== */
/** Pusula açısı farkı (-180..180) */
const angDiff=(a,b)=>((a-b+540)%360)-180;
export function openQibla(){const q=qibla();
  const ticks=Array.from({length:72},(_,i)=>`<line x1="0" y1="-100" x2="0" y2="${i%18===0?-86:i%2?-95:-91}" style="stroke:var(--muted)" stroke-width="${i%18===0?2.4:1}" opacity="${i%2?.5:.9}" transform="rotate(${i*5})"/>`).join("");
  const label=(t,deg,cls)=>`<text transform="rotate(${deg}) translate(0 -70) rotate(${-deg})" text-anchor="middle" dominant-baseline="middle" font-weight="900" font-size="${cls?15:12}" style="fill:var(${cls||"--muted"})">${t}</text>`;
  openOv("Kıble",`<div class="qb">
<p class="small" style="text-align:center">${esc(S.city.name)}${S.city.precise?" (tam konum)":""} · Kâbe yönü <b style="color:var(--ink)">${Math.round(q)}°</b> (${dirName(q)})</p>
<div class="qwrap" id="qw"><svg class="compass" viewBox="-115 -115 230 230" aria-label="Kıble pusulası">
<path d="M0 -112 L7 -100 L-7 -100Z" style="fill:var(--ink)"/>
<g id="rose" style="transition:transform .25s linear"><circle r="104" style="fill:var(--surface);stroke:var(--line)" stroke-width="2"/>${ticks}${label("K",0,"--warn")}${label("D",90)}${label("G",180)}${label("B",270)}
<g transform="rotate(${q.toFixed(1)})"><path d="M0 -40 L0 -78" style="stroke:var(--gold)" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 7"/>
<g transform="translate(0 -92)"><rect x="-10" y="-10" width="20" height="20" rx="2.5" style="fill:var(--ink)"/><rect x="-10" y="-5" width="20" height="3.5" style="fill:var(--gold)"/></g></g></g>
<circle r="34" style="fill:var(--surface2);stroke:var(--line)"/><path d="M0 -26 L9 6 L0 0 L-9 6Z" style="fill:var(--pri)"/></svg></div>
<h2 class="qstat" id="qh" style="text-align:center">Pusulayı başlat</h2>
<p class="small" style="text-align:center;margin-top:6px" id="qs2">Telefonu yere paralel, düz tut. Üstteki işaret telefonun baktığı yön; Kâbe simgesi işaretin altına gelince kıbleye dönmüş olursun.</p></div>`,
  `<button class="btn" id="qs">${ico("kible")}Pusulayı başlat</button>${S.city.precise||!navigator.geolocation?"":`<button class="btn ghost" id="qg">📍 Tam konumumu kullan</button>`}<button class="link" id="qc">Kapat</button>`,o=>{
    const rose=o.querySelector("#rose"),hd=o.querySelector("#qh"),sub=o.querySelector("#qs2"),wrap=o.querySelector("#qw"),btn=o.querySelector("#qs");
    let shown=null,aligned=false,got=false;
    let on=e=>{
      if(!o.isConnected){removeEventListener("deviceorientationabsolute",on,true);removeEventListener("deviceorientation",on,true);return}
      let h=e.webkitCompassHeading!=null?e.webkitCompassHeading:(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h==null)return;
      h=(h+(screen.orientation?.angle||0)+360)%360;   // telefon yan çevrilince
      // Yumuşatma: titremeyi azalt, 359°→0° geçişinde en kısa yoldan dön
      shown=shown==null?h:shown+angDiff(h,shown)*.25;got=true;
      rose.style.transform=`rotate(${(-shown).toFixed(1)}deg)`;
      const d=angDiff(q,shown),ok=Math.abs(d)<6;
      if(ok!==aligned){aligned=ok;wrap.classList.toggle("ok",ok);if(ok){sfx.aligned();buzz([30,40,30])}}
      hd.textContent=ok?"Kıbleye dönüksün ✓":`${Math.abs(Math.round(d))}° ${d>0?"sağa":"sola"} dön`;
      sub.textContent=e.webkitCompassAccuracy>25?"Pusula hassasiyeti düşük: telefonu havada 8 çizerek birkaç kez çevir.":"Telefonu yere paralel tut.";
    };
    // Pusulayı hemen dinle (Android'de izin gerekmez, veri gelir gelmez düğme kaybolur).
    // iPhone'da veri ancak izin verilince gelir: düğme izni ister.
    const listen=()=>{if(listen.on)return;listen.on=true;addEventListener("deviceorientationabsolute",on,true);addEventListener("deviceorientation",on,true)};
    const ask=async()=>{try{
      if(!window.DeviceOrientationEvent)throw 0;
      if(typeof DeviceOrientationEvent.requestPermission==="function"){const r=await DeviceOrientationEvent.requestPermission();if(r!=="granted")throw 0}
      listen();hd.textContent="Pusula açılıyor…";
      setTimeout(()=>{if(!got&&o.isConnected){hd.textContent="Pusula verisi gelmiyor";sub.textContent=`Bu cihazda pusula yok ya da kapalı. Kuzeyi bulup ${Math.round(q)}° (${dirName(q)}) yönüne dön.`}},2500);
    }catch(e){hd.textContent="Pusula kullanılamıyor";sub.textContent=`Pusula izni verilmedi ya da bu cihazda pusula yok. Kuzeyi bulup ${Math.round(q)}° (${dirName(q)}) yönüne dön.`}};
    const onFirst=on;on=e=>{if(!got)btn.hidden=true;onFirst(e)};
    btn.addEventListener("click",ask);o.querySelector("#qc").addEventListener("click",closeOv);
    // Şehir merkezi yerine telefonun konumu: kıble açısı ve namaz vakitleri birkaç derece/dakika daha doğru olur.
    o.querySelector("#qg")?.addEventListener("click",e=>{const b=e.currentTarget;b.disabled=true;b.textContent="Konum alınıyor…";
      navigator.geolocation.getCurrentPosition(p=>{S.city={...S.city,lat:+p.coords.latitude.toFixed(4),lng:+p.coords.longitude.toFixed(4),precise:true};save();toast("Kıble tam konumuna göre hesaplandı.");closeOv();openQibla()},
        ()=>{b.disabled=false;b.textContent="📍 Tam konumumu kullan";toast("Konum izni verilmedi. Kıble şehir merkezine göre gösteriliyor.")},{enableHighAccuracy:true,timeout:10000})});
    if(window.DeviceOrientationEvent)listen();
  });
}

/* ===== zikirmatik ===== */
// Sesli zikir: kaydı olan zikir her sayımda hafız sesiyle okunur; kaydı olmayanda tık sesi ve titreşim.
export function openZikr(){const seq=[["Sübhânallah","subhanallah",33,"Allah her türlü eksiklikten uzaktır"],["Elhamdülillâh","elhamdulillah",33,"Hamd Allah’adır"],["Allâhu ekber","allahuekber",33,"Allah en büyüktür"]];let i=0,n=0;
  const C=2*Math.PI*112,hasRec=seq.some(x=>canRecite(x[1])),voiceOn=()=>hasRec&&S.zikrVoice!==false;
  const draw=o=>{const [w,key,max,mean]=seq[i];o.querySelector(".ov-b").innerHTML=`<p class="small" style="text-align:center;margin-top:8px">Namazdan sonra tesbihat · ${i+1}/3</p><p class="ar" style="text-align:center;font-size:34px;line-height:1.6;margin-top:4px">${ARABIC[key]}</p><p class="zw">${w}</p><p class="small" style="text-align:center">${mean}</p>
<div class="zring"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="112" fill="none" style="stroke:var(--line)" stroke-width="7"/><circle id="zp" cx="120" cy="120" r="112" fill="none" style="stroke:var(--gold);transition:stroke-dashoffset .2s" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-n/max)}" transform="rotate(-90 120 120)"/></svg><button class="zk" id="tap" aria-label="Say">${n}</button></div>
<div class="pbar" style="max-width:240px;margin:12px auto">${seq.map((_,j)=>`<i class="${j<i?"d":j===i?"c":""}"></i>`).join("")}</div>
${hasRec&&canRecite(key)?`<div class="sw" style="max-width:320px;margin:0 auto"><span>Sesli zikir<small>Her sayımda hafız okur</small></span><button class="tog" id="zv" aria-pressed="${voiceOn()}"></button></div>`:`<p class="small" style="text-align:center;max-width:300px;margin:0 auto">Bu tesbihin hafız kaydı yakında; şimdilik her sayımda tık sesi çalar.</p>`}`;
    o.querySelector("#zv")?.addEventListener("click",()=>{S.zikrVoice=!voiceOn();save();if(!voiceOn())stopAudio();draw(o)});
    o.querySelector("#tap").addEventListener("click",()=>{n++;const rec=voiceOn()&&canRecite(key);
      if(rec)recite([key]);
      if(n>=max){if(!rec)sfx.done();buzz([40,40,40]);if(i<seq.length-1){i++;n=0}else{toast("Tesbihat tamam. Allah kabul etsin.");S.zikr++;save();setTimeout(closeOv,rec?1500:0);return}}else{if(!rec)sfx.tick();buzz(12)}
      draw(o)})};
  openOv("Zikirmatik","",`<button class="link" id="zr">Sıfırla</button>`,o=>{draw(o);o.querySelector("#zr").addEventListener("click",()=>{i=0;n=0;stopAudio();draw(o)})})}
export function kazaHTML(){const grp={};kazaList().forEach(([d,k])=>(grp[k]=grp[k]||[]).push(d));return Object.keys(grp).length?Object.entries(grp).map(([k,ds])=>`<div class="row2"><span style="display:flex;align-items:center;gap:10px"><span style="width:28px;height:28px">${vIcon(k)}</span><span><b>${VN[k].n}</b><br><span class="small">${ds.length} vakit</span></span></span><button class="pill" data-kz="${k}" data-d="${ds[0]}">1 kaza kıldım</button></div>`).join(""):`<p class="small">Kaçırılan vakit yok. 👏</p>`}
export function bindKaza(root,after){root.querySelectorAll("[data-kz]").forEach(b=>b.addEventListener("click",()=>{lg(b.dataset.d)[b.dataset.kz]="k";save();toast("Kaza kaydedildi.");after()}))}
export function openKaza(){openOv("Kaza takibi",`<p class="small" style="margin-bottom:10px">Senin vakitlerinden kaçırdıkların. Kıldıkça işaretle.</p><div class="card" id="kz">${kazaHTML()}</div>`,`<button class="btn ghost" id="kc">Kapat</button>`,o=>{const re=()=>{o.querySelector("#kz").innerHTML=kazaHTML();bindKaza(o,re)};bindKaza(o,re);o.querySelector("#kc").addEventListener("click",closeOv)})}
export function openDua(k){const e=EZBER[k];openOv(e.t,`${readsHTML([k])}<div class="card" style="margin-top:6px"><p class="small" style="font-weight:800;margin-bottom:4px">Anlamı</p><p>${e.a}</p></div>`,`<button class="btn ${S.memo[k]?"ghost":""}" id="mz">${S.memo[k]?"Ezberledim ✓ (geri al)":"Ezberledim"}</button>`,o=>o.querySelector("#mz").addEventListener("click",()=>{S.memo[k]=!S.memo[k];save();closeOv()}))}
