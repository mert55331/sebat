// İkonlar (SVG). Renk currentColor'dan gelir; böylece açık ve koyu temada CSS değişkenleriyle boyanır.
import {VCOL} from "../content/vakit.js";

const wrap=(c,inner)=>`<svg viewBox="0 0 40 40" style="color:${c}" aria-hidden="true">${inner}</svg>`;
/** Vakit ikonu: güneşin gün içindeki konumu (sabah doğan güneş, öğle tepe, ikindi alçalan, akşam batan, yatsı hilal). */
export function vIcon(k,cc){const c=cc||(VCOL[k]||VCOL.bos).c,F='fill="currentColor"',L='stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"';
  if(k==="yatsi")return wrap(c,`<path d="M26 7a13 13 0 1 0 7 22A11 11 0 0 1 26 7z" ${F}/><circle cx="31" cy="11" r="2" ${F}/>`);
  if(k==="aksam")return wrap(c,`<path d="M8 27a12 12 0 0 1 24 0z" ${F}/><path d="M4 31h32" ${L}/>`);
  if(k==="sabah")return wrap(c,`<path d="M10 28a10 10 0 0 1 20 0z" ${F}/><path d="M20 8v5M8 16l3 3M32 16l-3 3M4 32h32" ${L}/>`);
  if(k==="ikindi")return wrap(c,`<circle cx="20" cy="22" r="9" ${F}/><path d="M20 6v4M6 22h4M30 22h4M10 12l3 3M30 12l-3 3" ${L}/>`);
  return wrap(c,`<circle cx="20" cy="20" r="9" ${F}/><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M32 8l-3.5 3.5M11.5 28.5L8 32" ${L}/>`)}

/* Arayüz ikonları: 24'lük ızgara, çizgi stili. */
const P={
  kible:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  tesbih:'<circle cx="12" cy="5" r="1.6"/><circle cx="17" cy="7.5" r="1.6"/><circle cx="19" cy="12.5" r="1.6"/><circle cx="16.5" cy="17" r="1.6"/><circle cx="7.5" cy="7.5" r="1.6"/><circle cx="5" cy="12.5" r="1.6"/><circle cx="7.5" cy="17" r="1.6"/><path d="M12 19v3M10.5 22h3"/>',
  takvim:'<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2"/>',
  kitap:'<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z"/><path d="M12 6v14"/>',
  ampul:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  filiz:'<path d="M12 21v-8"/><path d="M12 13c0-4-3-6-7-6 0 4 3 6 7 6zM12 11c0-3.5 2.5-6 7-6 0 3.5-2.5 6-7 6z"/>',
  telefon:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  kalp:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  ay:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  gunes:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  kilit:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  zil:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 21h4"/>',
  konum:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  yazi:'<path d="M4 18l5-12 5 12M5.8 14h6.4M15 18l2.5-6 2.5 6M15.8 16h3.4"/>',
  kisi:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  saat:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  kalkan:'<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
  oynat:'<path d="M8 5.5v13l10.5-6.5z"/>',
  ses:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  sessiz:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 10l4 4M20 10l-4 4"/>',
  tik:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  geri:'<path d="M15 5l-7 7 7 7"/>',
  yildiz:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/>'
};
export const ico=(n,cls="")=>`<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
