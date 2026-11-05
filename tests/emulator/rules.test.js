// Firestore güvenlik kuralları. Emülatör gerekir: npm run test:emulator
import {describe,it,beforeAll,afterAll,beforeEach} from "vitest";
import {readFileSync} from "node:fs";
import {initializeTestEnvironment,assertSucceeds,assertFails} from "@firebase/rules-unit-testing";
import {doc,getDoc,setDoc,updateDoc,deleteDoc,serverTimestamp} from "firebase/firestore";

let env;
beforeAll(async()=>{env=await initializeTestEnvironment({projectId:"demo-sebat",firestore:{rules:readFileSync("firestore.rules","utf8"),host:"127.0.0.1",port:8080}})});
afterAll(()=>env?.cleanup());
beforeEach(()=>env.clearFirestore());

const ayse=()=>env.authenticatedContext("ayse",{email:"ayse@ornek.com"}).firestore();
const mehmet=()=>env.authenticatedContext("mehmet",{email:"mehmet@ornek.com"}).firestore();
const anon=()=>env.unauthenticatedContext().firestore();
const state=(db,uid="ayse")=>doc(db,"users",uid,"data","state");
const good={v:1,json:'{"name":"Ayşe"}',updatedAt:serverTimestamp()};

describe("durum belgesi",()=>{
  it("sahibi yazar ve okur",async()=>{await assertSucceeds(setDoc(state(ayse()),good));await assertSucceeds(getDoc(state(ayse())))});
  it("başkası ve girişsiz kullanıcı okuyamaz, yazamaz",async()=>{
    await setDoc(state(ayse()),good);
    await assertFails(getDoc(state(mehmet())));await assertFails(setDoc(state(mehmet()),good));
    await assertFails(getDoc(state(anon())));await assertFails(setDoc(state(anon()),good));
  });
  it("beklenmeyen alan ya da metin olmayan json reddedilir",async()=>{
    await assertFails(setDoc(state(ayse()),{...good,paid:true}));
    await assertFails(setDoc(state(ayse()),{...good,json:{name:"x"}}));
    await assertFails(setDoc(state(ayse()),{...good,updatedAt:new Date(0)}));
    await assertFails(setDoc(state(ayse()),{...good,json:"x".repeat(900001)}));
  });
});

describe("profil belgesi",()=>{
  const profile=(db,uid="ayse")=>doc(db,"users",uid);
  it("ilk girişte e-posta ve zamanla oluşturulur",async()=>{await assertSucceeds(setDoc(profile(ayse()),{email:"ayse@ornek.com",createdAt:serverTimestamp()}))});
  it("başka e-posta, fazladan alan (ör. paid) ya da başkasının profili reddedilir",async()=>{
    await assertFails(setDoc(profile(ayse()),{email:"baska@ornek.com",createdAt:serverTimestamp()}));
    await assertFails(setDoc(profile(ayse()),{email:"ayse@ornek.com",createdAt:serverTimestamp(),paid:true}));
    await assertFails(setDoc(profile(mehmet(),"ayse"),{email:"mehmet@ornek.com",createdAt:serverTimestamp()}));
  });
  it("oluşturulduktan sonra istemci değiştiremez; okuyabilir; yalnız kendi hesabını silebilir",async()=>{
    await setDoc(profile(ayse()),{email:"ayse@ornek.com",createdAt:serverTimestamp()});
    await assertFails(updateDoc(profile(ayse()),{paid:true}));
    await assertSucceeds(getDoc(profile(ayse())));await assertFails(getDoc(profile(mehmet(),"ayse")));
    await assertFails(deleteDoc(profile(mehmet(),"ayse")));await assertSucceeds(deleteDoc(profile(ayse())));
  });
});
