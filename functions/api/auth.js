const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const cookieName="cds_session";
const expiryDays=30;
const randomToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
async function digest(value){return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)));}
async function passwordHash(password,salt){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode(salt),iterations:120000},key,256);return hex(bits);}
function readCookie(request){const raw=request.headers.get("cookie")||"";const item=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith(cookieName+"="));return item?decodeURIComponent(item.slice(cookieName.length+1)):"";}
const setCookie=(token)=>cookieName+"="+encodeURIComponent(token)+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age="+(expiryDays*86400);
const clearCookie=()=>cookieName+"=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
async function currentAccount(request,env){const token=readCookie(request);if(!token)return null;const tokenHash=await digest(token);return env.DB.prepare("SELECT a.id,a.email,a.display_name FROM auth_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP").bind(tokenHash).first();}
async function issueSession(accountId,env){const token=randomToken();const id=crypto.randomUUID();const tokenHash=await digest(token);await env.DB.prepare("INSERT INTO auth_sessions(id,account_id,token_hash,expires_at) VALUES(?,?,?,datetime('now', '+30 days'))").bind(id,accountId,tokenHash).run();return token;}
export async function onRequestGet({request,env}){const account=await currentAccount(request,env);return account?json({authenticated:true,user:account}):json({authenticated:false,user:null});}
export async function onRequestPost({request,env}){
 let body;try{body=await request.json();}catch{return json({error:"invalid_json"},400);}
 const action=String(body.action||"");
 if(action==="logout"){const token=readCookie(request);if(token)await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash=?").bind(await digest(token)).run();return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","set-cookie":clearCookie(),"cache-control":"no-store"}});}
 const email=String(body.email||"").trim().toLowerCase();const password=String(body.password||"");const displayName=String(body.displayName||"").trim().slice(0,80);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10||password.length>200)return json({error:"email_invalid_or_password_too_short"},400);
 if(action==="register"){
  if(!displayName)return json({error:"display_name_required"},400);
  const exists=await env.DB.prepare("SELECT id FROM accounts WHERE email=?").bind(email).first();if(exists)return json({error:"email_already_registered"},409);
  const id=crypto.randomUUID(),salt=randomToken();const hash=await passwordHash(password,salt);
  await env.DB.prepare("INSERT INTO accounts(id,email,display_name,password_salt,password_hash) VALUES(?,?,?,?,?)").bind(id,email,displayName,salt,hash).run();
  const token=await issueSession(id,env);
  return new Response(JSON.stringify({authenticated:true,user:{id,email,display_name:displayName}}),{status:201,headers:{"content-type":"application/json","set-cookie":setCookie(token),"cache-control":"no-store"}});
 }
 if(action==="login"){
  const account=await env.DB.prepare("SELECT id,email,display_name,password_salt,password_hash FROM accounts WHERE email=?").bind(email).first();
  if(!account||await passwordHash(password,account.password_salt)!==account.password_hash)return json({error:"invalid_credentials"},401);
  const token=await issueSession(account.id,env);
  return new Response(JSON.stringify({authenticated:true,user:{id:account.id,email:account.email,display_name:account.display_name}}),{headers:{"content-type":"application/json","set-cookie":setCookie(token),"cache-control":"no-store"}});
 }
 return json({error:"unsupported_action"},400);
}
