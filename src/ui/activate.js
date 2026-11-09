// "Satın aldım": bu cihazda erişimi açma ekranı. İki yol: e-posta doğrulama kodu ya da satıcının aktivasyon kodu.
// Erişim açılınca, bu satın almaya ait şifreli bulut yedeği varsa kurtarma koduyla geri yükleme önerilir.
import {S,save} from "../state/store.js";
import {openOv,closeOv,esc,toast,render} from "./dom.js";
import {sendEmailCode,verifyEmailCode,claim} from "./access.js";
import {remoteBackup,restoreWithCode} from "./backup.js";
import {track} from "../lib/track.js";

let after=null;
/** onDone: erişim açıldıktan (ve yedek adımı bittikten) sonra çağrılır. */
export function openActivate({onDone}={}){after=onDone||null;
  openOv("Satın aldım",`<div class="act" id="act"></div>`,"",o=>chooser(o.querySelector("#act")))}

function chooser(el){el.innerHTML=`<p class="act-lead">Bu cihazda Sebat’ı açmak için satın almanı doğrulayalım.</p>
<button class="act-opt" id="am"><span class="ao-i">✉️</span><span><b>E-postamı doğrula</b><small>Ödemede kullandığın e-postaya 6 haneli kod gönderelim</small></span><span class="ao-c">›</span></button>
<button class="act-opt" id="ac"><span class="ao-i">🔑</span><span><b>Aktivasyon kodum var</b><small>Satıcının sana gönderdiği XXXX-XXXX-XXXX kodu</small></span><span class="ao-c">›</span></button>
<p class="small act-note">Yalnız e-posta adresini bilmek yetmez: e-postana gelen kodu ya da sana özel aktivasyon kodunu isteriz. Böylece erişimin ve verilerin başkası tarafından açılamaz.</p>`;
  el.querySelector("#am").addEventListener("click",()=>emailStep(el));el.querySelector("#ac").addEventListener("click",()=>codeStep(el))}

const back=el=>`<button class="link act-back" id="ab">‹ Geri</button>`;
function busy(btn,on,label){btn.disabled=on;if(label)btn.textContent=label}

function emailStep(el,email=""){el.innerHTML=`${back()}<h2 class="act-h">E-postanı doğrula</h2>
<label class="lbl2">E-posta<input class="inp" id="ae" type="email" inputmode="email" autocomplete="email" value="${esc(email)}"></label>
<p class="err" id="aer"></p><button class="btn" id="as">Kod gönder</button>`;
  el.querySelector("#ab").addEventListener("click",()=>chooser(el));
  el.querySelector("#as").addEventListener("click",async e=>{const b=e.currentTarget,em=el.querySelector("#ae").value.trim(),er=el.querySelector("#aer");er.textContent="";
    busy(b,true,"Gönderiliyor…");try{const r=await sendEmailCode(em);verifyStep(el,em,r.dev)}catch(err){er.textContent=err.message;busy(b,false,"Kod gönder");if(err.code==="mail_not_configured")setTimeout(()=>codeStep(el,err.message),1800)}})}

function verifyStep(el,email,dev){el.innerHTML=`${back()}<h2 class="act-h">Kodu gir</h2><p class="act-lead"><b>${esc(email)}</b> adresine 6 haneli bir kod gönderdik. 10 dakika geçerli.</p>
<input class="inp otp" id="ao" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" value="${dev?esc(dev):""}">
<p class="err" id="aer"></p><button class="btn" id="av">Doğrula ve aç</button><button class="link" id="ar">Kodu tekrar gönder</button>`;
  el.querySelector("#ab").addEventListener("click",()=>emailStep(el,email));
  el.querySelector("#ar").addEventListener("click",()=>emailStep(el,email));
  const go=async e=>{const b=el.querySelector("#av"),er=el.querySelector("#aer");er.textContent="";busy(b,true,"Kontrol ediliyor…");
    try{const auth=await verifyEmailCode(email,el.querySelector("#ao").value);await claim({auth},email);await done(el)}catch(err){er.textContent=err.message;busy(b,false,"Doğrula ve aç")}};
  el.querySelector("#av").addEventListener("click",go);el.querySelector("#ao").addEventListener("input",e=>{if(e.target.value.replace(/\D/g,"").length===6)go()})}

function codeStep(el,note=""){el.innerHTML=`${back()}<h2 class="act-h">Aktivasyon kodu</h2>${note?`<p class="small act-note">${esc(note)}</p>`:""}
<input class="inp otp" id="acd" autocomplete="one-time-code" placeholder="XXXX-XXXX-XXXX" style="letter-spacing:.12em;text-transform:uppercase">
<p class="err" id="aer"></p><button class="btn" id="acg">Kodla aç</button>`;
  el.querySelector("#ab").addEventListener("click",()=>chooser(el));
  el.querySelector("#acg").addEventListener("click",async e=>{const b=e.currentTarget,er=el.querySelector("#aer");er.textContent="";busy(b,true,"Kontrol ediliyor…");
    try{await claim({code:el.querySelector("#acd").value});track("code_used");await done(el)}catch(err){er.textContent=err.message;busy(b,false,"Kodla aç")}})}

/** Erişim açıldı: şifreli yedek varsa kurtarma koduyla geri yükleme seçeneği. */
async function done(el){const remote=S.started?null:await remoteBackup();
  if(!remote)return finish();
  el.innerHTML=`<h2 class="act-h">Yedeğin bulundu</h2><p class="act-lead">${new Date(remote.at).toLocaleString("tr-TR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit"})} tarihli şifreli bir yedeğin var. Açmak için yedeği açarken kaydettiğin <b>kurtarma kodunu</b> gir.</p>
<input class="inp otp" id="arc" placeholder="XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" style="letter-spacing:.08em;text-transform:uppercase">
<p class="err" id="aer"></p><button class="btn" id="arg">Yedeği geri yükle</button><button class="link" id="arn">Yedeği kullanmadan devam et</button>`;
  el.querySelector("#arn").addEventListener("click",finish);
  el.querySelector("#arg").addEventListener("click",async e=>{const b=e.currentTarget,er=el.querySelector("#aer");er.textContent="";busy(b,true,"Çözülüyor…");
    try{await restoreWithCode(el.querySelector("#arc").value,remote);toast("İlerlemen geri yüklendi.");finish()}catch(err){er.textContent=err.message;busy(b,false,"Yedeği geri yükle")}})}

function finish(){toast("Erişimin açıldı. Hoş geldin!");if(!S.started){S.funnel=true;if(!S.obk||S.obk==="hazir")S.obk=S.obk||"ad"}save();closeOv();const cb=after;after=null;if(cb)cb();else render()}
