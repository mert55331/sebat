// Hesap akışı uçtan uca: npm run test:e2e (Firebase emülatörü ve Playwright gerekir).
// İki ayrı "telefon" (tarayıcı bağlamı) ile: giriş linki, ilk yükleme, cihazlar arası eşitleme,
// internetsiz kullanım, link başka tarayıcıda açılınca e-posta sorma ve çıkış.
import {build,preview} from "vite";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
// Playwright proje bağımlılığı değil (bkz. README); require ile global kurulumu da bulunur.
const {chromium,devices}=createRequire(import.meta.url)("playwright");

const PROJECT="demo-sebat",AUTH="http://127.0.0.1:9099",FS="http://127.0.0.1:8080",EMAIL="ayse@ornek.com";
const log=(...a)=>console.log("•",...a);

await build({mode:"e2e",logLevel:"warn",build:{outDir:"dist-e2e",emptyOutDir:true}}); // canlı dist/ bozulmasın
const server=await preview({preview:{port:4174,strictPort:true},build:{outDir:"dist-e2e"},logLevel:"warn"});
const URL="http://localhost:4174/";
const b=await chromium.launch();

async function lastLink(email){
  const r=await (await fetch(`${AUTH}/emulator/v1/projects/${PROJECT}/oobCodes`)).json();
  const c=r.oobCodes.filter(x=>x.email===email&&x.requestType==="EMAIL_SIGNIN").at(-1);assert.ok(c,"giriş linki gönderilmedi");
  // Gerçek Firebase de linki continueUrl'e bu parametrelerle yönlendirir.
  return `${URL}?mode=signIn&oobCode=${c.oobCode}&apiKey=demo-key&lang=tr`;
}
async function cloudState(uid){
  const r=await fetch(`${FS}/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}/data/state`,{headers:{Authorization:"Bearer owner"}});
  if(r.status!==200)return null;return JSON.parse((await r.json()).fields.json.stringValue)}
async function phone(){const ctx=await b.newContext({...devices["Pixel 7"]});const p=await ctx.newPage();p.setDefaultTimeout(15000);
  p.on("pageerror",e=>console.log("  SAYFA HATASI:",e.message));p.on("dialog",d=>d.accept());await p.goto(URL);return p}
const ls=(p,k="sebat-v10")=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
const until=async(f,ms=10000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return;await new Promise(r=>setTimeout(r,200))}throw new Error("zaman aşımı: "+f)};
const click=(p,s)=>p.locator(s).first().click();

try{
  // 1) Telefon A: erişim kodu → giriş ekranı → link → kurulum
  const A=await phone();
  // Satın alma artık sunucuda doğrulanıyor; bu test hesabı (Firebase) akışını sınadığı için aktivasyon cevabı taklit edilir.
  await A.route("**/api/access?a=claim",r=>r.fulfill({contentType:"application/json",body:JSON.stringify({ok:true,token:"test.lic"})}));
  await A.route("**/api/sync?a=get",r=>r.fulfill({contentType:"application/json",body:JSON.stringify({ok:true,json:null})}));
  await click(A,"#has");await click(A,"#ac");await A.fill("#acd","TEST-TEST-TEST");await click(A,"#acg");
  await A.waitForSelector("#em");log("aktivasyon kodundan sonra giriş ekranı açıldı");
  await A.fill("#em","yanlis@");await click(A,"#go");assert.match(await A.textContent("#er"),/Geçerli/);
  await A.fill("#em",EMAIL);await click(A,"#go");await A.waitForSelector("text=E-postanı kontrol et");log("link gönderildi ekranı");
  await A.goto(await lastLink(EMAIL));
  await A.waitForSelector("#nm");log("linkle giriş yapıldı, kurulum başladı");
  assert.equal(new globalThis.URL(A.url()).search,"","adres çubuğundaki link temizlenmeli");
  const uid=(await ls(A,"sebat-owner")).uid;
  await A.fill("#nm","Ayşe");await A.check("#rz");await click(A,"#go");await click(A,'[data-g="k"]');await click(A,"#go");await A.selectOption("#ct","İstanbul");await click(A,"#cy");
  await click(A,'[data-kn="evet"]');await click(A,"#go");await click(A,'[data-pr="aksam"]');await click(A,"#go");
  await click(A,'[data-rt="is"]');await click(A,"#go");await click(A,'[data-wk="6"]');await click(A,"#go");await click(A,'[data-br="unut"]');await click(A,"#go");
  await click(A,"[data-wy]");await click(A,"#go");await click(A,"[data-ba]");await click(A,"#go");await A.waitForSelector("text=Planımı başlat");await click(A,"#go");
  await A.waitForSelector(".top2");
  await until(async()=>(await cloudState(uid))?.started===true);
  const c1=await cloudState(uid);assert.equal(c1.name,"Ayşe");assert.equal(c1.paid,true);assert.ok(!("tab" in c1),"cihaza özel alan hesaba gitmemeli");
  log("kurulum hesaba yazıldı:",c1.name,c1.city.name,c1.habits.map(h=>h.k).join(","));

  // 2) Telefon B: satış sayfasından "Giriş yap" → aynı ilerleme
  const B=await phone();
  await click(B,"#lgn");await B.fill("#em",EMAIL);await click(B,"#go");await B.waitForSelector("text=E-postanı kontrol et");
  await B.goto(await lastLink(EMAIL));await B.waitForSelector(".top2");
  assert.match(await B.textContent(".top2 b"),/Ayşe/);log("ikinci telefonda kaldığı yerden açıldı (erişim kodu girmeden)");

  // 3) Canlı eşitleme: B'de değişiklik → A'ya gelir
  await click(B,'[data-tab="profil"]');await B.fill("#why","Yeni nedenim");await B.locator("#why").blur();
  await until(async()=>(await ls(A)).why==="Yeni nedenim");log("B'deki değişiklik A'ya canlı geldi");
  await click(A,'[data-tab="profil"]');assert.equal(await A.inputValue("#why"),"Yeni nedenim");

  // 4) İnternetsiz: A çevrimdışı değişiklik yapar, yeniden açılır, sonra bağlanınca B'ye ulaşır
  await A.context().setOffline(true);
  await click(A,'[data-br="sabah"]');assert.ok((await ls(A)).barriers.includes("sabah"));
  await A.reload();await A.waitForSelector(".phero");log("internetsiz yeniden açıldı");
  assert.ok((await ls(A)).barriers.includes("sabah"),"çevrimdışı değişiklik kaybolmamalı");
  await A.context().setOffline(false);
  await until(async()=>(await cloudState(uid))?.barriers?.includes("sabah"),20000);
  await until(async()=>(await ls(B)).barriers.includes("sabah"),20000);log("çevrimdışı değişiklik bağlanınca hesaba ve B'ye ulaştı");

  // 5) Link başka tarayıcıda açılırsa e-posta sorulur
  await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=demo-key`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestType:"EMAIL_SIGNIN",email:EMAIL,continueUrl:URL})});
  const C=await phone();await C.goto(await lastLink(EMAIL));
  await C.waitForSelector("text=Girişi tamamla");
  await C.fill("#em","baska@ornek.com");await click(C,"#go");await C.waitForSelector("text=eşleşmiyor");log("yanlış e-postada uyarı verdi");
  await C.fill("#em",EMAIL);await click(C,"#go");await C.waitForSelector(".top2");log("doğru e-postayla giriş tamamlandı");

  // 6) iPhone ana ekran uygulaması: link Safari'de açılır, kullanıcı linki kopyalayıp uygulamaya yapıştırır
  const ictx=await b.newContext({...devices["iPhone 13"]});await ictx.addInitScript(()=>Object.defineProperty(navigator,"standalone",{get:()=>true}));
  const D=await ictx.newPage();D.setDefaultTimeout(15000);await D.goto(URL);
  await click(D,"#lgn");await D.fill("#em",EMAIL);await click(D,"#go");await D.waitForSelector("#pl");
  await D.fill("#pl","https://baska.site/link");await click(D,"#pg");await D.waitForSelector("text=giriş linki değil");
  await D.fill("#pl",await lastLink(EMAIL));await click(D,"#pg");await D.waitForSelector(".top2");log("iPhone ana ekranda yapıştırılan linkle giriş yapıldı");

  // 7) Çıkış: cihaz verisi silinir, hesapta kalır
  await click(B,'[data-tab="profil"]');await click(B,"#lo");await B.waitForSelector(".land");
  assert.equal(await ls(B),null);assert.equal(await ls(B,"sebat-owner"),null);
  assert.equal((await cloudState(uid)).name,"Ayşe");log("çıkışta cihaz temizlendi, hesap verisi duruyor");

  // 8) Verilerimi sil: hesaptaki ilerleme ve profil silinir, cihaz temizlenir
  D.on("dialog",d=>d.accept());
  await click(D,'[data-tab="profil"]');await click(D,"#del");await D.waitForSelector(".land");
  assert.equal(await ls(D),null);await until(async()=>(await cloudState(uid))===null);log("verilerimi sil: hesap verisi ve cihaz temizlendi");

  console.log("\nHESAP AKIŞI: TÜM KONTROLLER GEÇTİ");
}catch(e){console.error("\nBAŞARISIZ:",e.message);process.exitCode=1}
finally{await b.close();await new Promise(r=>server.httpServer.close(r))}
