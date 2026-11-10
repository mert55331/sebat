// Uygulama durumu. Cihazda (localStorage) önbellek olarak tutulur; giriş yapılmışsa cloud/sync.js hesaba da yazar.
// S tek bir nesnedir ve hiç yeniden atanmaz: modüller aynı referansı paylaşır, sıfırlama yerinde yapılır.
import {CONFIG} from "../config.js";

export const KEY="sebat-v10";
export const fresh0=()=>({paid:CONFIG.FREE_MODE,obk:"giris",routine:"",wake:"",started:false,name:"",gender:"",level:"",city:null,start:null,habits:[],plans:{},log:{},pauses:[],pauseFrom:null,lessons:{},lessonDay:{},mode:null,know:null,checks:[],barriers:[],why:"",prays:[],miss:{},miles:{},memo:{},notif:{on:true,before:15},buddy:"",zikr:0,lastCheck:null,tab:"bugun",lockOff:false,z:1,pick:[]});

function load(){try{const r=localStorage.getItem(KEY);if(r)return Object.assign(fresh0(),JSON.parse(r))}catch(e){}return fresh0()}
export const S=load();
const listeners=new Set();
/** Her kayıttan sonra çağrılacak dinleyici ekler (bulut eşitleme için); kaldırma fonksiyonu döndürür. */
export const onSave=f=>{listeners.add(f);return()=>listeners.delete(f)};
export function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}listeners.forEach(f=>f())}
/** Durumu verilen değerlerle (varsayılan: boş durum) yerinde değiştirir. */
export function replaceState(next=fresh0()){for(const k of Object.keys(S))delete S[k];Object.assign(S,next)}
