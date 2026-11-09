// Namaz hareketleri figürü: duruşlar, eklem çözümü, SVG şablonu ve adım dizileri.
// DOM'a dokunmaz; çizim ve oynatma ui/player.js içinde.
import {rad} from "./time.js";

export const POSES={
 tekbir:{t:0,a:25,f:172,th:0,sh:0,ft:90,hd:0,ey:.55},
 kiyam:{t:0,a:-15,f:78,th:0,sh:0,ft:90,hd:8,ey:.55},
 ruku:{t:88,a:-55,f:-55,th:0,sh:0,ft:90,hd:0,ey:.55},
 kavme:{t:0,a:4,f:2,th:0,sh:0,ft:90,hd:0,ey:.55},
 secde:{t:104,a:60,f:-80,th:5,sh:-90,ft:-100,hd:10,ey:.55},
 celse:{t:2,a:12,f:85,th:72,sh:-90,ft:-90,hd:4,ey:.55},
 oturus:{t:2,a:12,f:85,th:72,sh:-90,ft:-90,hd:4,ey:.55},
 selam:{t:2,a:12,f:85,th:72,sh:-90,ft:-90,hd:4,ey:.05}
};
export const POSES_F=Object.assign({},POSES,{
 tekbir:{t:0,a:35,f:150,th:0,sh:0,ft:90,hd:0,ey:.55},
 kiyam:{t:0,a:-15,f:128,th:0,sh:0,ft:90,hd:8,ey:.55},
 ruku:{t:68,a:-30,f:-30,th:0,sh:0,ft:90,hd:0,ey:.55},
 secde:{t:110,a:40,f:-70,th:12,sh:-90,ft:-100,hd:10,ey:.55}});
POSES.diz={t:0,a:2,f:2,th:0,sh:-90,ft:-90,hd:4,ey:.55};
POSES.selamR={...POSES.oturus,ey:.05,hd:4};POSES.selamL={...POSES.oturus,ey:-1,hd:4};
POSES_F.diz={...POSES.diz};POSES_F.selamR={...POSES.selamR};POSES_F.selamL={...POSES.selamL};

export function solve(p){
  const up=a=>[Math.sin(rad(a)),-Math.cos(rad(a))],dn=a=>[Math.sin(rad(a)),Math.cos(rad(a))],add=(P,v,l)=>[P[0]+v[0]*l,P[1]+v[1]*l];
  const H=[0,0],S=add(H,up(p.t),34),hu=up(p.t+p.hd),N=add(S,hu,4),HC=add(S,hu,12),E=add(S,dn(p.a),17),W=add(E,dn(p.f),16),K=add(H,dn(p.th),22),A=add(K,dn(p.sh),21),T=add(A,dn(p.ft),7);
  const front=[-hu[1],hu[0]],EY=[HC[0]+front[0]*p.ey*4.6,HC[1]+front[1]*p.ey*4.6-1];
  const maxY=Math.max(HC[1]+8,W[1]+2.5,K[1]+2.5,A[1]+2.5,T[1]+2.5,H[1]+2.5),dy=39-maxY,sh=P=>[P[0],P[1]+dy];
  return{H:sh(H),S:sh(S),N:sh(N),HC:sh(HC),E:sh(E),W:sh(W),K:sh(K),A:sh(A),T:sh(T),EY:sh(EY)};
}
export const pts=a=>a.map(P=>P[0].toFixed(1)+" "+P[1].toFixed(1)).join(" L ");
let FIGN=0;
export function figSVG(f){const id="hc"+(++FIGN),C=f?{top:"var(--fig-f)",low:"var(--fig-f)",scarf:"var(--fig-scarf)"}:{top:"var(--fig-top)",low:"var(--fig-low)"};
const st=(k,c)=>`style="${k}:${c}"`;
return `<svg class="stage" viewBox="-52 -68 132 116" aria-hidden="true" data-f="${f?1:0}">
<defs><clipPath id="${id}"><circle class="hcc" r="8"/></clipPath></defs>
<rect x="-38" y="38.5" width="108" height="5" rx="2.5" ${st("fill","var(--fig-mat)")} opacity=".3"/><rect x="-34" y="39.5" width="100" height="3" rx="1.5" ${st("fill","var(--fig-mat)")} opacity=".5"/>
<text x="78" y="-58" text-anchor="end" font-size="7" ${st("fill","var(--muted)")} font-family="-apple-system,system-ui,sans-serif" font-weight="600">kıble →</text>
<g stroke-linecap="round" stroke-linejoin="round" fill="none">
<path class="ft" ${st("stroke","var(--fig-dark)")} stroke-width="6"/>
<path class="sh" ${st("stroke",C.low)} stroke-width="${f?12:10}"/>
<path class="th" ${st("stroke",C.low)} stroke-width="${f?14:12}"/>
<path class="bd" ${st("stroke",C.top)} stroke-width="18"/>
<path class="nk" ${st("stroke",f?C.scarf:"var(--fig-skin)")} stroke-width="${f?13:6}"/>
<path class="ua" ${st("stroke",C.top)} stroke-width="8"/>
<path class="fa" ${st("stroke",C.top)} stroke-width="7"/>
</g>
<circle class="hn" r="3.4" ${st("fill","var(--fig-skin)")}/>
${f?`<circle class="sc" r="10.2" ${st("fill",C.scarf)}/><circle class="fc" r="6.3" ${st("fill","var(--fig-skin)")}/>`:`<circle class="hd" r="8" ${st("fill","var(--fig-skin)")}/><circle class="cap" r="5.6" ${st("fill","var(--fig-cap)")} clip-path="url(#${id})"/>`}
<circle class="ey" r="1.1" ${st("fill","var(--fig-dark)")}/></svg>`}
export const lerp=(a,b,k)=>{const o={};for(const x in a)o[x]=a[x]+(b[x]-a[x])*k;return o};
export const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

/* ---------- bir namaz bölümünün adımları (her adımda okunacaklar: rd) ---------- */
export function stepsFor(p){const q=[],n=p.r,sure=r=>r%2?"ihlas":"kevser";
 for(let r=1;r<=n;r++){
  const fOnly=p.t==="farz"&&r>=3;
  if(r===1){q.push({r,p:"tekbir",n:"Tekbir",s:"Ellerini kaldır ve “Allahu ekber” diyerek namaza başla.",rd:["tekbir"]});
    q.push({r,p:"kiyam",n:"Kıyam",s:"Ellerini bağla. Sırayla Sübhaneke, Eûzü-Besmele, Fatiha ve kısa bir sure oku.",rd:["subhaneke","fatiha",sure(r)]})}
  else if(r===3&&p.t==="sunnetG")q.push({r,p:"kiyam",n:"Kıyam",s:"Kalkınca Sübhaneke ile başla; sonra Eûzü-Besmele, Fatiha ve kısa bir sure oku.",rd:["subhaneke","fatiha",sure(r)]});
  else q.push({r,p:"kiyam",n:"Kıyam",s:fOnly?"Besmele çek ve yalnız Fatiha oku.":"Besmele çek, Fatiha ve kısa bir sure oku.",rd:fOnly?["fatiha"]:["fatiha",sure(r)]});
  if(p.t==="vitir"&&r===3)q.push({r,p:"tekbir",n:"Kunut tekbiri",s:"Sureden sonra ellerini kulak hizasına kaldırıp “Allahu ekber” de, tekrar bağla ve Kunut dualarını oku.",rd:["kunut1","kunut2"]});
  q.push({r,p:"ruku",n:"Rükû",s:"“Allahu ekber” diyerek eğil, ellerini dizlerine koy, sırtın düz olsun.",rd:["@ruku"]});
  q.push({r,p:"kavme",n:"Doğrulma",s:"Doğrulup bir an dik dur.",rd:["@kavme"]});
  q.push({r,p:"secde",n:"Secde",s:"“Allahu ekber” diyerek secdeye var: alın, burun, eller, dizler ve ayak parmakları yerde.",rd:["@secde"]});
  q.push({r,p:"celse",n:"Oturma",s:"“Allahu ekber” diyerek doğrulup kısa bir an otur.",rd:[]});
  q.push({r,p:"secde",n:"İkinci secde",s:"Tekrar secdeye var, aynı tesbihi oku.",rd:["@secde"]});
  if(r===2&&n>2)q.push({r,p:"oturus",n:"İlk oturuş",s:p.t==="sunnetG"?"Otur; Ettehiyyâtü, Salli ve Bârik’i oku, sonra kalk.":"Otur, yalnız Ettehiyyâtü’yü oku, sonra “Allahu ekber” diyerek kalk.",rd:p.t==="sunnetG"?["ettehiyyatu","salli"]:["ettehiyyatu"]});
  if(r===n){q.push({r,p:"oturus",n:"Son oturuş",s:"Otur; Ettehiyyâtü, Salli-Bârik ve Rabbenâ dualarını oku.",rd:["ettehiyyatu","salli","rabbena"]});
    q.push({r,p:"selam",n:"Selam",s:"Önce sağa, sonra sola başını çevirip “Esselâmü aleyküm ve rahmetullâh” de. Bu bölüm bitti.",rd:[]})}
 }return q}

/* ---------- adımlar arası geçiş anahtarları ---------- */
export const LOW=new Set(["secde","celse","oturus","selam","diz","selamR","selamL"]);
export const HOLD={tekbir:1800,kiyam:3800,ruku:2600,kavme:1600,secde:2600,celse:1300,oturus:3600,selam:1200,niyet:3000};
export function buildKeys(steps){const keys=[];let prev="kavme";
  steps.forEach((st,i)=>{const tgt=st.p==="selam"?"selamR":st.p,segs=[];
    if(!LOW.has(prev)&&LOW.has(tgt)&&tgt!=="diz")segs.push("diz");
    if(LOW.has(prev)&&!LOW.has(tgt))segs.push("diz");
    segs.push(tgt);if(st.p==="selam")segs.push("selamL");
    let hold=HOLD[st.n==="Niyet"?"niyet":st.p]||2000;if(st.p==="kiyam"&&st.rd&&st.rd.length>2)hold=5200;
    keys.push({i,segs,hold});prev=segs[segs.length-1]});return keys}

/**
 * Bir adımda okunanlar, sırasıyla (ses anahtarları: content/audio.js kaydı ya da content/arabic.js metni).
 * Rükû, secde ve oturmaya geçerken "Allâhu ekber" denir; tesbihler üçer kez okunur.
 */
export function reciteKeys(st){
  if(st.n==="Niyet")return[];
  if(st.n==="Kunut tekbiri")return["tekbir","kunut1","kunut2"];
  const rd=(st.rd||[]).filter(k=>k[0]!=="@");
  switch(st.p){
    case "tekbir":return["tekbir"];
    case "kiyam":return rd.flatMap(k=>k==="fatiha"&&rd.includes("subhaneke")?["euzu","fatiha"]:[k]);
    case "ruku":return["tekbir","ruku","ruku","ruku"];
    case "kavme":return["kavme"];
    case "secde":return["tekbir","secde","secde","secde"];
    case "celse":return["tekbir"];
    case "oturus":return["tekbir",...rd];
    case "selam":return["selam","selam"];
    default:return rd;
  }
}
