// Uçtan uca şifreli yedek: cihazda şifreleme/çözme (Node WebCrypto ile).
import {describe,it,expect,vi} from "vitest";
vi.mock("../src/state/store.js",()=>({S:{},save:()=>{},onSave:()=>{},replaceState:()=>{}}));
vi.mock("../src/cloud/merge.js",()=>({toCloud:()=>"{}",fromCloud:()=>({})}));
vi.mock("../src/state/logic.js",()=>({today:()=>"2026-11-09"}));
const {encryptWith,decryptWith,newRecoveryCode,normRecovery}=await import("../src/ui/backup.js");
import {isEnvelope} from "../netlify/lib/sync-core.mjs";

describe("şifreli yedek",()=>{
  it("doğru kodla çözülür, yanlış kodla çözülmez; zarf sunucu kuralına uyar ve düz metin içermez",async()=>{
    const code=newRecoveryCode();expect(code).toMatch(/^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/);
    const secret='{"name":"Ayşe","log":{"2026-11-01":{"aksam":"v"}}}';const env=await encryptWith(code,secret);
    expect(isEnvelope(env)).toBe(true);expect(JSON.stringify(env)).not.toContain("Ayşe");expect(JSON.stringify(env)).not.toContain("aksam");
    expect(await decryptWith(code.toLowerCase().replace(/-/g," "),env)).toBe(secret);
    await expect(decryptWith(newRecoveryCode(),env)).rejects.toThrow("Kurtarma kodu yanlış");
    const env2=await encryptWith(code,secret);expect(env2.salt).not.toBe(env.salt);expect(env2.ct).not.toBe(env.ct);});
  it("kurtarma kodları rastgele ve normalize edilir",()=>{const s=new Set(Array.from({length:200},newRecoveryCode));expect(s.size).toBe(200);expect(normRecovery("ab-c d")).toBe("ABCD");});
});
