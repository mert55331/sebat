import globals from "globals";
export default [
  {ignores:["dist/**","dist-e2e/**","sebat-v10.html",".wrangler/**","dev-dist/**","graphify-out/**"]},
  {files:["**/*.js"],languageOptions:{ecmaVersion:2022,sourceType:"module",globals:{...globals.browser,...globals.node,__APP_VERSION__:"readonly"}},
   rules:{"no-undef":"error","no-unused-vars":["error",{args:"none",caughtErrors:"none"}],"no-const-assign":"error","no-import-assign":"error"}}
];
