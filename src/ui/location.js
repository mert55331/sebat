// Konum: telefon konumundan en yakın şehir, ve bir konumun doğru olup olmadığını sormak için özet (vakitler + kıble).
import {CITIES} from "../content/vakit.js";
import {nearestCity} from "../lib/geo.js";
import {prayerTimes,hm,tzNow} from "../lib/time.js";
import {qiblaBearing,dirName} from "../lib/qibla.js";
import {esc} from "./dom.js";

export const cityFromList=name=>{const c=CITIES.find(x=>x[0]===name);return c?{name:c[0],lat:c[1],lng:c[2],tz:3}:null};
/** Telefon konumunu şehir nesnesine çevirir: ad en yakın şehirden, koordinat telefonun kendisi. */
export function cityFromPosition(p){const lat=+p.coords.latitude.toFixed(4),lng=+p.coords.longitude.toFixed(4),n=nearestCity(lat,lng);
  // Türkiye'de saat yıl boyu UTC+3; konum Türkiye içindeyse (en yakın şehir 300 km'den yakın) cihazın saat dilimi ayarına bakılmaz.
  const tz=n&&n.d<300?3:-new Date().getTimezoneOffset()/60;
  return{name:n&&n.d<80?n.name:"Konumun",near:n?Math.round(n.d):null,lat,lng,tz,precise:true}}
/** Konumu onaylatmak için özet kartı: yer adı, bugünkü vakitler ve kıble yönü. */
export function cityCard(c){const n=tzNow(c.tz),T=prayerTimes(n.y,n.m,n.d,c.lat,c.lng,c.tz),q=qiblaBearing(c.lat,c.lng);
  const where=c.precise?(c.name==="Konumun"?"Bulunduğun yer":`${esc(c.name)} ${c.near>3?`çevresi · şehir merkezine ${c.near} km`:"(şehir merkezi)"}`):esc(c.name);
  return`<div class="loc"><p class="loc-h">📍 ${where}</p>
<div class="loc-t">${[["İmsak",T.imsak],["Öğle",T.ogle],["Akşam",T.aksam],["Yatsı",T.yatsi]].map(([l,v])=>`<span><small>${l}</small><b>${hm(v)}</b></span>`).join("")}</div>
<p class="small">Kıble ${Math.round(q)}° (${dirName(q)}) · ${c.precise?"telefonunun konumuna göre":"şehir merkezine göre"}</p></div>`}
