import {exportProject,getState,activeProject,setActiveProject,importProject,save} from "./store.js";
let timer=0, syncing=false, lastError="";
const api=async(url,options={})=>{const r=await fetch(url,{credentials:"same-origin",...options});const d=await r.json();if(!r.ok)throw new Error(d.error||"Erreur cloud");return d;};
async function bundle(){const blob=await exportProject();return JSON.parse(await blob.text());}
export async function loadCloudProjects(){
 const data=await api("/api/workspaces");return data.projects||[];
}
export async function syncActiveProject(){
 if(syncing)return;syncing=true;
 try{const p=activeProject();if(!p)return;const payload=await bundle();const id=p.cloudId||null;const result=await api("/api/workspaces",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({id,bundle:payload})});
 if(!p.cloudId){p.cloudId=result.id;save({skipCloud:true});}
 lastError="";window.dispatchEvent(new CustomEvent("cds:cloud-status",{detail:{status:"saved",at:result.updatedAt}}));
 }catch(error){lastError=error.message;window.dispatchEvent(new CustomEvent("cds:cloud-status",{detail:{status:"error",message:lastError}}));}
 finally{syncing=false;}
}
export function scheduleCloudSync(){clearTimeout(timer);timer=setTimeout(()=>syncActiveProject(),1200);}
export async function restoreCloudProjects(){
 const rows=await loadCloudProjects();const state=getState();
 for(const row of rows){
  const local=state.projects.find(p=>p.cloudId===row.id);
  if(local)continue;
  const bundle=await api("/api/workspaces?id="+encodeURIComponent(row.id));
  const project=bundle.project;
  if(!project)continue;
  project.cloudId=row.id;
  await importProject(bundle);
  const imported=activeProject();imported.cloudId=row.id;save({skipCloud:true});
 }
 return rows;
}
