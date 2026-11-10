// Kodla üretilen 2D namaz figürü (vektör, yan görünüş, kıble sağda).
// Duruş verisi = eklem açıları; çizim = katmanlı SVG parçaları (ten, kıyafet, başörtüsü), yumuşak kontur ve ışık-gölge.
// DOM'a dokunmaz: render2d(duruş, kadın) bir SVG parçası (string) döndürür. Oynatma ui/fig2d.js içinde.
//
// Açı kuralı (derece):
//  - Uzuvlar (kol, bacak, el, ayak): 0 = aşağı, + = ileri (kıbleye, +x), 180 = yukarı.
//  - Gövde (t1 bel altı, t2 bel üstü), boyun (nk), baş (h): 0 = dik, + = öne eğilme.
//  - y: baş dönüşü; 0 = profil, +1 = sağ omza (izleyiciye), -1 = sol omza.
//  - Yakın taraf = sağ (izleyiciye bakan), uzak taraf = sol (koyu tonla arkada çizilir).
const R=Math.PI/180,deg=a=>a/R;
const dir=a=>[Math.sin(a*R),Math.cos(a*R)];
const upv=a=>[Math.sin(a*R),-Math.cos(a*R)];
const add=(P,v,l=1)=>[P[0]+v[0]*l,P[1]+v[1]*l];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return[v[0]/l,v[1]/l]};
const front=u=>[-u[1],u[0]];         // gövde ekseninin "ön"ü
const nf=d=>[d[1],-d[0]];            // aşağı bakan uzvun "ön"ü
const F=n=>(Math.round(n*10)/10).toString();
const pt=P=>F(P[0])+" "+F(P[1]);

/* ---------- vücut ölçüleri (birim ≈ 1 cm, boy ≈ 175 / 165) ---------- */
export const GEO={
  m:{sp1:22,sp2:30,nk:8,hr:10.6,ua:31,fa:27,hd:17,th:45,sh:44,ank:6.5,
     torso:[[-.2,8,8],[0,12.5,13.5],[.25,12.5,11.5],[.45,12.5,10.5],[.7,13.5,11],[.9,11.5,11],[1.05,6.5,8.5]],
     rTh:[10,7.2],rSh:[7.2,5.6],rUa:[5.6,4.7],rFa:[4.6,3.6]},
  f:{sp1:21,sp2:28,nk:7,hr:10.1,ua:29,fa:25,hd:15.5,th:43,sh:42,ank:6,
     torso:[[-.18,8,8],[0,12.5,14],[.3,11,10.5],[.5,11,9.5],[.72,12.5,10],[.9,10,10],[1.05,6.5,8]],
     rTh:[10.5,8],rSh:[8,6.4],rUa:[5.4,4.6],rFa:[4.5,3.5]}};

/* ---------- iskelet çözümü (kalça başlangıç noktası) ---------- */
export function skel(p,G){
  const H=[0,0],u1=upv(p.t1),W=add(H,u1,G.sp1),u2=upv(p.t2),C=add(W,u2,G.sp2),f2=front(u2);
  const SH=add(add(C,u2,-4.5),f2,-1);
  const NK=add(C,upv(p.nk),G.nk),uh=upv(p.h),HC=add(NK,uh,G.hr*.92);
  const arm=a=>{const E=add(SH,dir(a[0]),G.ua*(a[3]??1)),Wr=add(E,dir(a[1]),G.fa*(a[4]??1)),T=add(Wr,dir(a[2]),G.hd*(a[5]??1));return{E,W:Wr,T}};
  const leg=l=>{const K=add(H,dir(l[0]),G.th*(l[4]??1)),A=add(K,dir(l[1]),G.sh*(l[5]??1));return{K,A}};
  return{H,W,C,u1,u2,SH,NK,HC,uh,aN:arm(p.aN),aF:arm(p.aF),lN:leg(p.lN),lF:leg(p.lF)};
}
/** İki kemikli ters kinematik: omuz/kalça S'den hedef T'ye; bend = dirseğin dönüş yönü (+1 / -1). Mutlak açılar döner. */
export function ik(S,T,L1,L2,bend){
  const dx=T[0]-S[0],dy=T[1]-S[1],d=Math.min(Math.hypot(dx,dy),L1+L2-.01);
  const c=Math.max(-1,Math.min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))),a=Math.acos(c),b=Math.atan2(dx,dy),a1=b+bend*a;
  const E=[S[0]+Math.sin(a1)*L1,S[1]+Math.cos(a1)*L1];return[deg(a1),deg(Math.atan2(T[0]-E[0],T[1]-E[1]))]}

/* ---------- şekil yardımcıları ---------- */
function smooth(P,closed=true,k=.18){const n=P.length;let d="M"+pt(P[0]);const g=i=>P[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))];
  for(let i=0;i<(closed?n:n-1);i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2);
    d+="C"+pt([p1[0]+(p2[0]-p0[0])*k,p1[1]+(p2[1]-p0[1])*k])+" "+pt([p2[0]-(p3[0]-p1[0])*k,p2[1]-(p3[1]-p1[1])*k])+" "+pt(p2)}
  return d+(closed?"Z":"")}
/** Uçları yuvarlatılmış konik uzuv. */
function limb(A,B,ra,rb){const d=nrm(sub(B,A)),n=[-d[1],d[0]];
  return `M${pt(add(A,n,ra))}L${pt(add(B,n,rb))}A${F(rb)} ${F(rb)} 0 0 0 ${pt(add(B,n,-rb))}L${pt(add(A,n,-ra))}A${F(ra)} ${F(ra)} 0 0 0 ${pt(add(A,n,ra))}Z`}
function ell(C,rx,ry,ang){const c=Math.cos(ang),s=Math.sin(ang),P=[];for(let i=0;i<16;i++){const t=i/16*2*Math.PI,x=Math.cos(t)*rx,y=Math.sin(t)*ry;P.push([C[0]+x*c-y*s,C[1]+x*s+y*c])}return P}
/** Yerel çerçevedeki noktalar (x: d yönü, y: n yönü) → dünya. */
const local=(O,d,n,pts)=>pts.map(([x,y])=>[O[0]+d[0]*x+n[0]*y,O[1]+d[1]*x+n[1]*y]);

/* ---------- parçalar ---------- */
function torsoPts(s,G,ext=0){const q=G.sp1/(G.sp1+G.sp2),f1=front(s.u1),f2=front(s.u2);
  const at=t=>{const P=t<=q?add(s.H,s.u1,t/q*G.sp1):add(s.W,s.u2,(t-q)/(1-q)*G.sp2),k=Math.max(0,Math.min(1,(t-q+.12)/.24)),n=nrm([f1[0]*(1-k)+f2[0]*k,f1[1]*(1-k)+f2[1]*k]);return{P,n}};
  const fr=[],bk=[];for(const[t,a,b]of G.torso){const{P,n}=at(t);fr.push(add(P,n,a+ext));bk.unshift(add(P,n,-(b+ext)))}
  return{pts:[...fr,...bk],at}}
function hand(Wr,T,w,thumbUp){const d=nrm(sub(T,Wr)),L=Math.hypot(T[0]-Wr[0],T[1]-Wr[1]),n=[-d[1],d[0]],s=thumbUp?1:-1;
  const body=smooth(local(Wr,d,n,[[-1,w*.9],[L*.45,w*1.05],[L*.85,w*.85],[L,w*.2],[L,-w*.3],[L*.8,-w*.85],[L*.4,-w*1.05],[-1,-w*.9]]));
  const th=smooth(local(Wr,d,n,[[L*.15,s*w*.7],[L*.42,s*w*1.6],[L*.62,s*w*1.55],[L*.5,s*w*.7]]));return[th,body]}
function foot(A,ang,toe,G,sock){const d=dir(ang),n=dir(ang-90),L=G.ank;   // n: taban yönü
  const ball=local(A,d,n,[[L*2.55,L*.75]])[0],tipD=dir(toe),tip=add(ball,tipD,L*1.05),tn=dir(toe-90);
  const P=[...local(A,d,n,[[-L*.85,L*.95],[-L*.95,-L*.1],[-L*.3,-L*.75],[L*.9,-L*.55],[L*2.0,-L*.15]]),add(ball,tn,-L*.5),add(tip,tn,-L*.25),add(tip,tipD,L*.15),add(tip,tn,L*.3),add(ball,tn,L*.3),...local(A,d,n,[[L*1.2,L*1.05],[0,L*1.1]])];
  return{d:smooth(P),pts:P,sock}}

/* ---------- baş ---------- */
function head(s,G,p,fem,id){
  const r=G.hr,C=s.HC,u=s.uh,fw=[-u[1],u[0]],phi=(p.y||0)*80*R,co=Math.cos(phi),si=Math.sin(phi);
  const S3=(a,b,c=0)=>{const fx=(a*co-c*si)*r,dz=a*si+c*co;return{P:[C[0]+fw[0]*fx+u[0]*b*r,C[1]+fw[1]*fx+u[1]*b*r],z:dz}};
  const ang=Math.atan2(fw[1],fw[0]),out={back:[],skin:[],hair:[],cloth:[],line:[],feat:[]};
  const headE=ell(C,r*.93,r*1.1,ang);
  // yüz hatları (3B noktaların izdüşümü; görünmeyen yüzdekiler çizilmez)
  const nose=[S3(.9,.16),S3(1.13,-.12),S3(1.02,-.24),S3(.9,-.26)];
  const nosePath=nose[0].z>-.6?smooth(nose.map(o=>o.P),true,.12):"";
  const eyes=[[.38],[-.38]].map(([c])=>S3(.74,.12,c)).filter(o=>o.z>.05);
  const brow=[[.38],[-.38]].map(([c])=>[S3(.82,.3,c-.12),S3(.86,.32,c),S3(.82,.29,c+.14)]).filter(a=>a[1].z>.05);
  const mouthZ=S3(.92,-.5).z;
  const feat=[];
  eyes.forEach(o=>{const e=ell(o.P,r*.075*Math.max(.35,Math.min(1,o.z*1.6)),r*.06,ang);feat.push(`<path d="${smooth(e)}" stroke="none"/>`)});
  brow.forEach(a=>feat.push(`<path fill="none" d="M${pt(a[0].P)}Q${pt(a[1].P)} ${pt(a[2].P)}"/>`));
  if(mouthZ>-.2){const m=[S3(.93,-.5,.17),S3(.97,-.52,0),S3(.93,-.5,-.17)].filter(o=>o.z>-.3);if(m.length>1)feat.push(`<path fill="none" opacity=".6" d="M${m.map(o=>pt(o.P)).join("L")}"/>`)}
  if(!fem){
    const ear=S3(-.04,.02,.98);
    out.skin.push(smooth(headE));if(nosePath)out.skin.push(nosePath);
    if(ear.z>0){const e=ell(ear.P,r*.17*Math.min(1,ear.z*1.4+.2),r*.27,ang);out.ear=smooth(e)}
    // saç: başın arka kısmı (takke altında)
    const hx=phi<0?.1+.45*(-si):.1-.95*si;
    out.hairClip=`<clipPath id="${id}h"><path d="${smooth(headE)}"/></clipPath>`;
    out.hair.push(smooth(local(C,fw,u,[[-r*1.5,r*1.5],[r*(hx-.2),r*1.5],[r*(hx-.25),r*.4],[r*(hx-.42),r*.12],[-r*.62,-r*.05],[-r*1.5,-r*.1]])));
    // sakal (kısa, düzgün)
    const bd=[S3(.1,-.12,.94),S3(.1,-.6,.78),S3(.55,-.98,.42),S3(.98,-.84,0),S3(.55,-.98,-.42),S3(.1,-.6,-.78),S3(.1,-.12,-.94)].filter(o=>o.z>-.15);
    const mu=[S3(.95,-.36,.3),S3(1.03,-.36,0),S3(.95,-.36,-.3)].filter(o=>o.z>-.2);
    if(bd.length>2){const inner=[S3(.86,-.66,0),S3(.6,-.62,.3),S3(.3,-.45,.62),S3(.24,-.14,.85)].filter(o=>o.z>-.2);
      out.beard=smooth([...bd.map(o=>o.P),...inner.reverse().map(o=>o.P)])}
    if(mu.length>1)out.mous=`M${mu.map(o=>pt(o.P)).join("L")}`;
    // takke
    out.cap=smooth(local(C,fw,u,[[-r*1.2,r*.34],[r*1.2,r*.46],[r*1.2,r*1.4],[-r*1.2,r*1.4]]));
    out.capRim=`M${pt(local(C,fw,u,[[-r*.95,r*.36]])[0])}Q${pt(local(C,fw,u,[[0,r*.36]])[0])} ${pt(local(C,fw,u,[[r*.92,r*.44]])[0])}`;
  }else{
    // başörtüsü: başı, boynu, omuzları örter; yüz açıklığı izleyiciye dönükse genişler
    const hood=ell(add(add(C,fw,-r*.16),u,r*.06),r*1.06,r*1.24,ang);
    out.cloth.push(smooth(hood));
    const fc=S3(.5,-.06),fx=Math.abs(co)*.43+Math.max(0,si)*.52,fy=.74;
    if(fc.z>-.75){const fe=ell(fc.P,r*fx,r*fy,ang);out.skin.push(smooth(fe));if(nosePath)out.skin.push(nosePath);out.rim=smooth(ell(fc.P,r*(fx+.07),r*(fy+.07),ang))}
  }
  out.feat=feat;out.headE=headE;return out}

/* ---------- renk paleti (illüstrasyon renkleri; açık/koyu temada aynı, kontur ile ayrılır) ---------- */
const PAL={
  skin:["#EDC3A0","#D9A27E","#9A6A4E"],   // açık, ana, kontur
  hair:["#3B302B","#2A221E","#1B1512"],
  shirt:["#FBF8F1","#E6DFD0","#A79C86"],
  pants:["#6E7896","#566079","#353C52"],
  cap:["#FFFFFF","#EEEAE0","#A79C86"],
  dress:["#6672A8","#4D5890","#2E3666"],
  hijab:["#E4D3BC","#CDB696","#8D7756"],
  sock:["#59639A","#454E80","#2B3260"]};
const FAR=.82;
function dark(hex,k){const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v*k));return"#"+c.map(v=>v.toString(16).padStart(2,"0")).join("")}

/** SVG içine bir kez konacak tanımlar (gradyanlar). */
export function defs2d(id){
  const g=(k,c,far)=>`<linearGradient id="${id}${k}${far?"f":""}" gradientUnits="userSpaceOnUse" x1="-40" y1="-180" x2="40" y2="10"><stop offset="0" stop-color="${far?dark(c[0],FAR):c[0]}"/><stop offset=".55" stop-color="${far?dark(c[1],FAR):c[1]}"/><stop offset="1" stop-color="${dark(c[1],far?FAR*.9:.92)}"/></linearGradient>`;
  return Object.entries(PAL).map(([k,c])=>g(k,c)+g(k,c,1)).join("")+
    `<radialGradient id="${id}sh"><stop offset="0" stop-color="#1B1F3A" stop-opacity=".28"/><stop offset="1" stop-color="#1B1F3A" stop-opacity="0"/></radialGradient>`}

const headAng=s=>Math.atan2(s.uh[0],-s.uh[1]);
/** İskeleti zemine oturtur: en alçak vücut noktası y=0, yakın ayak bileği x=0. */
export function place(p,G){const s=skel(p,G);
  const pts=[...torsoPts(s,G).pts,...foot(s.lN.A,p.lN[2],p.lN[3],G).pts,...foot(s.lF.A,p.lF[2],p.lF[3],G).pts,...ell(s.HC,G.hr*.93,G.hr*1.1,headAng(s)),
    ...[s.lN.K,s.lF.K].map(K=>[K[0],K[1]+G.rSh[0]]),...[s.aN,s.aF].flatMap(a=>[[a.W[0],a.W[1]+G.rFa[1]],[a.E[0],a.E[1]+G.rFa[0]],[a.T[0],a.T[1]+2.2]])];
  const dy=-Math.max(...pts.map(P=>P[1])),dx=-s.lN.A[0],m=P=>[P[0]+dx,P[1]+dy],o={...s,x0:Math.min(...pts.map(P=>P[0]))+dx,x1:Math.max(...pts.map(P=>P[0]))+dx,y0:Math.min(...pts.map(P=>P[1]))+dy};
  for(const k of["H","W","C","SH","NK","HC"])o[k]=m(s[k]);
  for(const k of["aN","aF"])o[k]={E:m(s[k].E),W:m(s[k].W),T:m(s[k].T)};
  for(const k of["lN","lF"])o[k]={K:m(s[k].K),A:m(s[k].A)};
  return o}
const ground=P=>[P[0],Math.min(P[1],-.3)];
/** Gövdenin sırt yarısı için yumuşak gölge (ışık önden-üstten). */
function torsoShade(s,G,ext){const tp=torsoPts(s,G,ext),sp=[],bk=[];
  for(const[t,,b]of G.torso){const{P,n}=tp.at(t);sp.push(add(P,n,2));bk.unshift(add(P,n,-(b+ext)))}
  return smooth([...sp,...bk])}

/** Bir duruşun SVG parçası. p: açılar, fem: kadın, id: tanımların öneki (defs2d ile aynı). */
export function render2d(p,fem,id){
  const G=fem?GEO.f:GEO.m,s=place(p,G),L=[];
  const layer=(mat,paths,far)=>{if(!paths.length)return;const c=PAL[mat],st=far?dark(c[2],.9):c[2];
    L.push(`<g fill="none" stroke="${st}" stroke-width="2.2" stroke-linejoin="round">${paths.map(d=>`<path d="${d}"/>`).join("")}</g><g fill="url(#${id}${mat}${far?"f":""})">${paths.map(d=>`<path d="${d}"/>`).join("")}</g>`)};
  const sleeve=(a,far)=>{layer(fem?"dress":"shirt",[limb(s.SH,a.E,G.rUa[0],G.rUa[1]),limb(a.E,a.W,G.rFa[0]*1.05,G.rFa[1]*1.2)],far);
    const d=nrm(sub(a.W,a.E)),n=[-d[1],d[0]],c=PAL[fem?"dress":"shirt"][2];
    // manşet çizgisi
    L.push(`<path d="M${pt(add(add(a.W,d,-2.2),n,G.rFa[1]*1.15))}L${pt(add(add(a.W,d,-2.2),n,-G.rFa[1]*1.15))}" stroke="${far?dark(c,.9):c}" stroke-width="1" opacity=".6"/>`)};
  const handL=(a,far,up)=>layer("skin",hand(a.W,a.T,G.rFa[1]*.95,up),far);
  const legM=(l,far)=>layer("pants",[limb(s.H,l.K,G.rTh[0],G.rTh[1]),limb(l.K,l.A,G.rSh[0],G.rSh[1])],far);
  const footL=(l,leg,far)=>layer(fem?"sock":"skin",[foot(l.A,leg[2],leg[3],G).d],far);
  const tor=torsoPts(s,G,fem?0:1);
  // arka katman: uzak kol, uzak bacak
  sleeve(s.aF,1);handL(s.aF,1,p.thF);
  footL(s.lF,p.lF,1);if(!fem)legM(s.lF,1);
  if(fem){
    footL(s.lN,p.lN,0);
    // uzun elbise: gövde + bacakları örten etek (zemine kadar, zemini geçmez)
    const sk=l=>{const K=l.K,dS=nrm(sub(l.A,K)),hem=add(l.A,dS,4),n=nf(dS);return[limb(s.H,K,G.rTh[0]+3.5,G.rTh[1]+4.5),
      smooth([add(K,n,G.rTh[1]+4.5),add(hem,n,G.rSh[1]+8),add(hem,n,-(G.rSh[1]+8)),add(K,n,-(G.rTh[1]+4.5))].map(ground),true,.08)]};
    layer("dress",[smooth(tor.pts),...sk(s.lF),...sk(s.lN)],0);
    L.push(`<path d="${torsoShade(s,G,0)}" fill="#141833" opacity=".12"/>`);
    // diz kıvrımı
    const kd=nrm(sub(s.lN.A,s.lN.K)),kn=nf(kd);L.push(`<path d="M${pt(add(add(s.lN.K,kn,-4),kd,-6))}Q${pt(add(s.lN.K,kn,2))} ${pt(add(add(s.lN.K,kn,-1),kd,8))}" fill="none" stroke="${PAL.dress[2]}" stroke-width="1.1" opacity=".45"/>`);
  }else{
    layer("shirt",[smooth(tor.pts)],0);
    footL(s.lN,p.lN,0);legM(s.lN,0);
    // gömlek eteği (uyluk ortasına kadar), gövdeyle dikişsiz birleşir
    const d=nrm(sub(s.lN.K,s.H)),m=add(s.H,d,G.th*.5),n=nf(d),a=tor.at(.12),b=tor.at(-.1);
    layer("shirt",[smooth([add(a.P,a.n,13.5),add(m,n,G.rTh[0]+3.5),add(add(m,n,G.rTh[0]+3),d,3),add(add(m,n,-(G.rTh[0]+3)),d,3),add(m,n,-(G.rTh[0]+3.5)),add(b.P,b.n,-14)].map(ground),true,.1)],0);
    L.push(`<path d="${smooth(torsoPts(s,G,.2).pts)}" fill="url(#${id}shirt)"/>`);
    L.push(`<path d="${torsoShade(s,G,.2)}" fill="#5B4A2E" opacity=".1"/>`);
    // gömlek kıvrımları: bel ve yaka
    const w1=tor.at(.42),w2=tor.at(.5),nk=tor.at(1);
    L.push(`<g fill="none" stroke="${PAL.shirt[2]}" stroke-width="1" opacity=".55" stroke-linecap="round"><path d="M${pt(add(w1.P,w1.n,-4))}Q${pt(add(w2.P,w2.n,3))} ${pt(add(w1.P,w1.n,11))}"/><path d="M${pt(add(nk.P,nk.n,4))}Q${pt(add(add(nk.P,nk.n,6),s.u2,-6))} ${pt(add(add(nk.P,nk.n,7.5),s.u2,-11))}"/></g>`);
  }
  const hd=head(s,G,p,fem,id);
  if(fem){
    // başörtüsünün omuzları ve göğsü örten kısmı
    const f2=front(s.u2),fh=front(s.uh),c1=tor.at(.5),c2=tor.at(.62);
    const cape=smooth([add(s.HC,s.uh,-G.hr*.2),add(add(s.HC,fh,-G.hr*1.05),s.uh,-G.hr*.4),add(c1.P,c1.n,-11.5),add(add(c1.P,c1.n,-6),s.u2,-6),add(add(c2.P,c2.n,8),s.u2,-5),add(c2.P,c2.n,14.5),add(add(s.C,f2,10),s.u2,1),add(add(s.HC,fh,G.hr*.6),s.uh,-G.hr*.95)],true,.16);
    layer("hijab",[...hd.cloth,cape],0);
    if(hd.skin.length){layer("skin",hd.skin,0);L.push(`<path d="${hd.rim}" fill="none" stroke="${PAL.hijab[2]}" stroke-width="1.3" opacity=".6"/>`)}
  }else{
    layer("skin",[limb(s.C,add(s.HC,s.uh,-4),4.6,4.4)],0);
    layer("skin",hd.skin,0);
    L.push(`<defs>${hd.hairClip}</defs><g clip-path="url(#${id}h)"><path d="${hd.hair[0]}" fill="url(#${id}hair)"/><path d="${hd.cap}" fill="url(#${id}cap)"/><path d="${hd.capRim}" fill="none" stroke="${PAL.cap[2]}" stroke-width="1.1" opacity=".8"/></g>`);
    L.push(`<path d="${smooth(hd.headE)}" fill="none" stroke="${PAL.skin[2]}" stroke-width="1.2" opacity=".55"/>`);
    if(hd.ear)L.push(`<path d="${hd.ear}" fill="${PAL.skin[1]}" stroke="${PAL.skin[2]}" stroke-width="1"/>`);
    if(hd.beard)L.push(`<path d="${hd.beard}" fill="${PAL.hair[0]}" opacity=".9"/>`);
    if(hd.mous)L.push(`<path d="${hd.mous}" fill="none" stroke="${PAL.hair[0]}" stroke-width="1.6" stroke-linecap="round"/>`);
  }
  L.push(`<g fill="#3A2A22" stroke="#3A2A22" stroke-linecap="round" stroke-width=".9">${hd.feat.join("")}</g>`);
  // en önde: yakın kol
  sleeve(s.aN,0);handL(s.aN,0,p.thN);
  return{svg:L.join(""),s,x0:s.x0,x1:s.x1,y0:s.y0}}

/* ---------- duruşlar ---------- */
const STAND={t1:-1,t2:2,nk:6,h:3,y:0,aN:[3,4,3],aF:[-3,1,1],lN:[0,0,90,90],lF:[2,-1,90,90],thN:1,thF:1};
const clone=o=>JSON.parse(JSON.stringify(o));
function build(fem){
  const G=fem?GEO.f:GEO.m,P={};
  const mk=(base,fn)=>{const p=Object.assign(clone(STAND),clone(base));if(fn)fn(p,skel(p,G));return p};
  const reach=(p,s,side,T,bend,hand,scale=1,ku=1,kf=1)=>{const a=ik(s.SH,T,G.ua*ku,G.fa*kf,bend);p[side]=[a[0],a[1],hand,ku,kf,scale]};
  P.niyet=mk({});
  P.kavme=mk({aN:[2,3,2],aF:[-2,0,0]});
  // iftitah tekbiri: erkek baş parmaklar kulak memesine, kadın eller omuz hizasında; avuçlar kıbleye
  // iftitah tekbiri: erkek baş parmaklar kulak memesine, kadın eller omuz hizasında; avuçlar kıbleye, parmaklar yukarı
  // iftitah tekbiri: erkek baş parmaklar kulak memesine, kadın eller omuz hizasında; avuçlar kıbleye, parmaklar yukarı
  P.tekbir=mk({},(p,s)=>{const T=fem?add(s.SH,[8,3]):add(s.HC,[2,13]);
    // kollar yanda, dirsekler aşağıda: yan görünüşte yana açılan üst kol kısalmış görünür
    const arm=(side,o,ua)=>{const k=fem?.7:.55,E=add(s.SH,dir(ua),G.ua*k),W=add(T,o),v=sub(W,E);p[side]=[ua,deg(Math.atan2(v[0],v[1])),fem?176:180,k,Math.hypot(v[0],v[1])/G.fa,.95]};
    arm("aN",[0,0],fem?12:40);arm("aF",[-1.5,.5],fem?10:38);p.thN=p.thF=0});
  // kıyam: erkek eller göbek altında (sağ el sol bileğin üstünde), kadın göğüs üzerinde
  P.kiyam=mk({h:9},(p,s)=>{const tp=torsoPts(s,G),o=tp.at(fem?.68:.3),T=add(o.P,o.n,(fem?12.5:13.5)+(fem?2:1));
    // ön kol gövdenin önünden çaprazlama geçer → yan görünüşte kısalır
    reach(p,s,"aF",add(T,[-1,2]),-1,fem?150:40,.55,.95,.62);reach(p,s,"aN",T,-1,fem?150:45,.6,.95,.62);p.thN=p.thF=0});
  // rükû: erkek sırt ve baş düz (yatay), dizler gergin, eller dizleri kavrar; kadın daha az eğik, dizler hafif bükük
  P.ruku=mk(fem?{t1:66,t2:72,nk:78,h:80,lN:[10,-6,90,90],lF:[12,-5,90,90]}:{t1:88,t2:90,nk:92,h:94,lN:[-3,2,92,92],lF:[-1,3,92,92]},(p,s)=>{
    const K=s.lN.K,T=add(K,[fem?4:5,fem?-6:-6]);reach(p,s,"aN",T,1,fem?10:6,.95);reach(p,s,"aF",add(T,[-1,0]),1,fem?8:4,.95)});
  // secdeye iniş: dizler yerde, eller yere uzanıyor
  P.diz=mk({t1:22,t2:30,nk:34,h:38,lN:[12,-110,12,90],lF:[14,-110,12,90]},(p,s)=>{const g=Math.max(s.lN.K[1]+G.rSh[0],...foot(s.lN.A,p.lN[2],p.lN[3],G).pts.map(P=>P[1]));
    reach(p,s,"aN",[s.lN.K[0]+20,g-14],1,40,.95);reach(p,s,"aF",[s.lN.K[0]+18,g-13],1,40,.95)});
  // secde: alın ve burun yerde, eller kulak hizasında yerde, dizler ve ayak parmakları yerde (parmaklar kıbleye)
  P.secde=mk(fem?{t1:122,t2:118,nk:130,h:150,lN:[26,-110,12,92],lF:[28,-110,12,92]}:{t1:112,t2:122,nk:138,h:152,lN:[10,-110,12,92],lF:[12,-110,12,92]},(p,s)=>{
    const g=Math.max(s.lN.K[1]+G.rSh[0],...foot(s.lN.A,p.lN[2],p.lN[3],G).pts.map(P=>P[1]));
    // başı yere değdir: boyun/baş açısını ayarla
    let best=p.h,be=1e9;for(let h=120;h<=190;h+=.5){p.h=h;const ss=skel(p,G),lo=Math.max(...ell(ss.HC,G.hr*.93,G.hr*1.1,Math.atan2(ss.uh[0],-ss.uh[1])).map(P=>P[1]));const e=Math.abs(lo-g);if(e<be){be=e;best=h}}
    p.h=best;const s2=skel(p,G),ex=s2.HC[0]-(fem?3:5);
    if(fem){// kollar yanlara yakın, ön kollar yerde
      const Wt=[ex-1,g-3.5],Et=[Wt[0]-G.fa*.98,g-4.2];const a=ik(s2.SH,Et,G.ua,.0001,1);
      p.aN=[a[0],90,92];p.aF=[a[0]+2,90,92];p.aN[3]=Math.hypot(Et[0]-s2.SH[0],Et[1]-s2.SH[1])/G.ua;p.aF[3]=p.aN[3];p.aN[4]=p.aF[4]=.98}
    else{// dirsekler yerden ve yanlardan ayrık
      reach(p,s2,"aN",[ex-6,g-3.4],-1,92,1);reach(p,s2,"aF",[ex-8,g-3.4],-1,92,1)}});
  // oturuş: erkek sol ayağı yatırıp üstüne oturur, sağ ayak dik (parmaklar kıbleye); kadın teverrük (yere oturur, ayaklar sağa)
  P.oturus=mk(fem?{t1:-2,t2:4,nk:6,h:8,lN:[84,-100,-95,-95,1,.55],lF:[86,-104,-95,-95,1,.5]}:{t1:-3,t2:3,nk:6,h:10,lN:[76,-110,8,92],lF:[78,-92,-90,-90]},(p,s)=>{
    const d=dir(p.lN[0]),T=add(add(s.H,d,G.th*(fem?.86:.78)),nf(d),G.rTh[1]+(fem?6:3.5));reach(p,s,"aN",T,-1,p.lN[0]+4,.95);reach(p,s,"aF",add(T,[-2,0]),-1,p.lN[0]+4,.95)});
  P.celse=clone(P.oturus);
  P.selamR=Object.assign(clone(P.oturus),{y:.95,h:10});
  P.selamL=Object.assign(clone(P.oturus),{y:-.7,h:10});
  // tüm duruşlar aynı yapıda (ara değer için): kol [üst,ön,el,ölçek×3], bacak [uyluk,baldır,ayak,parmak,ölçek×2]
  for(const k in P)for(const x of["aN","aF","lN","lF"]){const a=P[k][x];while(a.length<6)a.push(1)}
  return P}
export const POSES2D=build(false),POSES2D_F=build(true);

/* ---------- ara değer (aynı yapıdaki duruşlar arasında) ---------- */
export function lerpPose(a,b,k){const o={};for(const x in b){const A=a[x],B=b[x];
  o[x]=Array.isArray(B)?B.map((v,i)=>(A?.[i]??v)+(v-(A?.[i]??v))*k):typeof B==="number"?(A??B)+(B-(A??B))*k:B}return o}
