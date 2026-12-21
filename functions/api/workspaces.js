const MAX_BYTES=24*1024*1024;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function hash(value){const bytes=new TextEncoder().encode(value);const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");}
async function account(request,env){const raw=request.headers.get("cookie")||"";const pair=raw.split(";").map(x=>x.trim()).find(x=>x.startsWith("cds_session="));if(!pair)return null;const token=decodeURIComponent(pair.slice(12));if(token.length<48)return null;return env.DB.prepare("SELECT a.id FROM auth_sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>CURRENT_TIMESTAMP").bind(await hash(token)).first();}
export async function onRequestGet({request,env}){
 const user=await account(request,env);if(!user)return json({error:"authentication_required"},401);
 const url=new URL(request.url),id=url.searchParams.get("id");
 if(!id){const {results}=await env.DB.prepare("SELECT id,title,byte_size,created_at,updated_at FROM user_projects WHERE account_id=? ORDER BY updated_at DESC").bind(user.id).all();return json({projects:results});}
 const row=await env.DB.prepare("SELECT object_key FROM user_projects WHERE id=? AND account_id=?").bind(id,user.id).first();if(!row)return json({error:"project_not_found"},404);
 const object=await env.MEDIA.get(row.object_key);if(!object)return json({error:"project_file_missing"},404);
 return new Response(object.body,{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
export async function onRequestPost({request,env}){
 const user=await account(request,env);if(!user)return json({error:"authentication_required"},401);
 let body;try{const raw=await request.text();if(raw.length>MAX_BYTES)return json({error:"project_too_large"},413);body=JSON.parse(raw);}catch{return json({error:"invalid_json"},400);}
 const bundle=body?.bundle;if(!bundle||bundle.format!=="cds-studio-project"||!bundle.project||!Array.isArray(bundle.project.scenes)||!Array.isArray(bundle.project.characters))return json({error:"invalid_project"},400);
 const payload=JSON.stringify(bundle);if(payload.length>MAX_BYTES)return json({error:"project_too_large"},413);
 const id=typeof body.id==="string"&&/^[a-f0-9-]{36}$/i.test(body.id)?body.id:crypto.randomUUID();
 const existing=await env.DB.prepare("SELECT id FROM user_projects WHERE id=? AND account_id=?").bind(id,user.id).first();
 if(body.id&&!existing)return json({error:"project_not_found"},404);
 const objectKey="accounts/"+user.id+"/projects/"+id+".json";
 await env.MEDIA.put(objectKey,payload,{httpMetadata:{contentType:"application/json; charset=utf-8"}});
 const title=String(bundle.project.title||"Projet sans titre").slice(0,120);
 if(existing)await env.DB.prepare("UPDATE user_projects SET title=?,object_key=?,byte_size=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND account_id=?").bind(title,objectKey,payload.length,id,user.id).run();
 else await env.DB.prepare("INSERT INTO user_projects(id,account_id,title,object_key,byte_size) VALUES(?,?,?,?,?)").bind(id,user.id,title,objectKey,payload.length).run();
 return json({ok:true,id,title,bytes:payload.length,updatedAt:new Date().toISOString()},existing?200:201);
}
export async function onRequestDelete({request,env}){
 const user=await account(request,env);if(!user)return json({error:"authentication_required"},401);
 const id=new URL(request.url).searchParams.get("id");if(!id)return json({error:"project_id_required"},400);
 const row=await env.DB.prepare("SELECT object_key FROM user_projects WHERE id=? AND account_id=?").bind(id,user.id).first();if(!row)return json({error:"project_not_found"},404);
 await env.MEDIA.delete(row.object_key);await env.DB.prepare("DELETE FROM user_projects WHERE id=? AND account_id=?").bind(id,user.id).run();return json({ok:true});
}
