import {describe,it,expect} from "vitest";
import {toCloud,fromCloud,chooseOnAttach,LOCAL_ONLY} from "../src/cloud/merge.js";

describe("hesaba yazılan durum",()=>{
  it("cihaza özel alanlar hesaba gitmez",()=>{
    const o=JSON.parse(toCloud({name:"Ayşe",tab:"profil",z:1.15,installHide:"2026-11-01",_rev:1,log:{"2026-10-30":{aksam:"v"}},pauses:[["2026-10-01","2026-10-05"]]}));
    for(const k of LOCAL_ONLY)expect(o).not.toHaveProperty(k);
    expect(o.log).toEqual({"2026-10-30":{aksam:"v"}});expect(o.pauses).toEqual([["2026-10-01","2026-10-05"]]);
  });
  it("hesaptan gelen durum cihaza özel alanları korur",()=>{
    const S={name:"eski",tab:"yol",z:1.15};
    const o=fromCloud(toCloud({name:"Ayşe",tab:"bugun",z:1}),S);
    expect(o).toEqual({name:"Ayşe",tab:"yol",z:1.15});
  });
  it("cihazda olmayan yerel alan hesaptakiyle gelmez",()=>{expect(fromCloud(JSON.stringify({name:"A",tab:"x"}),{})).toEqual({name:"A"})});
});

describe("hesaba ilk bağlanma",()=>{
  const local={started:true},remote={started:true};
  it("hesapta veri yoksa cihazdaki yazılır, cihazdaki başkasınınsa boş başlanır",()=>{
    expect(chooseOnAttach(local,null,true)).toBe("push");expect(chooseOnAttach(local,null,false)).toBe("fresh");
  });
  it("hesapta veri varsa o alınır (yeni telefon)",()=>{expect(chooseOnAttach({started:false},remote,true)).toBe("pull")});
  it("kurulumu bu cihazda bitmiş, hesapta bitmemişse cihazdaki yazılır",()=>{expect(chooseOnAttach(local,{started:false},true)).toBe("push")});
  it("gönderilmemiş değişiklik varsa cihazdaki öncelikli",()=>{
    expect(chooseOnAttach(local,remote,true,true)).toBe("push");expect(chooseOnAttach(local,remote,true,false)).toBe("pull");
    expect(chooseOnAttach(local,remote,false,true)).toBe("pull");
  });
});
