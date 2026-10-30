// Cihaz/tarayıcı algılama: "Ana ekrana ekle" yönlendirmesinin hangi talimatı göstereceğine karar verir.
// Saf fonksiyon; tarayıcı bilgileri parametre olarak gelir ki test edilebilsin.

/**
 * @param {string} ua navigator.userAgent
 * @param {{standalone?:boolean, platform?:string, maxTouchPoints?:number}} nav
 * @returns {{os:"ios"|"android"|"other", browser:string, inApp:boolean, standalone:boolean}}
 */
export function detectEnv(ua,nav={}){
  ua=ua||"";
  // iPadOS 13+ masaüstü Safari gibi görünür; dokunmatik Mac yoktur.
  const ios=/iPhone|iPad|iPod/.test(ua)||(nav.platform==="MacIntel"&&(nav.maxTouchPoints||0)>1);
  const android=!ios&&/Android/.test(ua);
  // Uygulama içi tarayıcılar (reklam trafiğinin çoğu buradan gelir) ana ekrana ekleyemez.
  const inApp=/FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|Snapchat|Twitter|LinkedInApp|; wv\)/.test(ua);
  let browser="other";
  if(ios)browser=/CriOS/.test(ua)?"chrome":/FxiOS/.test(ua)?"firefox":/EdgiOS/.test(ua)?"edge":/Safari\//.test(ua)&&!inApp?"safari":"other";
  else if(/SamsungBrowser/.test(ua))browser="samsung";
  else if(/Firefox\//.test(ua))browser="firefox";
  else if(/Edg(A)?\//.test(ua))browser="edge";
  else if(/Chrome\//.test(ua))browser="chrome";
  return{os:ios?"ios":android?"android":"other",browser,inApp,standalone:!!nav.standalone};
}
