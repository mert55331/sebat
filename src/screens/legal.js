// Yasal sayfalar: /yasal/<slug>. Uygulama içinden açılınca "Geri" önceki ekrana döner; dışarıdan linkle gelinirse ana sayfaya.
import {LEGAL,LEGAL_LIST,LEGAL_UPDATED} from "../content/legal.js";
import {app,tabs,render} from "../ui/dom.js";

export const legalSlug=()=>{const m=location.pathname.match(/^\/yasal\/([a-z-]+)\/?$/);return m&&LEGAL[m[1]]?m[1]:null};
export function openLegal(slug){history.pushState({legal:1},"","/yasal/"+slug);render();scrollTo(0,0)}
export function closeLegal(){if(history.state?.legal)history.back();else{history.replaceState(null,"","/");render()}}
addEventListener("popstate",()=>{render();scrollTo(0,0)});
/* [data-legal] bağlantıları sayfa yenilemeden açılır. */
document.addEventListener("click",e=>{const a=e.target.closest?.("[data-legal]");if(!a)return;e.preventDefault();openLegal(a.dataset.legal)});

export const legalLinks=(list=LEGAL_LIST)=>list.map(([k,t])=>`<a href="/yasal/${k}" data-legal="${k}">${t}</a>`).join("");

export function renderLegal(slug){
  tabs.hidden=true;const [t,body]=LEGAL[slug];document.title=`${t} · Sebat`;
  app.innerHTML=`<article class="legal"><button class="link" id="lb">‹ Geri</button><h1>${t}</h1><p class="small">Son güncelleme: ${LEGAL_UPDATED}</p>${body()}
<nav class="legal-nav"><p class="sec">Diğer metinler</p>${legalLinks(LEGAL_LIST.filter(x=>x[0]!==slug))}</nav></article>`;
  document.getElementById("lb").addEventListener("click",closeLegal);
}
