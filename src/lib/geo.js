// Konum hesapları (DOM'a dokunmaz): iki nokta arası mesafe, listedeki en yakın şehir.
import {CITIES} from "../content/vakit.js";

/** İki nokta arası km (büyük daire). */
export function km(a,b,c,d){const r=x=>x*Math.PI/180,R=6371;const h=Math.sin(r(c-a)/2)**2+Math.cos(r(a))*Math.cos(r(c))*Math.sin(r(d-b)/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
/** Listedeki en yakın şehir ve uzaklığı. */
export function nearestCity(lat,lng){let best=null;for(const c of CITIES){const d=km(lat,lng,c[1],c[2]);if(!best||d<best.d)best={name:c[0],d}}return best}
