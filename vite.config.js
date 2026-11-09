import {defineConfig} from "vite";
import {VitePWA} from "vite-plugin-pwa";
import {execSync} from "node:child_process";

// Sürüm: Netlify'da COMMIT_REF, yerelde git; Profil'in altında gösterilir (telefondaki sürümü anlamak için).
const sha=(process.env.COMMIT_REF||(()=>{try{return execSync("git rev-parse HEAD").toString()}catch(e){return"yerel"}})()).trim().slice(0,7);
const stamp=new Date().toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});

export default defineConfig({
  define:{__APP_VERSION__:JSON.stringify(`${stamp} · ${sha}`)},
  plugins:[VitePWA({
    // Yeni sürüm kendiliğinden kurulmaz; ui/pwa.js kullanıcı uygulamadan çıkınca etkinleştirir.
    registerType:"prompt",
    injectRegister:false,
    includeAssets:["icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon.svg"],
    manifest:{
      id:"/",
      name:"Sebat – namaz koçu",
      short_name:"Sebat",
      description:"66 günde namaza başla, alışkanlık hâline getir.",
      lang:"tr",
      dir:"ltr",
      start_url:"/",
      scope:"/",
      display:"standalone",
      orientation:"portrait",
      background_color:"#F4F7FF",
      theme_color:"#F4F7FF",
      categories:["lifestyle","education"],
      icons:[
        {src:"icons/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
        {src:"icons/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
        {src:"icons/maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}
      ]
    },
    workbox:{
      // Uygulama kabuğu, yazı tipleri ve ikonlar önbellekte: internet olmadan tamamen açılır.
      // Ses dosyaları servis çalışanından geçirilmez: iPhone Safari ses için parça parça (Range) istek atar,
      // önbellekten tam yanıt gelince çalmayabiliyor. Sesler ui/sound.js içinde ayrıca önbelleğe alınır.
      globPatterns:["**/*.{js,css,html,woff2,png,svg}"],
      globIgnores:["**/viewer3d-*.js","**/node_modules/**"],   // 3D kodu yalnız model varsa, gerektiğinde indirilir
      navigateFallback:"index.html",
      // Netlify fonksiyonları (bildirim aboneliği) uygulama kabuğuna yönlendirilmez
      navigateFallbackDenylist:[/^\/\.netlify\//,/^\/api\//,/^\/odeme-sonuc/],
      // Bildirimleri gösteren kod (public/push-sw.js)
      importScripts:["push-sw.js"],
      cleanupOutdatedCaches:true
    }
  })],
  build:{chunkSizeWarningLimit:700},
  test:{environment:"node",include:["tests/**/*.test.js"],exclude:process.env.FIRESTORE_EMULATOR_HOST?[]:["tests/emulator/**"]}
});
