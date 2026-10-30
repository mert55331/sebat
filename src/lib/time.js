// Namaz vakti hesabı (yerel, internet gerektirmez) ve tarih yardımcıları.
// Tarihler "YYYY-AA-GG" dizgesi, saatler gece yarısından itibaren dakika olarak tutulur.

export const rad=x=>x*Math.PI/180;
export const deg=x=>x*180/Math.PI;
export function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
export function sunPos(jd){const D=jd-2451545;const g=(357.529+0.98560028*D)%360,q=(280.459+0.98564736*D)%360;const L=(q+1.915*Math.sin(rad(g))+0.020*Math.sin(rad(2*g)))%360;const e=23.439-0.00000036*D;let RA=deg(Math.atan2(Math.cos(rad(e))*Math.sin(rad(L)),Math.cos(rad(L))))/15;RA=((RA%24)+24)%24;const decl=deg(Math.asin(Math.sin(rad(e))*Math.sin(rad(L))));let eqt=((q/15-RA)%24+24)%24;if(eqt>12)eqt-=24;return{decl,eqt}}
export function prayerTimes(y,m,d,lat,lng,tz){
  const jd=julian(y,m,d)-lng/(15*24);const {decl,eqt}=sunPos(jd+0.5);const dh=12+tz-lng/15-eqt;
  const T=a=>{const c=(-Math.sin(rad(a))-Math.sin(rad(lat))*Math.sin(rad(decl)))/(Math.cos(rad(lat))*Math.cos(rad(decl)));return deg(Math.acos(Math.max(-1,Math.min(1,c))))/15};
  const asrA=-deg(Math.atan(1/(1+Math.tan(rad(Math.abs(lat-decl))))));
  const h={imsak:dh-T(18),gunes:dh-T(0.833)-7/60,ogle:dh+5/60,ikindi:dh+T(asrA)+4/60,aksam:dh+T(0.833)+7/60,yatsi:dh+T(17)+1/60};
  for(const k in h)h[k]=Math.round(h[k]*60);return h;
}
export const hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
export function left(m){m=Math.max(0,Math.ceil(m));const h=Math.floor(m/60),mm=m%60;return h?`${h} sa ${mm} dk`:`${mm} dk`}
export function tzNow(tz){const d=new Date(Date.now()+tz*3600e3);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),min:d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60}}
export const ymd=(y,m,d)=>`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
export const parseYmd=s=>{const[a,b,c]=s.split("-").map(Number);return Date.UTC(a,b-1,c)};
export const addDays=(s,n)=>{const t=new Date(parseYmd(s)+n*864e5);return ymd(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())};
export const diff=(a,b)=>Math.round((parseYmd(b)-parseYmd(a))/864e5);
export const fmtCount=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),mm=m%60;return h?`${h} sa ${mm} dk`:`${mm} dk`};
