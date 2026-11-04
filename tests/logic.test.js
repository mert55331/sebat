import {describe,it,expect,beforeEach,afterEach,vi} from "vitest";
import {S,replaceState,fresh0} from "../src/state/store.js";
import * as L from "../src/state/logic.js";

const IST={name:"İstanbul",lat:41.0082,lng:28.9784,tz:3};
// İstanbul saatiyle "YYYY-AA-GG SS:DD" anını sabitler (Türkiye UTC+3).
const at=s=>vi.setSystemTime(new Date(s.replace(" ","T")+":00+03:00"));
function start(over={}){replaceState({...fresh0(),paid:true,started:true,city:IST,start:"2026-10-30",startMin:0,mode:"habit",lastCheck:"2026-10-30",habits:[{k:"aksam",from:"2026-10-30"}],...over})}

beforeEach(()=>{vi.useFakeTimers();at("2026-10-30 15:00");start()});
afterEach(()=>vi.useRealTimers());

describe("gün ve vakit durumu",()=>{
  it("today ve dayNo şehir saatine göre",()=>{
    expect(L.today()).toBe("2026-10-30");expect(L.dayNo()).toBe(1);
    at("2026-11-01 00:30");expect(L.today()).toBe("2026-11-01");expect(L.dayNo()).toBe(3);
  });
  it("stat vakit girmeden / içinde / geçmiş",()=>{
    const W=L.win(),m=L.now().min; // 15:00 → öğle vakti, ikindi 15:42'de
    expect(L.stat("ogle",W,m)).toBe("cur");expect(L.stat("ikindi",W,m)).toBe("wait");expect(L.stat("sabah",W,m)).toBe("past");
  });
  it("yatsı ertesi günün imsakına kadar sürer",()=>{
    const W=L.win();expect(W.yatsi[1]).toBeGreaterThan(1440);expect(W.yatsi[1]-1440).toBe(L.timesFor("2026-10-31").imsak);
  });
  it("habitOn eklenme tarihinden itibaren geçerli",()=>{
    S.habits.push({k:"yatsi",from:"2026-11-02"});
    expect(L.habitOn("yatsi","2026-11-01")).toBe(false);expect(L.habitOn("yatsi","2026-11-02")).toBe(true);
    expect(L.habitKeys("2026-11-03")).toEqual(["aksam","yatsi"]);
  });
});

describe("kaza listesi",()=>{
  it("vakti henüz çıkmamış alışkanlık kaza sayılmaz",()=>{at("2026-10-30 18:30");expect(L.kazaList()).toEqual([])});
  it("geçen günün kılınmamış vakti kazadır, kılınan değildir",()=>{
    at("2026-11-01 12:00");L.lg("2026-10-30").aksam="v";
    expect(L.kazaList()).toEqual([["2026-10-31","aksam"]]);
  });
  it("başlamadan önce çıkmış vakit kaza sayılmaz",()=>{
    start({habits:[{k:"ogle",from:"2026-10-30"}],startMin:16*60});at("2026-10-30 17:00");
    expect(L.kazaList()).toEqual([]);
    start({habits:[{k:"ogle",from:"2026-10-30"}],startMin:14*60});at("2026-10-30 17:00");
    expect(L.kazaList()).toEqual([["2026-10-30","ogle"]]);
  });
  it("dünün yatsısı imsaka kadar kaza sayılmaz",()=>{
    S.habits=[{k:"yatsi",from:"2026-10-30"}];at("2026-10-31 03:00");expect(L.kazaList()).toEqual([]);
    at("2026-10-31 09:00");expect(L.kazaList()).toEqual([["2026-10-30","yatsi"]]);
  });
  it("özel gün modundaki günler atlanır",()=>{
    at("2026-11-03 12:00");S.pauses=[["2026-10-31","2026-11-01"]];
    expect(L.kazaList().map(x=>x[0])).toEqual(["2026-10-30","2026-11-02"]);
    S.pauseFrom="2026-10-30";expect(L.kazaList()).toEqual([]);expect(L.paused("2026-11-03")).toBe(true);
  });
});

describe("işaretleme ve kilometre taşları",()=>{
  it("logVakit mesajı tüm vakitler tamamlanınca değişir",()=>{
    S.habits.push({k:"yatsi",from:"2026-10-30"});
    expect(L.logVakit("2026-10-30","aksam","v")).toBe("Akşam kaydedildi. Allah kabul etsin.");
    expect(L.logVakit("2026-10-30","yatsi","v")).toContain("Bugünkü vakitlerin tamam");
    expect(L.logVakit("2026-10-30","yatsi","k")).toBe("Güncellendi.");
    expect(S.log["2026-10-30"]).toEqual({aksam:"v",yatsi:"k"});
  });
  it("checkMiles her taşı bir kez verir",()=>{
    L.logVakit("2026-10-30","aksam","v");
    expect(L.checkMiles().map(m=>m[0])).toEqual(["ilk","tam"]);
    expect(L.checkMiles()).toEqual([]);
    expect(S.miles).toEqual({ilk:"2026-10-30",tam:"2026-10-30"});
  });
});

describe("dersler ve öneriler",()=>{
  it("öğrenme yolunda sıradaki ders ilk bitmemiş derstir",()=>{
    start({mode:"learn",habits:[]});expect(L.nextLesson()[1]).toBe(0);
    S.lessons={0:true,1:true};expect(L.nextLesson()[1]).toBe(2);expect(L.lessonsDone()).toBe(2);
  });
  it("alışkanlık yolunda devam dersleri sunulur",()=>{expect(L.nextLesson()[1]).toBe(14)});
  it("sıradaki vakit önerisi akşam → yatsı → öğle → ikindi → sabah",()=>{
    expect(L.nextSug()).toBe("yatsi");S.habits.push({k:"yatsi",from:"x"});expect(L.nextSug()).toBe("ogle");
    S.habits=["aksam","yatsi","ogle","ikindi","sabah"].map(k=>({k,from:"x"}));expect(L.nextSug()).toBeUndefined();
  });
  it("lastWeekCount bugünü saymaz, son 7 güne bakar",()=>{
    at("2026-11-08 12:00");for(const d of ["2026-10-31","2026-11-01","2026-11-07","2026-11-08"])L.lg(d).aksam="v";
    expect(L.lastWeekCount("aksam")).toBe(2);
  });
  it("topMissReason en sık sebebi bulur",()=>{
    expect(L.topMissReason()).toBeUndefined();
    S.miss={"2026-10-30":{aksam:"uyku"},"2026-10-31":{aksam:"yorgun",yatsi:"uyku"}};expect(L.topMissReason()).toEqual(["uyku",2]);
  });
});
