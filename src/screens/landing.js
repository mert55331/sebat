import {CONFIG} from "../config.js";
import ICON from "../assets/logo.svg";
import {cloudEnabled} from "../cloud/config.js";
import {session} from "../cloud/session.js";
import {stepsFor} from "../lib/figure.js";
import {S,save} from "../state/store.js";
import {app,render} from "../ui/dom.js";
import {mountPlayer} from "../ui/player.js";

export function renderLanding(){
  app.innerHTML=`<section class="land"><p class="brand"><img src="${ICON}" alt="">Sebat</p><h1>66 günde namaza başla, alışkanlık hâline getir.</h1>
<p class="lead">Bilmiyorsan öğrenerek, biliyorsan alışkanlık kurarak. Sana göre ilerleyen bir yol.</p><div id="hero"></div>
<ul class="feat"><li>Namazı bilmeyene günde 5 dakikalık dersler</li><li>Bilene tek dokunuşla vakit takibi</li><li>Şehrine göre namaz vakitleri</li><li>Her namazı hareket hareket izle</li><li>Seri baskısı yok, kaza ile tamamla</li></ul>
<p class="price">${CONFIG.PRICE} <small>tek seferlik</small></p><button class="btn" id="buy" style="margin-top:12px">Satın al</button><button class="link" id="has">Erişim kodum var</button>${cloudEnabled?'<button class="link" id="lgn" style="padding-top:0">Hesabın var mı? Giriş yap</button>':""}
<div id="box" hidden><input class="inp" id="cd" placeholder="Erişim kodu" autocomplete="one-time-code"><p class="err" id="er"></p><button class="btn" id="use">Uygulamayı aç</button><p class="small" style="margin-top:8px">Demo: herhangi bir kod çalışır.</p></div></section>`;
  mountPlayer(document.getElementById("hero"),stepsFor({n:"Farz",r:2,t:"farz"}),false);
  const show=()=>{document.getElementById("box").hidden=false;document.getElementById("cd").focus()};
  document.getElementById("buy").addEventListener("click",()=>CONFIG.SHOP_URL!=="#"?location.href=CONFIG.SHOP_URL:show());
  document.getElementById("has").addEventListener("click",show);
  document.getElementById("lgn")?.addEventListener("click",()=>{session.wantLogin=true;render();scrollTo(0,0)});
  document.getElementById("use").addEventListener("click",()=>{if(!document.getElementById("cd").value.trim()){document.getElementById("er").textContent="Kodu yaz.";return}S.paid=true;save();render();scrollTo(0,0)});
}
