// Premium 2D illüstrasyonlu namaz eğitimi: her duruş için bir görsel, duruşlar arası yumuşak geçiş (crossfade).
// Görseller: /egitim/{erkek|kadin}/{duruş}.webp (1x, 800×1000) ve {duruş}@2x.webp (retina, 1600×2000), aynı kamera açısı.
// Set eksiksizse kendiliğinden devreye girer; yoksa sıradaki seçenek (3D model, en son 2D figür) kullanılır.
// Geçişte sahte "ara hareket" üretilmez: yalnız iki gerçek çizim arasında yumuşak geçiş.
export const POSES=["niyet","tekbir","kiyam","ruku","kavme","diz","secde","celse","oturus","selamR","selamL"];
const base=f=>{const o=new URLSearchParams(location.search).get("illus");return(o||"/egitim")+"/"+(f?"kadin":"erkek")};
const url=(f,p,x2)=>`${base(f)}/${p}${x2?"@2x":""}.webp`;
const cache={};
/** Setin tamamı var mı (her duruş için 1x görsel). */
export function hasIllustrations(f){return cache[f]??=Promise.all(POSES.map(p=>fetch(url(f,p),{method:"HEAD"}).then(r=>r.ok&&/image\//.test(r.headers.get("content-type")||"")).catch(()=>false))).then(a=>a.every(Boolean))}

/** container içine iki katmanlı görüntüleyici kurar. Dönüş: {goto(ad,süre,bitince), replay(), dispose()} */
export function createIllus(container,{female=false,reduce=false}={}){
  container.classList.add("stage2d");
  const mk=()=>{const i=new Image();i.decoding="async";i.alt="";i.className="il";container.appendChild(i);return i};
  const A=mk(),B=mk();let front=A,back=B,cur="kavme",tm=0,live=true;
  const set=(img,p)=>{img.src=url(female,p);img.srcset=`${url(female,p)} 1x, ${url(female,p,true)} 2x`};
  // tüm duruşları önceden yükle (mobil: yalnız 1x/2x gerekeni tarayıcı seçer)
  POSES.forEach(p=>{const i=new Image();i.decoding="async";i.srcset=`${url(female,p)} 1x, ${url(female,p,true)} 2x`;i.src=url(female,p)});
  set(front,cur);front.classList.add("on");
  const api={
    goto(name,dur=600,cb){clearTimeout(tm);if(!live)return;const p=POSES.includes(name)?name:name==="selam"?"selamR":"kavme";cur=p;
      set(back,p);const d=reduce?0:Math.min(dur,700);back.style.transitionDuration=front.style.transitionDuration=d+"ms";
      const swap=()=>{back.classList.add("on");front.classList.remove("on");[front,back]=[back,front];tm=setTimeout(()=>cb&&cb(),d)};
      back.decode?back.decode().then(swap,swap):swap()},
    replay(){const p=cur;front.classList.remove("on");tm=setTimeout(()=>{front.classList.add("on");api.goto(p,0)},reduce?0:220)},
    dispose(){live=false;clearTimeout(tm);A.remove();B.remove();container.classList.remove("stage2d")}};
  return api;
}
