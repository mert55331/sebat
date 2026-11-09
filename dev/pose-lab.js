// Geliştirme aracı: test modeliyle pozları tek tek çizer (?model=URL&pose=kiyam&g=m|f&view=side|front|34). Yayına girmez.
import * as THREE from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {POSES_M,POSES_F,boneMap,captureRest,solvePose,ground} from "../src/lib/prayer3d.js";
const q=new URLSearchParams(location.search),cv=document.getElementById("v");
const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(innerWidth,innerHeight);r.shadowMap.enabled=true;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;
const s=new THREE.Scene();s.background=new THREE.Color("#eef0f6");
s.add(new THREE.HemisphereLight(0xffffff,0xb9bfd6,1.6));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(2.5,4,3);key.castShadow=true;key.shadow.mapSize.set(1024,1024);s.add(key);
const fl=new THREE.Mesh(new THREE.CircleGeometry(3,64),new THREE.ShadowMaterial({opacity:.18}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s.add(fl);
const grid=new THREE.GridHelper(4,8,0xc8ccdc,0xdde0ea);s.add(grid);
const cam=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,.1,50);
new GLTFLoader().load(q.get("model"),g=>{const m=g.scene;s.add(m);const meshes=[];m.traverse(o=>{if(o.isSkinnedMesh){meshes.push(o);o.castShadow=true;o.frustumCulled=false}});
  const B=boneMap(m),rest=captureRest(B),P=(q.get("g")==="f"?POSES_F:POSES_M)[q.get("pose")||"kiyam"];
  solvePose(m,B,rest,P);const box=ground(m,meshes);const h=box.max.y-box.min.y;
  const v=q.get("view")||"side",tgt=new THREE.Vector3(0,.85,0);
  if(v==="side")cam.position.set(4.6,1.1,0.0);else if(v==="front")cam.position.set(0,1.2,4.6);else cam.position.set(3.4,1.6,3.2);cam.lookAt(tgt);
  const hf=new THREE.Vector3(0,0,1).applyQuaternion(B.Head.getWorldQuaternion(new THREE.Quaternion()));r.render(s,cam);document.getElementById("l").textContent=`baş yönü x${hf.x.toFixed(2)} z${hf.z.toFixed(2)} · ${q.get("pose")} · ${q.get("g")||"m"} · min y ${box.min.y.toFixed(3)} · yükseklik ${h.toFixed(2)} m`;window.READY=true},undefined,e=>{document.getElementById("l").textContent="HATA "+e.message;window.READY=true});
