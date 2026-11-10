import {render2d,defs2d,POSES2D,POSES2D_F} from "../src/lib/figure2d.js";
const q=new URLSearchParams(location.search),only=q.get("pose"),dark=q.has("dark"),scale=+q.get("w")||300;
if(dark)document.body.classList.add("dark");
const html=[];let n=0;
for(const fem of [false,true]){const P=fem?POSES2D_F:POSES2D;html.push('<div class="row">');
  for(const k of Object.keys(P)){if(only&&!only.split(",").includes(k))continue;const id="L"+(n++);const r=render2d(P[k],fem,id);
    html.push(`<div class="c" style="width:${scale}px"><svg viewBox="-75 -195 220 215"><defs>${defs2d(id)}</defs><rect x="-70" y="0" width="210" height="3.5" rx="1.5" fill="#2F6B62"/>${r.svg}</svg><p>${fem?"K":"E"} · ${k}</p></div>`)}
  html.push('</div>')}
document.getElementById("out").innerHTML=html.join("");
