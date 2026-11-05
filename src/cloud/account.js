// Firebase: e-posta linkiyle giriş ve durumun hesapla eşitlenmesi. main.js bu modülü gerektiğinde yükler.
import {initializeApp} from "firebase/app";
import {initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,connectAuthEmulator,onAuthStateChanged,
  sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink,signOut} from "firebase/auth";
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,connectFirestoreEmulator,
  doc,getDoc,setDoc,deleteDoc,onSnapshot,serverTimestamp,waitForPendingWrites,terminate,clearIndexedDbPersistence} from "firebase/firestore";
import {firebaseConfig,useEmulator} from "./config.js";
import {session,setOwner,setSentTo,clearUnsent,hasUnsent} from "./session.js";
import {toCloud,fromCloud,chooseOnAttach} from "./merge.js";
import {S,KEY,fresh0,replaceState,save,onSave} from "../state/store.js";
import {render,toast} from "../ui/dom.js";

const app=initializeApp(firebaseConfig);
const auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
auth.languageCode="tr";
const db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
if(useEmulator){connectAuthEmulator(auth,"http://127.0.0.1:9099",{disableWarnings:true});connectFirestoreEmulator(db,"127.0.0.1",8080)}

const ERR={
  "auth/invalid-email":"Bu e-posta adresi geçerli görünmüyor.",
  "auth/missing-email":"E-postanı yaz.",
  "auth/invalid-action-code":"Bu giriş linki geçersiz ya da daha önce kullanılmış. Yeni bir link iste.",
  "auth/expired-action-code":"Bu giriş linkinin süresi dolmuş. Yeni bir link iste.",
  "auth/network-request-failed":"İnternet bağlantısı yok. Bağlanınca tekrar dene.",
  "auth/too-many-requests":"Çok fazla deneme oldu. Biraz bekleyip tekrar dene.",
  "auth/quota-exceeded":"Şu an link gönderilemiyor. Biraz sonra tekrar dene."
};
const msg=e=>ERR[e?.code]||"Bir sorun oldu. Tekrar dene.";
const cleanUrl=()=>history.replaceState(null,"",location.pathname);
const show=(patch)=>{Object.assign(session,patch);render()};

/* ===== giriş ===== */
export async function sendLink(email){
  email=email.trim().toLowerCase();
  show({stage:"busy",err:""});
  try{
    await sendSignInLinkToEmail(auth,email,{url:location.origin+"/",handleCodeInApp:true});
    setSentTo(email);show({stage:"sent"});
  }catch(e){show({stage:"email",err:msg(e)})}
}
/** Linki tamamlar. url verilmezse adres çubuğundaki link kullanılır (yapıştırılan link için url verilir). */
export async function completeLink(email,url=location.href){
  if(!isSignInWithEmailLink(auth,url)){show({err:"Bu bir Sebat giriş linki değil. Maildeki linkin tamamını kopyala."});return}
  email=(email||session.sentTo||"").trim().toLowerCase();
  if(!email){show({stage:"askEmail",err:""});return}
  show({stage:"busy",err:""});
  try{await signInWithEmailLink(auth,email,url);setSentTo(null);if(url===location.href)cleanUrl()}
  catch(e){
    const again=e.code==="auth/invalid-email"||e.code==="auth/missing-email";
    if(url===location.href&&!again)cleanUrl();
    show({stage:again?"askEmail":session.sentTo?"sent":"email",err:e.code==="auth/invalid-email"?"Bu e-posta, linkin gönderildiği adresle eşleşmiyor.":msg(e)})}
}

/* ===== eşitleme ===== */
let unsub=null,timer=0,offSave=null,lastJson=null;
const stateRef=uid=>doc(db,"users",uid,"data","state");
let seq=0;
function push(uid){clearTimeout(timer);timer=0;const json=toCloud(S);if(json===lastJson)return;lastJson=json;const my=++seq;
  // "Gönderilmedi" işareti ancak sunucu onaylayınca kalkar: sayfa kapanırken yarım kalan yazım bir sonraki açılışta tekrarlanır.
  setDoc(stateRef(uid),{v:1,json,updatedAt:serverTimestamp()}).then(()=>{if(my===seq)clearUnsent()},e=>console.warn("eşitleme",e))}

function attach(user){
  const prev=session.owner,ours=!prev||prev.uid===user.uid,same=!!prev&&prev.uid===user.uid;
  if(!ours){replaceState(fresh0());save()}   // cihazda başka hesabın verisi kalmış
  setOwner({uid:user.uid,email:user.email});
  // Yeni cihazda hesaptaki ilerleme gelene kadar bekletiriz; kendi cihazında anında açılır.
  session.loading=!same;render();
  // Profil belgesi: yalnız e-posta ve oluşturulma zamanı (ödeme bilgisi 4. adımda sunucudan yazılacak).
  const profile=doc(db,"users",user.uid);
  getDoc(profile).then(p=>{if(!p.exists())return setDoc(profile,{email:user.email,createdAt:serverTimestamp()})}).catch(()=>{});
  let first=true;
  unsub=onSnapshot(stateRef(user.uid),{includeMetadataChanges:true},snap=>{
    if(first){
      if(!snap.exists()&&snap.metadata.fromCache)return; // sunucudan cevap bekle
      first=false;
      const remote=snap.exists()?JSON.parse(snap.data().json):null;
      const how=chooseOnAttach(S,remote,ours,same&&hasUnsent()); // açılıştan beri yapılanlar da sayılır
      if(how==="pull"){const paid=S.paid;replaceState(fromCloud(snap.data().json,S));if(paid)S.paid=true;lastJson=snap.data().json;save()}
      else push(user.uid);
      offSave=onSave(()=>{if(!timer)timer=setTimeout(()=>push(user.uid),600)});
      session.loading=false;render();return;
    }
    // Başka cihazdan gelen değişiklik
    if(snap.metadata.hasPendingWrites||!snap.exists())return;const json=snap.data().json;if(json===lastJson)return;
    lastJson=json;replaceState(fromCloud(json,S));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}render();
  },e=>{console.warn("eşitleme",e);session.loading=false;render()});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&timer)push(user.uid)});
}

/** Çıkış: bekleyen yazımları gönderir, cihazdaki tüm hesap verisini siler ve sayfayı yeniler. */
export async function logout(){
  if(timer&&session.owner)push(session.owner.uid);
  await Promise.race([waitForPendingWrites(db),new Promise(r=>setTimeout(r,4000))]).catch(()=>{});
  unsub?.();offSave?.();
  await signOut(auth).catch(()=>{});
  await terminate(db).catch(()=>{});await clearIndexedDbPersistence(db).catch(()=>{});
  setOwner(null);setSentTo(null);clearUnsent();try{localStorage.removeItem(KEY)}catch(e){}
  location.replace("/");
}

/** Hesabı ve buluttaki tüm veriyi siler, sonra cihazı temizler. Oturum eskiyse Firebase yeniden giriş ister. */
export async function deleteAccount(){
  const user=auth.currentUser;if(!user)throw new Error("Oturum bulunamadı. Tekrar giriş yap.");
  unsub?.();offSave?.();clearTimeout(timer);timer=0;
  await deleteDoc(stateRef(user.uid));await deleteDoc(doc(db,"users",user.uid));
  try{await user.delete()}catch(e){
    if(e?.code==="auth/requires-recent-login")throw new Error("Güvenlik için çıkış yapıp tekrar giriş yap, sonra yeniden sil. Verilerin silindi; yalnız hesap kaydı kaldı.");throw e}
  await terminate(db).catch(()=>{});await clearIndexedDbPersistence(db).catch(()=>{});
  setOwner(null);setSentTo(null);clearUnsent();try{localStorage.clear()}catch(e){/* yok */}
  location.replace("/");
}

/* ===== başlatma ===== */
export function start(){
  let known=false;
  onAuthStateChanged(auth,user=>{
    if(user){if(!known){known=true;attach(user)}return}
    // Cihazda giriş kaydı var ama Firebase oturumu yok (iptal edilmiş ya da silinmiş): temizle.
    if(session.owner){toast("Oturumun kapandı, tekrar giriş yap.");logout();return}
    if(isSignInWithEmailLink(auth,location.href))completeLink();
  });
}
