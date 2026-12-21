const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
async function sessionUser(request,env){
 const cookie=request.headers.get("cookie")||"",token=cookie.match(/(?:^|;\\s*)cds_session=([^;]+)/)?.[1];
 if(!token)return null;
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(decodeURIComponent(token)));
 const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 const row=await env.DB.prepare("SELECT account_id FROM auth_sessions WHERE token_hash=? AND expires_at>CURRENT_TIMESTAMP").bind(hash).first();
 return row?.account_id||null;
}
function extractJSON(value){
 if(typeof value==="object"&&value)return value;
 const text=String(value||"").replace(/^```json/i,"").replace(/```$/,"").trim();
 const start=text.indexOf("{"),end=text.lastIndexOf("}");
 if(start<0||end<start)throw new Error("Le modèle n'a pas renvoyé de scénario structuré.");
 return JSON.parse(text.slice(start,end+1));
}
export async function onRequestPost({request,env}){
 const accountId=await sessionUser(request,env);if(!accountId)return json({error:"Connexion requise."},401);
 if(!env.AI)return json({error:"Le moteur Workers AI n'est pas encore lié à ce projet Cloudflare. Ajoute le binding Workers AI nommé AI dans Pages > cds-studio > Settings > Production > Bindings, puis redéploie."},503);
 let body;try{body=await request.json();}catch{return json({error:"Requête invalide."},400);}
 const title=String(body.title||"").trim(),description=String(body.description||"").trim(),style=body.style==="anime"?"anime":"african",duration=Math.max(1,Math.min(30,Number(body.duration)||10));
 if(!title||description.length<30)return json({error:"Ajoute un titre et une description d'au moins 30 caractères."},400);
 const system="Tu es un scénariste et directeur artistique professionnel spécialisé en animation 2D. Tu dois produire un scénario exploitable et cohérent. Réponds uniquement en JSON valide, sans markdown. Respecte la langue de la description (français si elle est en français).";
 const prompt=`Crée un projet d'animation de ${duration} minutes. Titre: ${title}. Style visuel: ${style==="anime"?"anime/manga":"animation 2D africaine cinématographique"}. Histoire: ${description}
Retourne exactement un objet JSON avec: "title" string, "synopsis" string, "characters" array (3 à 6 objets {name,role,appearance,personality}), "scenes" array (minimum ${Math.max(6,Math.ceil(duration*60/18))} scènes, maximum 60). Chaque scène: {title,description,duration,background,dialogue,action,motion,character}. Les durées doivent totaliser environ ${duration*60} secondes. Dialogue/narration naturel et vivant, actions visuelles filmables, progression dramatique, début/milieu/fin. backgrounds parmi village,forest,home,market,river,night,palace,mountain. motion parmi idle,walk,talk,run. Pas de texte hors JSON.`;
 try{
  const result=await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:system},{role:"user",content:prompt}],max_tokens:12000,temperature:0.75});
  const raw=result?.response??result?.result??result;
  const story=extractJSON(raw);
  if(!Array.isArray(story.scenes)||!Array.isArray(story.characters)||story.scenes.length<2)throw new Error("Scénario incomplet renvoyé par le modèle.");
  story.scenes=story.scenes.slice(0,60).map((s,i)=>({...s,title:String(s.title||"Scène "+(i+1)),duration:Math.max(4,Math.min(60,Number(s.duration)||8)),background:["village","forest","home","market","river","night","palace","mountain"].includes(s.background)?s.background:"village",motion:["idle","walk","talk","run"].includes(s.motion)?s.motion:"talk",dialogue:String(s.dialogue||s.description||""),action:String(s.action||s.description||"")}));
  return json({story});
 }catch(error){return json({error:"Génération impossible : "+String(error?.message||error)},502);}
}
