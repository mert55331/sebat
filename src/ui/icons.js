// Vakit ikonları (SVG).
import {VCOL} from "../content/vakit.js";

export function vIcon(k,cc){const c=cc||(VCOL[k]||VCOL.bos).c;
  if(k==="yatsi")return `<svg viewBox="0 0 40 40"><path d="M26 7a13 13 0 1 0 7 22A11 11 0 0 1 26 7z" fill="${c}"/><circle cx="31" cy="11" r="2" fill="${c}"/></svg>`;
  if(k==="aksam")return `<svg viewBox="0 0 40 40"><path d="M8 27a12 12 0 0 1 24 0z" fill="${c}"/><path d="M4 31h32" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
  if(k==="sabah")return `<svg viewBox="0 0 40 40"><path d="M10 28a10 10 0 0 1 20 0z" fill="${c}"/><path d="M20 8v5M8 16l3 3M32 16l-3 3M4 32h32" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
  if(k==="ikindi")return `<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="9" fill="${c}"/><path d="M20 6v4M6 22h4M30 22h4M10 12l3 3M30 12l-3 3" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9" fill="${c}"/><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M32 8l-3.5 3.5M11.5 28.5L8 32" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`}
