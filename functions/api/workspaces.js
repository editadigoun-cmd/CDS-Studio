const MAX_BYTES=24*1024*1024;
const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function hashToken(token){const bytes=new TextEncoder().encode(token);const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");}
function validId(id){return typeof id==="string"&&/^[a-f0-9-]{36}$/i.test(id);}
function validToken(token){return typeof token==="string"&&token.length>=48&&token.length<=128;}
export async function onRequestPost({request,env}){
  let body;try{const raw=await request.text();if(raw.length>MAX_BYTES)return response({error:"project_too_large",maxBytes:MAX_BYTES},413);body=JSON.parse(raw);}catch{return response({error:"invalid_json"},400);}
  const {id,token,bundle}=body||{};
  if(!validId(id)||!validToken(token)||!bundle||bundle.format!=="cds-studio-project"||!bundle.project)return response({error:"invalid_workspace_payload"},400);
  const tokenHash=await hashToken(token);
  const existing=await env.DB.prepare("SELECT token_hash,object_key FROM cloud_projects WHERE id=?").bind(id).first();
  if(existing&&existing.token_hash!==tokenHash)return response({error:"invalid_workspace_key"},403);
  const objectKey="projects/"+id+".json";
  const payload=JSON.stringify(bundle);
  if(payload.length>MAX_BYTES)return response({error:"project_too_large",maxBytes:MAX_BYTES},413);
  await env.MEDIA.put(objectKey,payload,{httpMetadata:{contentType:"application/json; charset=utf-8"}});
  const title=String(bundle.project.title||"Projet CDS Studio").slice(0,120);
  if(existing){
    await env.DB.prepare("UPDATE cloud_projects SET object_key=?,project_title=?,byte_size=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(objectKey,title,payload.length,id).run();
  }else{
    await env.DB.prepare("INSERT INTO cloud_projects (id,token_hash,object_key,project_title,byte_size) VALUES (?,?,?,?,?)").bind(id,tokenHash,objectKey,title,payload.length).run();
  }
  return response({ok:true,id,title,bytes:payload.length,updatedAt:new Date().toISOString()});
}
export async function onRequestGet({request,env}){
  const url=new URL(request.url);const id=url.searchParams.get("id");const token=(request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");
  if(!validId(id)||!validToken(token))return response({error:"workspace_credentials_required"},400);
  const tokenHash=await hashToken(token);
  const row=await env.DB.prepare("SELECT token_hash,object_key FROM cloud_projects WHERE id=?").bind(id).first();
  if(!row||row.token_hash!==tokenHash)return response({error:"workspace_not_found_or_key_invalid"},404);
  const object=await env.MEDIA.get(row.object_key);if(!object)return response({error:"workspace_file_missing"},404);
  return new Response(object.body,{headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
