// 3D namaz eğitimi görüntüleyicisi (yalnız eğitim ekranı açılınca yüklenir; ana pakete girmez).
// Lisanslı model dosyası /models/namaz-erkek.glb ve /models/namaz-kadin.glb olarak eklendiğinde kendiliğinden devreye girer;
// dosya yoksa eğitim mevcut 2D figürle sürer. Pozlar: src/lib/prayer3d.js (iskelet yönleri + gerçek deri sınırına göre zemin).
// Pil: yalnız geçiş sırasında ya da kullanıcı modeli döndürürken çizer; sekme gizliyken durur.
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {POSES_M,POSES_F,boneMap,captureRest,solvePose,snapshot,blend,ground} from "../lib/prayer3d.js";

import {modelUrl} from "./model3d.js";

const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
/** container: görüntüleme alanı. Dönüş: {goto(ad,süre,bitince), dispose(), replay()} ya da yüklenemezse null. */
export async function create3D(container,{female=false,reduce=false}={}){
  const gltf=await new GLTFLoader().loadAsync(modelUrl(female)).catch(()=>null);if(!gltf)return null;
  const w=()=>container.clientWidth||320,h=()=>container.clientHeight||300;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
  r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w(),h());r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.domElement.className="v3d";container.appendChild(r.domElement);
  const scene=new THREE.Scene();
  // yumuşak stüdyo ışığı: gökyüzü/zemin dolgusu + anahtar + kontur
  scene.add(new THREE.HemisphereLight(0xffffff,0xc8cde0,1.5));
  const key=new THREE.DirectionalLight(0xffffff,2.0);key.position.set(2.2,4.2,3.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
  Object.assign(key.shadow.camera,{left:-1.5,right:1.5,top:2,bottom:-1,near:.5,far:12});scene.add(key);
  const rim=new THREE.DirectionalLight(0xdfe4ff,.8);rim.position.set(-3,2.5,-2.5);scene.add(rim);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(1.6,64),new THREE.ShadowMaterial({opacity:.16}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const rug=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.9),new THREE.MeshStandardMaterial({color:0x4a58f2,roughness:.95,transparent:true,opacity:.12}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.002,.25);scene.add(rug);
  const model=gltf.scene;scene.add(model);const meshes=[];
  model.traverse(o=>{if(o.isSkinnedMesh||o.isMesh){o.castShadow=true;o.frustumCulled=false;if(o.isSkinnedMesh)meshes.push(o)}});
  const B=boneMap(model),rest=captureRest(B),P=female?POSES_F:POSES_M;
  const cam=new THREE.PerspectiveCamera(32,w()/h(),.05,30);cam.position.set(2.9,1.35,3.0);
  const ctl=new OrbitControls(cam,r.domElement);ctl.target.set(0,.8,.2);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=2.2;ctl.maxDistance=6;ctl.minPolarAngle=.45;ctl.maxPolarAngle=1.5;ctl.update();
  let frame=0,anim=null,curName="kavme",live=true;
  const render=()=>{r.render(scene,cam)};
  const loop=t=>{frame=0;if(!live)return;let more=false;
    if(anim){const k=anim.dur?Math.min(1,(t-anim.t0)/anim.dur):1;blend(B,anim.a,anim.b,ease(k));ground(model,meshes);if(k<1)more=true;else{const cb=anim.cb;anim=null;cb&&cb()}}
    if(ctl.update())more=true;render();if(more)frame=requestAnimationFrame(loop)};
  const kick=()=>{if(!frame)frame=requestAnimationFrame(loop)};
  ctl.addEventListener("start",kick);ctl.addEventListener("change",kick);
  const poseState=name=>{solvePose(model,B,rest,P[name]||P.kavme);const s=snapshot(B);return s};
  // başlangıç pozu
  poseState("kavme");ground(model,meshes);render();
  const ro=new ResizeObserver(()=>{r.setSize(w(),h());cam.aspect=w()/h();cam.updateProjectionMatrix();kick()});ro.observe(container);
  const vis=()=>{if(document.visibilityState==="visible")kick()};document.addEventListener("visibilitychange",vis);
  return{
    goto(name,dur=850,cb){const a=snapshot(B),b=poseState(name);blend(B,a,a,0);curName=name;anim={a,b,t0:performance.now(),dur:reduce?0:dur,cb};kick()},
    replay(){const n=curName;const a=snapshot(B);blend(B,a,a,0);this.goto("kavme",reduce?0:500,()=>this.goto(n))},
    dispose(){live=false;cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener("visibilitychange",vis);ctl.dispose();
      scene.traverse(o=>{o.geometry?.dispose?.();const m=o.material;(Array.isArray(m)?m:m?[m]:[]).forEach(x=>{for(const k in x)if(x[k]?.isTexture)x[k].dispose();x.dispose()})});r.dispose();r.domElement.remove()}};
}
