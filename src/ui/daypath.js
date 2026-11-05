// "Gün yolu": güneşin gün boyu izlediği yay üzerinde beş vakit ve şu anki an.
// Vakitler saatlerine göre yaya yerleşir; kılınanlar dolu ve işaretli, kişinin takip ettiği vakitler halkalı,
// şu an gündüzse güneş, geceyse ay. Renkler currentColor'dan gelir (vakit kartının yazı rengi).
import {PRAY} from "../content/vakit.js";

const W=300,X0=14,X1=286,BASE=70,H=54;
/** T: günün vakit dakikaları (imsak, gunes, ogle, ikindi, aksam, yatsi), m: şu anki dakika. */
export function dayPath(T,m,{done={},mine=[]}={}){
  const a=T.imsak-40,b=T.yatsi+40,pos=min=>{const t=Math.max(0,Math.min(1,(min-a)/(b-a)));return[X0+t*(X1-X0),BASE-Math.sin(Math.PI*t)*H,t]};
  let d="";for(let i=0;i<=48;i++){const t=i/48,x=X0+t*(X1-X0),y=BASE-Math.sin(Math.PI*t)*H;d+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)}
  // geçen kısım: yayın başından şu ana kadar
  const [cx,cy,ct]=pos(m);let past="";for(let i=0;i<=48;i++){const t=i/48*ct,x=X0+t*(X1-X0),y=BASE-Math.sin(Math.PI*t)*H;past+=(i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1)}
  const key={sabah:"imsak",ogle:"ogle",ikindi:"ikindi",aksam:"aksam",yatsi:"yatsi"};
  const day=m>=T.gunes&&m<T.aksam;
  // etiketler: üst üste binmesin diye aralarında en az 46 birim bırak, kenarlara taşırma
  const P=PRAY.map(v=>pos(T[key[v.k]])),lx=P.map(p=>p[0]),GAP=46;
  for(let i=1;i<lx.length;i++)lx[i]=Math.max(lx[i],lx[i-1]+GAP);
  lx[lx.length-1]=Math.min(lx[lx.length-1],W-18);for(let i=lx.length-2;i>=0;i--)lx[i]=Math.min(lx[i],lx[i+1]-GAP);
  lx[0]=Math.max(lx[0],18);
  const dots=PRAY.map((v,i)=>{const [x,y]=P[i],ok=!!done[v.k],my=mine.includes(v.k);
    return`<g class="dp-v${ok?" ok":""}${my?" my":""}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${ok?6.5:my?5.5:4}"/>${ok?`<path d="M${(x-2.6).toFixed(1)} ${y.toFixed(1)}l1.8 1.9 3.4-3.6" class="dp-ck"/>`:""}<text x="${lx[i].toFixed(1)}" y="86" text-anchor="middle">${v.n}</text></g>`}).join("");
  const now=day?`<g class="dp-sun"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11" class="dp-glow"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.5"/></g>`
    :`<g class="dp-moon"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.5"/><circle cx="${(cx+3).toFixed(1)}" cy="${(cy-2.5).toFixed(1)}" r="5.5" class="dp-cut"/></g>`;
  return`<svg class="daypath" viewBox="0 0 ${W} 90" role="img" aria-label="Gün yolu: vakitler ve şu anki an">
<line x1="${X0}" y1="${BASE}" x2="${X1}" y2="${BASE}" class="dp-hz"/><path d="${d}" class="dp-arc"/><path d="${past}" class="dp-past"/>${dots}${now}</svg>`;
}
