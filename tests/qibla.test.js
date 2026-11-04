import {describe,it,expect} from "vitest";
import {qiblaBearing,dirName,KAABA} from "../src/lib/qibla.js";

// Bağımsız kontrol: küre üzerinde vektörlerle başlangıç açısı (doğu/kuzey bileşenleri).
function bearingByVectors(lat,lng){const r=Math.PI/180,v=(la,lo)=>[Math.cos(la*r)*Math.cos(lo*r),Math.cos(la*r)*Math.sin(lo*r),Math.sin(la*r)];
  const q=v(KAABA.lat,KAABA.lng),east=[-Math.sin(lng*r),Math.cos(lng*r),0],north=[-Math.sin(lat*r)*Math.cos(lng*r),-Math.sin(lat*r)*Math.sin(lng*r),Math.cos(lat*r)];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];return(Math.atan2(dot(q,east),dot(q,north))*180/Math.PI+360)%360}

describe("kıble",()=>{
  it("İstanbul için bilinen açı (~151.6°)",()=>{expect(qiblaBearing(41.0082,28.9784)).toBeCloseTo(151.6,0)});
  it.each([["Ankara",39.9334,32.8597],["Van",38.4891,43.4089],["Edirne",41.6771,26.5557],["Londra",51.5074,-0.1278],["Cakarta",-6.2088,106.8456]])("%s: bağımsız yöntemle aynı",(_,lat,lng)=>{
    expect(qiblaBearing(lat,lng)).toBeCloseTo(bearingByVectors(lat,lng),6);
  });
  it("Türkiye'den kıble güneydoğu–güney arasında",()=>{
    for(const [lat,lng] of [[41.68,26.56],[39.93,32.86],[38.49,43.41],[36.2,36.16]]){const b=qiblaBearing(lat,lng);expect(b).toBeGreaterThan(130);expect(b).toBeLessThan(200)}
  });
  it("yön adları",()=>{
    expect(dirName(0)).toBe("kuzey");expect(dirName(152)).toBe("güneydoğu");expect(dirName(190)).toBe("güney");expect(dirName(359)).toBe("kuzey");
  });
});

import {km,nearestCity} from "../src/lib/geo.js";
describe("konum",()=>{
  it("km: İstanbul–Ankara ~350 km",()=>{expect(km(41.0082,28.9784,39.9334,32.8597)).toBeGreaterThan(340);expect(km(41.0082,28.9784,39.9334,32.8597)).toBeLessThan(360)});
  it("en yakın şehir",()=>{const n=nearestCity(41.03,29.1);expect(n.name).toBe("İstanbul");expect(n.d).toBeLessThan(15);expect(nearestCity(38.42,27.14).name).toBe("İzmir")});
});
