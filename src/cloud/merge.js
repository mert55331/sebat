// Cihaz durumu ile hesaptaki durumu birleştirme kuralları. Saf fonksiyonlar; Firebase'e bağımlı değil.

/** Yalnız bu cihaza ait alanlar: hesaba yazılmaz, hesaptan gelen durum bunları ezmez. */
export const LOCAL_ONLY=["tab","_rev","installHide","z","theme","voice","sound","zikrVoice","push","pushHide","lic","admin","cookie","backup","pay"];

export function toCloud(S){const o={};for(const k of Object.keys(S))if(!LOCAL_ONLY.includes(k))o[k]=S[k];return JSON.stringify(o)}
export function fromCloud(json,S){const o=JSON.parse(json);for(const k of LOCAL_ONLY)if(k in S)o[k]=S[k];else delete o[k];return o}

/**
 * Bir hesaba ilk bağlanırken hangi durumun geçerli olacağına karar verir.
 * @param {object} local cihazdaki durum
 * @param {object|null} remote hesaptaki durum (yoksa null)
 * @param {boolean} localIsOurs cihazdaki durum bu hesaba mı ait (ya da kimseye ait değil mi)
 * @param {boolean} unsent bu cihazda hesaba henüz gönderilmemiş değişiklik var mı
 * @returns {"push"|"pull"|"fresh"} push: cihazdakini hesaba yaz, pull: hesaptakini al, fresh: boş başla ve yaz
 */
export function chooseOnAttach(local,remote,localIsOurs,unsent=false){
  if(!remote)return localIsOurs?"push":"fresh";
  if(localIsOurs&&unsent)return "push";
  // Hesapta henüz kurulum bitmemiş ama bu cihazda bitmişse cihazdaki daha ileride demektir.
  if(localIsOurs&&local.started&&!remote.started)return "push";
  return "pull";
}
