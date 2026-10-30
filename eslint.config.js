import globals from "globals";
export default [
  {ignores:["dist/**","sebat-v10.html"]},
  {files:["**/*.js"],languageOptions:{ecmaVersion:2022,sourceType:"module",globals:{...globals.browser,...globals.node}},
   rules:{"no-undef":"error","no-unused-vars":["error",{args:"none",caughtErrors:"none"}],"no-const-assign":"error","no-import-assign":"error"}}
];
