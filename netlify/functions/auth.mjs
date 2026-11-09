// E-posta doğrulama kodu: /api/auth?a=start|verify
import {getStore} from "@netlify/blobs";
import {makeAuthApi,resendMailer} from "../lib/auth-core.mjs";

export default async req=>makeAuthApi({store:getStore("access"),mailer:resendMailer(process.env)})(req);
