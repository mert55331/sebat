// Kıble yönü: verilen konumdan Kâbe'ye büyük daire başlangıç açısı (kuzeyden saat yönünde, derece).
export const KAABA={lat:21.4225,lng:39.8262};
export function qiblaBearing(lat,lng){const r=x=>x*Math.PI/180,d=x=>x*180/Math.PI,f1=r(lat),f2=r(KAABA.lat),dl=r(KAABA.lng-lng);let b=d(Math.atan2(Math.sin(dl)*Math.cos(f2),Math.cos(f1)*Math.sin(f2)-Math.sin(f1)*Math.cos(f2)*Math.cos(dl)));return(b+360)%360}
export const dirName=b=>["kuzey","kuzeydoğu","doğu","güneydoğu","güney","güneybatı","batı","kuzeybatı"][Math.round(b/45)%8];
