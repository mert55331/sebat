// Tema: "system" (cihaz ayarını izler), "light" ya da "dark". Seçim cihaza özeldir (hesaba yazılmaz).
import {S,save} from "../state/store.js";

const META={light:"#F3F5FC",dark:"#090D1A"};
const mq=typeof matchMedia==="function"?matchMedia("(prefers-color-scheme: dark)"):null;
export const effectiveTheme=()=>S.theme==="light"||S.theme==="dark"?S.theme:mq?.matches?"dark":"light";
export function applyTheme(){
  const root=document.documentElement;
  if(S.theme==="light"||S.theme==="dark")root.dataset.theme=S.theme;else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content",META[effectiveTheme()]);
}
mq?.addEventListener?.("change",applyTheme);
export function setTheme(t){S.theme=t;save();applyTheme()}
/** Üstteki hızlı düğme: şu an görünenin tersine geçer. */
export const toggleTheme=()=>setTheme(effectiveTheme()==="dark"?"light":"dark");
