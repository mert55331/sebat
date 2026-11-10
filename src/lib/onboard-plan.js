// Kurulum (onboarding) sırasında cevaplara verilen karşılıklar, canlı plan önizlemesi, plan hazırlama adımları
// ve kalıcı plan özeti. DOM'a dokunmaz; hepsi gerçek plan hesabından (lib/plan.js) türetilir. Ekran: screens/onboard.js
import {ROUTINES,WAKES,planProfile,startVakits,firstVakit,roadmap,routineTip} from "./plan.js";
import {BARRIERS,STRAT,PHASE4,LEARN} from "../content/coach.js";

const VNAME={sabah:"Sabah",ogle:"Öğle",ikindi:"İkindi",aksam:"Akşam",yatsi:"Yatsı"};
const ILE={sabah:"Sabahla",ogle:"Öğleyle",ikindi:"İkindiyle",aksam:"Akşamla",yatsi:"Yatsıyla"};
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" ve "+a.at(-1);
const bName=b=>BARRIERS.find(x=>x[0]===b)?.[1]||"";

/** Hatırlatma tercihleri (S.notif'e yazılır; Profil'den sonra değiştirilebilir). */
export const REMINDS=[
  ["iki","Vakit girince ve çıkmadan önce","Kaçırmamak için iki hatırlatma"],
  ["gir","Sadece vakit girince","Tek, sade bir hatırlatma"],
  ["yok","Şimdilik istemiyorum","Sonra Profil’den açabilirsin"]];
export function applyRemind(a,v){a.remind=v;a.notif={...(a.notif||{}),on:v!=="yok",before:v==="iki"?30:0}}

/** Seçilen her cevaba kısa, kişisel bir karşılık. built: planın o cevapla gerçekten şekillenen kısmı. */
export function reaction(step,a){
  switch(step){
    case "cins":return a.gender?{text:a.gender==="k"?"Anladım. Kılınış farklarını, eğitimdeki figürü ve özel günler için ara verme seçeneğini sana göre ayarlıyorum.":"Anladım. Kılınışı ve eğitimdeki figürü sana göre ayarlıyorum.",built:"Eğitim içeriğin sana göre ayarlandı."}:null;
    case "konum":return a.city?{text:`${a.city.name} için vakitlerini ve kıble yönünü hesaplıyorum; hatırlatmalar bu saatlere göre gelecek.`,built:"Namaz vakitlerin hesaplandı."}:null;
    case "bilgi":return a.know?{
      hayir:{text:"En başından başlayabiliriz. Namazın hareketlerini ve okunuşlarını adım adım öğrenebileceğin bir yol hazırlıyorum: günde yaklaşık 5 dakika.",built:"Öğrenme seviyen belirlendi."},
      biraz:{text:"Hiç sorun değil. Bildiğin yerlerden başlayacağız; bildiğin dersleri hızlıca geçip eksik kaldığın adımlarda durabilirsin.",built:"Öğrenme seviyen belirlendi."},
      evet:{text:"Çok güzel. Senin planında temel eğitimden çok düzenli kılmaya ve alışkanlığını güçlendirmeye odaklanacağız.",built:"Öğrenme seviyen belirlendi."}}[a.know]:null;
    case "vakit":{const p=startVakits(a),n=(a.prays||[]).length;
      return{text:n===0?"Sorun değil, tek vakitle başlayacağız: akşam. Kısa ve günün sonunda olduğu için alışmak en kolayı."
        :n===5?"Maşallah. Amacımız beş vakti kaçırmadan, vaktinde ve huzurla sürdürmek olacak."
        :`${list(p.map(k=>VNAME[k]))} ile başlıyoruz. Bunlar oturdukça sıradaki vakti birlikte ekleyeceğiz.`,built:"Başlangıç vakitlerin seçildi."}}
    case "duzen":{const r={is:"Mesai içinde öğle ve ikindiyi molalarına yerleştireceğiz; uzun bir ara gerekmiyor.",okul:"Öğle ve ikindiyi ders aralarına yerleştireceğiz.",ev:"Evdeyken en kolayı vakit girer girmez kılmak; planını buna göre kuruyorum.",vardiya:"Vakitler geniş; vardiyandaki ilk molada kılmaya göre esnek bir düzen kuruyorum."}[a.routine];
      return r?{text:r,built:"Günlük rutinin planına eklendi."}:null}
    case "uyanis":{if(!a.wake)return null;const late=+a.wake>=8;
      return{text:late?"Geç kalkıyorsan sabahı en sona bırakacağız; zamanı gelince sana uygun bir alarm saati önereceğim.":"Bu saate göre sabah için gerçekçi bir plan hazırlıyorum.",built:"Sabah planın hazırlandı."}}
    case "engel":{const b=a.barriers||[];if(!b.length)return null;
      const m={unut:"Unutmaya karşı her vakti gününün sabit bir anına bağlayacağız.",erte:"Ertelemeye karşı “vakit girince ilk 10 dakika” kuralını koyuyoruz.",bilgi:"Bilmediğin kısımları kısa derslerle tamamlayacağız.",is:"Yoğun günlerde 5 dakikalık bir mola planı olacak.",sabah:"Sabahı zorlamadan, en sona ve adım adım ekleyeceğiz.",abdest:"Abdesti önceden alma alışkanlığı ve rehberi planında olacak.",motiv:"Zor günlerde kendi nedenini hatırlatıp ilerlemeni göstereceğiz."};
      return{text:b.length===1?m[b[0]]:`${b.length} zorluk için ayrı ayrı yol hazırlıyorum. ${m[b[0]]}`,built:"Zorlandığın yerler için destek hazırlandı."}}
    case "hatir":return a.remind?{text:{iki:"Bildirimleri açtığında vakit girince bir kez, vakit çıkmadan 30 dakika önce bir kez daha hatırlatacağım.",gir:"Bildirimleri açtığında vakit girince tek bir hatırlatma gelecek; fazlası olmayacak.",yok:"Tamam, hatırlatma göndermeyeceğim. İstersen sonra Profil’den açabilirsin."}[a.remind],built:"Hatırlatıcı tercihlerin düzenlendi."}:null;
    case "neden":return a.why?{text:"Bunu planının başına yazıyorum. Zorlandığın günlerde sana kendi cümleni hatırlatacağım.",built:"Kişisel hedefin kaydedildi."}:null;
    case "bag":{const fv=firstVakit(a),p=a.plans?.[fv];return p?{text:`Planın: “${VNAME[fv]} vakti girdi → ${p.charAt(0).toLowerCase()+p.slice(1)} kılıyorum.” Belirli bir ana bağlanan davranışı hatırlamak daha kolay.`,built:"İlk vaktinin planı kuruldu."}:null}
  }return null}

/** "Planın şekilleniyor" önizlemesi: yalnız toplanmış cevaplardan, gerçek plan hesabıyla. */
export function preview(a){const out=[],learn=a.know&&a.know!=="evet";
  if(a.know)out.push({k:"ogren",l:"Öğrenme desteği",v:a.know==="hayir"?"Adım adım 14 temel ders":a.know==="biraz"?"Kısa tekrar dersleri, bildiğini geç":"Temel eğitim gerekmez, düzene odak"});
  if(a.know)out.push({k:"bas",l:"Başlangıç",v:learn?"Dersler bitince Akşam ile":`${list(startVakits(a).map(k=>VNAME[k]))} ile`});
  if(a.routine)out.push({k:"rutin",l:"Günlük rutin",v:{is:"Öğle–ikindi iş molalarında",okul:"Öğle–ikindi ders aralarında",ev:"Vakit girer girmez, evde",vardiya:"Vardiyadaki ilk molada"}[a.routine]});
  if(a.wake)out.push({k:"sabah",l:"Sabah",v:+a.wake>=8?"En sona, alarm planıyla":"Kalkış saatine göre plan"});
  if((a.barriers||[]).length){const b=a.barriers;out.push({k:"odak",l:"Özel odak",v:b.includes("sabah")?"Sabah rutinini güçlendirme":b.length>1?`${bName(b[0])} ve ${b.length-1} zorluk daha`:bName(b[0])})}
  if(a.remind)out.push({k:"hatir",l:"Hatırlatma",v:{iki:"Vakit girince + çıkmadan 30 dk önce",gir:"Vakit girince",yok:"Kapalı (sonra açılabilir)"}[a.remind]});
  return out}

/** Plan hazırlama adımları: her biri gerçek bir hesabın sonucunu gösterir. */
export function prepSteps(a){const prof=planProfile(a),learn=a.know!=="evet",r=roadmap(a),R=ROUTINES.find(x=>x[0]===a.routine),W=WAKES.find(x=>x[0]===a.wake);
  const pr=(a.prays||[]).map(k=>VNAME[k]),bs=(a.barriers||[]).map(bName).filter(Boolean);
  // d: adım sürerken gösterilen ara satırlar — her biri planın o kısmında gerçekten kullanılan bir cevabı/hesabı anlatır
  return[
    {t:"Başlangıç seviyen değerlendiriliyor",r:prof.name,d:[`Namaz bilgin: ${{hayir:"sıfırdan öğrenmek istiyorsun",biraz:"bazı bölümleri biliyorsun",evet:"biliyorsun"}[a.know]||"—"}`,a.know==="evet"?(pr.length?`Şu an kıldıkların: ${list(pr)}`:"Henüz düzenli kıldığın vakit yok"):"Önce öğrenme yolu gerekiyor"]},
    {t:"Öğrenme ihtiyaçların belirleniyor",r:a.know==="hayir"?`${LEARN.length} ders, abdestten namaza`:a.know==="biraz"?"Tekrar dersleri, bildiğini geçebilirsin":"Ders gerekmiyor, düzene odak",
      d:learn?["Abdest, hareketler ve dualar sıralanıyor",`${LEARN.length} kısa ders günlere bölünüyor`]:["Temel dersler isteğe bağlı bırakılıyor","Odak: vakitleri düzenli kılmak"]},
    {t:"Günlük rutinine uygun adımlar seçiliyor",r:`${R?R[1]:"Esnek"}${learn?" · ilk vakit Akşam":` · ${list(startVakits(a).map(k=>VNAME[k]))}`}`,
      d:[`${a.city?.name||"Şehrin"} için 66 günün namaz vakitleri hesaplanıyor`,W?`${W[1].split("–")[0]} kalkış saatin sabah vaktiyle karşılaştırılıyor`:"Sabah planı hazırlanıyor",R?`${R[1].toLowerCase()}: öğle ve ikindi için uygun anlar seçiliyor`:"Öğle ve ikindi için uygun anlar seçiliyor"]},
    {t:"Kişisel hedeflerin düzenleniyor",r:`4 aşama, ${r.length} adım · ${(a.barriers||[]).length||1} destek`,
      d:[bs.length?`${list(bs.slice(0,2)).toLowerCase()} için destek seçiliyor`:"Motivasyon desteği seçiliyor","Yeni vakitlerin ekleneceği haftalar sıralanıyor"]},
    {t:"Planın hazır",r:"66 gün",d:["66 günlük yol haritası birleştiriliyor"]}]}

/** Planın kişiye özel açıklaması (herkese aynı metin gösterilmez). */
export function planIntro(a){const p=startVakits(a),n=(a.prays||[]).length,b=a.barriers||[];
  let s=a.know==="hayir"?"Namazı en baştan öğrenerek başlıyorsun. Bu yüzden planının ilk iki haftası kısa derslerden oluşuyor; sonra tek vakitle kılmaya başlıyorsun."
    :a.know==="biraz"?"Namazın bazı bölümlerine zaten aşinasın. Bu yüzden planında kısa tekrar dersleri ve sonra günlük düzenini güçlendirecek adımlar var."
    :n===5?"Beş vakti zaten kılıyorsun. Planın yeni şeyler eklemekten çok, kaçırmadan ve vaktinde sürdürmeye odaklanıyor."
    :n===0?"Namazı biliyorsun ama henüz düzenli kılmıyorsun. Tek vakitle, akşamla başlıyorsun; o oturdukça diğerleri gelecek."
    :`${list(p.map(k=>VNAME[k]))} namazını zaten kılıyorsun. Planın bunları sağlamlaştırıp eksik vakitleri birer birer eklemeye dayanıyor.`;
  if(b.includes("sabah"))s+=" Sabahı zorlamadan en sona bıraktık.";
  else if(b[0]&&b[0]!=="bilgi")s+=` En çok zorlandığın konu (${bName(b[0]).toLowerCase()}) için ayrı bir destek koyduk.`;
  return s}

/** "Planın nasıl kişiselleştirildi": cevap → karar eşleşmesi. */
export function howPersonalized(a){const out=[],learn=a.know!=="evet";
  if(a.know)out.push([{hayir:"Namazı bilmiyorum",biraz:"Biraz biliyorum",evet:"İyi biliyorum"}[a.know],learn?"Önce dersler, sonra ilk vakit":"Dersler isteğe bağlı, doğrudan alışkanlık"]);
  if(a.know==="evet")out.push([(a.prays||[]).length?`${(a.prays||[]).length} vakit kılıyorum`:"Henüz kılmıyorum",`${ILE[firstVakit(a)]} başlangıç`]);
  const R=ROUTINES.find(x=>x[0]===a.routine);if(R)out.push([R[1],"Öğle–ikindi bu düzene göre"]);
  const W=WAKES.find(x=>x[0]===a.wake);if(W)out.push([`${W[1].split("–")[0]} kalkış`,+a.wake>=8?"Sabah en sona":"Sabah kalkış saatine göre"]);
  for(const b of(a.barriers||[]).slice(0,3))out.push([bName(b),STRAT[b].split(/[.:]/)[0]]);
  if(a.remind)out.push([REMINDS.find(x=>x[0]===a.remind)[1],a.remind==="yok"?"Bildirim kapalı":"Bildirimler buna göre"]);
  return out}

/** Kalıcı plan özeti: plan oluşturulunca S.plan66'ya yazılır, sonradan cevaplar değişse de ne kurulduğu bilinir. */
export function buildPlan(a,date){const prof=planProfile(a),learn=a.know!=="evet";
  return{v:1,created:date,days:66,type:prof.key,name:prof.name,level:a.know,learn,start:startVakits(a),first:learn?"ders":firstVakit(a),
    focus:prof.focus.map(f=>f[1]),routine:a.routine,routineTip:routineTip(a),wake:a.wake,barriers:[...(a.barriers||[])],remind:a.remind||"iki",
    phases:PHASE4.map(p=>({n:p.n,f:p.f,t:p.t,d:p.d})),road:roadmap(a)}}
