// Günün atmosferi: kişinin konumundaki GERÇEK namaz vakitlerine göre dönem (saatlere göre değil).
// Dönemler: sabah (imsak→güneş), kuşluk (güneş→öğle), öğle, ikindi, akşam, yatsı (yatsı→ertesi imsak; gece yarısından sonra da).
// DOM'a dokunmaz; testli. Renkler styles.css > "Vakte göre atmosfer".
export const PERIODS=["sabah","kusluk","ogle","ikindi","aksam","yatsi"];
export const PERIOD_NAMES={sabah:"Sabah",kusluk:"Kuşluk",ogle:"Öğle",ikindi:"İkindi",aksam:"Akşam",yatsi:"Yatsı"};

/**
 * T: bugünün vakit dakikaları {imsak,gunes,ogle,ikindi,aksam,yatsi}, m: şu anki yerel dakika (0–1439).
 * Dönüş: {k, from, to, progress (0–1)}. Gece yarısından imsaka kadar yatsı sayılır (dünkü yatsı süregelir).
 */
export function periodAt(T,m){
  const b=[["sabah",T.imsak,T.gunes],["kusluk",T.gunes,T.ogle],["ogle",T.ogle,T.ikindi],["ikindi",T.ikindi,T.aksam],["aksam",T.aksam,T.yatsi]];
  for(const [k,a,z] of b)if(m>=a&&m<z)return{k,from:a,to:z,progress:(m-a)/(z-a)};
  // yatsı: akşam bitince ertesi imsaka kadar; ya da gece yarısından sonra bugünün imsakına kadar
  if(m>=T.yatsi){const to=1440+T.imsak;return{k:"yatsi",from:T.yatsi,to,progress:(m-T.yatsi)/(to-T.yatsi)}}
  const from=T.yatsi-1440;return{k:"yatsi",from,to:T.imsak,progress:(m-from)/(T.imsak-from)};
}
/** Sonraki dönem değişimine kaç dakika var (zamanlayıcı için). */
export const minutesToNext=(T,m)=>{const p=periodAt(T,m);return Math.max(1,Math.ceil(p.to-m))};
