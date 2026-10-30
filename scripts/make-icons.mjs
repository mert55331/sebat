// scripts/icon.svg kaynağından PWA ve iOS ikonlarını üretir: node scripts/make-icons.mjs
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {Resvg} from "@resvg/resvg-js";

const src=readFileSync(new URL("./icon.svg",import.meta.url),"utf8");
// "any" ikonları için köşeleri yuvarlatılmış sürüm; maskable ve iOS kare kalır (sistem kendisi keser).
const rounded=src.replace('<rect width="512" height="512"','<rect width="512" height="512" rx="112"');
const out=new URL("../public/icons/",import.meta.url);mkdirSync(out,{recursive:true});
const png=(svg,size,name)=>writeFileSync(new URL(name,out),new Resvg(svg,{fitTo:{mode:"width",value:size}}).render().asPng());

png(rounded,192,"icon-192.png");
png(rounded,512,"icon-512.png");
png(src,512,"maskable-512.png");
png(src,180,"apple-touch-icon.png");
png(rounded,32,"favicon-32.png");
writeFileSync(new URL("icon.svg",out),rounded);
// Uygulama içinde (satış sayfası, kurulum talimatı) kullanılan logo.
mkdirSync(new URL("../src/assets/",import.meta.url),{recursive:true});
writeFileSync(new URL("../src/assets/logo.svg",import.meta.url),rounded);
console.log("ikonlar public/icons/ içinde");
