import {describe,it,expect} from "vitest";
import {detectEnv} from "../src/lib/platform.js";

const UA={
  iphoneSafari:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  iphoneChrome:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.54 Mobile/15E148 Safari/604.1",
  iphoneInstagram:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 337.0.3.23.54 (iPhone14,5; iOS 17_5; tr_TR; tr; scale=3.00; 1170x2532; 614008413)",
  iphoneFacebook:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/470.0.0.40.97;FBBV/601720000;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.5;FBSS/3;FBID/phone;FBLC/tr_TR;FBOP/5]",
  ipadOS:"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  androidChrome:"Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  androidSamsung:"Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
  androidInstagram:"Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.6478.71 Mobile Safari/537.36 Instagram 337.0.0.35.102 Android",
  desktopChrome:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
};

describe("detectEnv",()=>{
  it.each([
    ["iphoneSafari",{},"ios","safari",false],
    ["iphoneChrome",{},"ios","chrome",false],
    ["iphoneInstagram",{},"ios","other",true],
    ["iphoneFacebook",{},"ios","other",true],
    ["ipadOS",{platform:"MacIntel",maxTouchPoints:5},"ios","safari",false],
    ["ipadOS",{platform:"MacIntel",maxTouchPoints:0},"other","other",false],
    ["androidChrome",{},"android","chrome",false],
    ["androidSamsung",{},"android","samsung",false],
    ["androidInstagram",{},"android","chrome",true],
    ["desktopChrome",{},"other","chrome",false]
  ])("%s",(k,nav,os,browser,inApp)=>{
    const e=detectEnv(UA[k],nav);expect(e.os).toBe(os);expect(e.inApp).toBe(inApp);if(!inApp||os==="ios")expect(e.browser).toBe(browser);
  });
  it("ana ekrandan açıldığını bildirir",()=>{expect(detectEnv(UA.iphoneSafari,{standalone:true}).standalone).toBe(true);expect(detectEnv("",{}).standalone).toBe(false)});
});
