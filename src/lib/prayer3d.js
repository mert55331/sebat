// 3D namaz pozları: standart insansı iskelette (Mixamo adlandırması: mixamorig:Hips, LeftArm, …) uzuvların YÖN tanımı.
// Her poz, model uzayında (yüz +Z, sol +X, yukarı +Y) her kemiğin çocuğuna doğru bakması gereken birim vektördür.
// Çözücü (solvePose) dinlenme pozundan başlar, gövdeden uçlara doğru her kemiği en küçük dönüşle hedef yöne çevirir;
// sonra modelin gerçek (deri) sınır kutusuna göre zemine oturtur → batma ya da havada kalma olmaz.
// Hanefî esas; kadın duruşları ayrı (tekbirde eller omuz hizası, kıyamda eller göğüste, rükûda daha az eğilme,
// secdede kollar yanlara yakın, oturuşta teverrük). Kaynak: Diyanet İlmihal (namazın kılınışı, kadın-erkek farkları).
import {Vector3,Quaternion,Box3} from "three";

const V=(x,y,z)=>new Vector3(x,y,z).normalize();
const UP=[0,1,0],DOWN=[0,-1,0],FWD=[0,0,1],BACK=[0,0,-1];
/** a·sinA + b·cosA karışımı (açı derece) */
const mix=(down,fwd,deg)=>{const r=deg*Math.PI/180;return[down[0]*Math.cos(r)+fwd[0]*Math.sin(r),down[1]*Math.cos(r)+fwd[1]*Math.sin(r),down[2]*Math.cos(r)+fwd[2]*Math.sin(r)]};
const add=(...vs)=>vs.reduce((a,v)=>[a[0]+v[0],a[1]+v[1],a[2]+v[2]],[0,0,0]);
const sc=(v,k)=>[v[0]*k,v[1]*k,v[2]*k];
/** Sol uzuv için verilen yönü sağ için aynala (X ekseni). */
const mirror=v=>[-v[0],v[1],v[2]];
const OUT=[1,0,0]; // sol uzuv için "dışa"; sağ için mirror ile -X olur

/** Kemik → çocuğu (yönü ölçmek için). */
export const CHAIN={
  Spine:"Spine1",Spine1:"Spine2",Spine2:"Neck",Neck:"Head",Head:"HeadTop_End",
  LeftArm:"LeftForeArm",LeftForeArm:"LeftHand",LeftHand:"LeftHandMiddle1",RightArm:"RightForeArm",RightForeArm:"RightHand",RightHand:"RightHandMiddle1",
  LeftUpLeg:"LeftLeg",LeftLeg:"LeftFoot",LeftFoot:"LeftToeBase",RightUpLeg:"RightLeg",RightLeg:"RightFoot",RightFoot:"RightToeBase"};
const ORDER=["Spine","Spine1","Spine2","Neck","Head","LeftArm","LeftForeArm","LeftHand","RightArm","RightForeArm","RightHand","LeftUpLeg","LeftLeg","LeftFoot","RightUpLeg","RightLeg","RightFoot"];

/** Simetrik poz yardımcısı: sol uzuv yönleri verilir, sağ aynalanır. */
function sym({torso,neck=torso,head=neck,ua,fa,hand=fa,th,sh,ft,headYaw=0,right={}}){
  const p={Spine:torso,Spine1:torso,Spine2:torso,Neck:neck,Head:head,LeftArm:ua,LeftForeArm:fa,LeftHand:hand,LeftUpLeg:th,LeftLeg:sh,LeftFoot:ft,
    RightArm:mirror(ua),RightForeArm:mirror(fa),RightHand:mirror(hand),RightUpLeg:mirror(th),RightLeg:mirror(sh),RightFoot:mirror(ft),...right};
  return{dirs:p,headYaw}}

const STAND={torso:UP,neck:mix(UP,FWD,8),th:add(DOWN,sc(OUT,.06)),sh:DOWN,ft:mix(DOWN,FWD,90)};
/** Erkek pozları */
export const POSES_M={
  niyet:sym({...STAND,ua:add(DOWN,sc(OUT,.12)),fa:add(DOWN,sc(OUT,.05))}),
  tekbir:sym({...STAND,ua:add(mix(DOWN,FWD,20),sc(OUT,1.1)),fa:add(UP,sc(FWD,.12),sc(OUT,-.12)),hand:add(UP,sc(FWD,.05))}),
  kiyam:sym({...STAND,ua:add(mix(DOWN,FWD,12),sc(OUT,.18)),fa:add(sc(OUT,-1),sc(FWD,.42),sc(DOWN,.22)),hand:add(sc(OUT,-1),sc(FWD,.25),sc(DOWN,.1))}),
  ruku:sym({torso:FWD,neck:FWD,head:mix(FWD,DOWN,10),ua:add(mix(DOWN,BACK,28),sc(OUT,.06)),fa:add(mix(DOWN,BACK,8),sc(OUT,.02)),th:add(DOWN,sc(OUT,.06)),sh:DOWN,ft:mix(DOWN,FWD,90)}),
  kavme:sym({...STAND,ua:add(DOWN,sc(OUT,.1)),fa:add(DOWN,sc(OUT,.05))}),
  diz:sym({torso:UP,neck:mix(UP,FWD,10),ua:add(mix(DOWN,FWD,20),sc(OUT,.1)),fa:mix(DOWN,FWD,60),th:add(mix(DOWN,FWD,60),sc(OUT,.08)),sh:mix(DOWN,BACK,40),ft:mix(DOWN,FWD,80)}),
  secde:sym({torso:mix(FWD,DOWN,52),neck:mix(FWD,DOWN,70),head:mix(FWD,DOWN,88),ua:add(mix(DOWN,FWD,8),sc(OUT,.6)),fa:add(FWD,sc(DOWN,.3),sc(OUT,-.15)),hand:add(FWD,sc(OUT,-.05),sc(DOWN,.05)),
    th:add(mix(DOWN,FWD,12),sc(OUT,.1)),sh:BACK,ft:mix(DOWN,FWD,35)}),
  celse:sym({torso:mix(UP,FWD,4),neck:mix(UP,FWD,10),ua:add(mix(DOWN,FWD,28),sc(OUT,.08)),fa:mix(FWD,DOWN,30),hand:FWD,th:add(FWD,sc(OUT,.1),sc(DOWN,.08)),sh:add(BACK,sc(DOWN,.12)),ft:mix(BACK,DOWN,15),
    right:{RightFoot:mix(DOWN,FWD,30)}}),
};
POSES_M.oturus=POSES_M.celse;
POSES_M.selamR={...POSES_M.oturus,headYaw:-70};POSES_M.selamL={...POSES_M.oturus,headYaw:70};

/** Kadın pozları: farklar Hanefî kaynaklara göre */
export const POSES_F={...POSES_M,
  tekbir:sym({...STAND,ua:add(mix(DOWN,FWD,30),sc(OUT,.35)),fa:add(UP,sc(FWD,.45),sc(OUT,-.15)),hand:add(UP,sc(FWD,.2))}),
  kiyam:sym({...STAND,ua:add(mix(DOWN,FWD,28),sc(OUT,.05)),fa:add(UP,sc(OUT,-1.1),sc(FWD,.5)),hand:add(sc(OUT,-1),sc(UP,.2))}),
  ruku:sym({torso:mix(UP,FWD,55),neck:mix(UP,FWD,62),ua:add(mix(DOWN,FWD,5),sc(OUT,.02)),fa:mix(DOWN,FWD,8),th:add(DOWN,sc(OUT,.03)),sh:mix(DOWN,FWD,8),ft:mix(DOWN,FWD,90)}),
  secde:sym({torso:mix(FWD,DOWN,55),neck:mix(FWD,DOWN,72),head:mix(FWD,DOWN,88),ua:add(mix(DOWN,FWD,18),sc(OUT,.2)),fa:add(FWD,sc(DOWN,.25),sc(OUT,-.05)),hand:FWD,
    th:add(mix(DOWN,FWD,42),sc(OUT,.02)),sh:BACK,ft:mix(BACK,DOWN,10)}),
  // teverrük: iki ayak sağ yana çıkarılır, yere oturulur (asimetrik: sol/sağ ayrı verilir)
  celse:sym({torso:mix(UP,FWD,4),neck:mix(UP,FWD,10),ua:add(mix(DOWN,FWD,28),sc(OUT,.06)),fa:mix(FWD,DOWN,30),hand:FWD,th:FWD,sh:BACK,ft:BACK,
    right:{LeftUpLeg:add(FWD,sc(OUT,-.35),sc(DOWN,.12)),LeftLeg:add(sc(OUT,-1),sc(BACK,.55)),LeftFoot:add(sc(OUT,-1),sc(BACK,.3)),
      RightUpLeg:add(FWD,sc(OUT,-.75),sc(DOWN,.12)),RightLeg:add(sc(OUT,-1),sc(BACK,.35)),RightFoot:add(sc(OUT,-1),sc(BACK,.2))}}),
};
POSES_F.oturus=POSES_F.celse;POSES_F.selamR={...POSES_F.oturus,headYaw:-70};POSES_F.selamL={...POSES_F.oturus,headYaw:70};

/* ---------- çözücü ---------- */
const _a=new Vector3(),_b=new Vector3(),_q=new Quaternion(),_pw=new Quaternion(),_bw=new Quaternion(),_root=new Quaternion();
/** İskeletten ad → kemik (önek ne olursa olsun: "mixamorig:", "mixamorig1:" vb.). */
export function boneMap(object){const m={};object.traverse(o=>{if(o.isBone){const n=o.name.replace(/^.*:/,"").replace(/^mixamorig\d*/,"");m[n]=o}});return m}
/** Dinlenme pozunu sakla (her çözüm buradan başlar → sonuç tekrarlanabilir). */
export function captureRest(B){const r={};for(const k in B)r[k]=B[k].quaternion.clone();return r}

/** pose'u uygular: kemik yerel dönüşlerini yazar. root: modelin kök nesnesi (yönelimi için). */
export function solvePose(root,B,rest,pose){
  for(const k in rest)B[k].quaternion.copy(rest[k]);
  root.updateMatrixWorld(true);root.getWorldQuaternion(_root);
  for(const name of ORDER){const b=B[name],c=B[CHAIN[name]],d=pose.dirs[name];if(!b||!c||!d)continue;
    b.getWorldPosition(_a);c.getWorldPosition(_b);const cur=_b.sub(_a).normalize();
    const tgt=V(...d).applyQuaternion(_root);
    _q.setFromUnitVectors(cur,tgt);b.getWorldQuaternion(_bw);b.parent.getWorldQuaternion(_pw);
    b.quaternion.copy(_pw.invert().multiply(_q.multiply(_bw)));b.updateMatrixWorld(true)}
  if(pose.headYaw&&B.Head){_q.setFromAxisAngle(new Vector3(0,1,0),pose.headYaw*Math.PI/180);
    B.Head.getWorldQuaternion(_bw);B.Head.parent.getWorldQuaternion(_pw);B.Head.quaternion.copy(_pw.invert().multiply(_q.multiply(_bw)));B.Head.updateMatrixWorld(true)}
}
/** Poz durumunu (yerel kuaterniyonlar) kopyala. */
export const snapshot=B=>Object.fromEntries(ORDER.concat(["Head"]).filter(k=>B[k]).map(k=>[k,B[k].quaternion.clone()]));
/** İki poz arasında yumuşak geçiş (küresel ara değer). */
export function blend(B,a,b,t){for(const k in a)if(B[k]&&b[k])B[k].quaternion.slerpQuaternions(a[k],b[k],t)}

const _box=new Box3();
/** Modeli gerçek deri sınırına göre zemine (y=0) oturtur ve yatayda ortalar. */
export function ground(model,meshes,base={x:0,z:0}){model.position.set(0,0,0);model.updateMatrixWorld(true);_box.makeEmpty();
  for(const m of meshes){m.computeBoundingBox();const bb=m.boundingBox.clone().applyMatrix4(m.matrixWorld);_box.union(bb)}
  model.position.y=-_box.min.y;model.position.x=base.x;model.position.z=base.z;model.updateMatrixWorld(true);return _box}
