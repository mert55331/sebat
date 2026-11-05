import {describe,it,expect} from "vitest";
import {makeStatsApi} from "../netlify/lib/stats-core.mjs";

const mem=()=>{const m=new Map();return{get:async k=>m.get(k)??null,set:async(k,v)=>{m.set(k,v)},list:async()=>({blobs:[...m.keys()].map(key=>({key}))}),m}};
const post=b=>new Request("https://x/s",{method:"POST",body:JSON.stringify(b)});
describe("stats",()=>{
  it("bilinen olayları günlük sayar, bilinmeyeni reddeder",async()=>{const store=mem(),api=makeStatsApi({store,key:"k",now:()=>Date.UTC(2026,10,5,10)});
    expect((await api(post({e:"landing"}))).status).toBe(200);await api(post({e:"landing"}));
    expect((await api(post({e:"aksam_kildi"}))).status).toBe(400);
    expect(store.m.get("2026-11-05/landing")).toBe("2");});
  it("okuma anahtar ister",async()=>{const store=mem(),api=makeStatsApi({store,key:"k",now:()=>Date.UTC(2026,10,5,10)});await api(post({e:"plan_start"}));
    expect((await api(new Request("https://x/s?key=yanlis"))).status).toBe(401);
    const j=await (await api(new Request("https://x/s?key=k"))).json();expect(j.days[0]).toEqual({day:"2026-11-05",plan_start:1});
    expect((await api(new Request("https://x/s"))).status).toBe(401);});
});
