// Firebase ayarları .env dosyasından gelir (bkz. .env.example). Ayar yoksa uygulama yalnız cihazda çalışır.
const E=import.meta.env;
export const firebaseConfig={
  apiKey:E.VITE_FIREBASE_API_KEY,
  authDomain:E.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:E.VITE_FIREBASE_PROJECT_ID,
  storageBucket:E.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId:E.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:E.VITE_FIREBASE_APP_ID
};
export const cloudEnabled=!!(firebaseConfig.apiKey&&firebaseConfig.projectId);
/** Yerel Firebase emülatörü (geliştirme ve testler için): VITE_FIREBASE_EMULATOR=1 */
export const useEmulator=E.VITE_FIREBASE_EMULATOR==="1";
