// 3D model dosyasının yeri ve varlık kontrolü (Three.js'i yüklemeden). Model yoksa eğitim 2D figürle sürer.
export const modelUrl=f=>{const o=new URLSearchParams(location.search).get(f?"model3dF":"model3d");return o||`/models/namaz-${f?"kadin":"erkek"}.glb`};
let cache={};
export function hasModel(f){return cache[f]??=fetch(modelUrl(f),{method:"HEAD"}).then(r=>r.ok&&/model\/gltf|octet-stream/.test(r.headers.get("content-type")||"")).catch(()=>false)}
