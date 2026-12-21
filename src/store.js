import {getAsset,putAsset} from "./assets.js";
const KEY = "cds-studio-workspace-v1";
const starter = () => ({
  version: 1,
  activeProjectId: "project-demo",
  projects: [{
    id: "project-demo", title: "Les secrets du baobab", description: "Une histoire à raconter.", style: "african",
    width: 1280, height: 720, fps: 24, createdAt: new Date().toISOString(),
    characters: [
      { id:"awa", name:"Awa", role:"Héroïne", skin:"#8b563c", hair:"#211714", cloth:"#e4a64d", accent:"#f2d18e", scale:1 },
      { id:"koffi", name:"Koffi", role:"Ami", skin:"#6e412f", hair:"#171313", cloth:"#397c78", accent:"#9ed4c4", scale:1 }
    ],
    scenes: [
      { id:"scene-1", title:"Le village au coucher du soleil", duration:8, background:"village", dialogue:"Awa, viens voir ! Le soleil se couche derrière le grand baobab.", voice:"ff_siwis", characterId:"koffi", motion:"talk", startX:0.68, endX:0.68, audioId:null },
      { id:"scene-2", title:"Une étrange découverte", duration:8, background:"forest", dialogue:"Qu'est-ce que c'est ? Je n'ai jamais vu une lumière pareille.", voice:"ff_siwis", characterId:"awa", motion:"walk", startX:0.28, endX:0.48, audioId:null }
    ]
  }]
});
let state;
try { state = JSON.parse(localStorage.getItem(KEY) || "null") || starter(); } catch { state = starter(); }
export function getState(){ return state; }
export function activeProject(){ return state.projects.find(p=>p.id===state.activeProjectId) || state.projects[0]; }
export function save(){ localStorage.setItem(KEY, JSON.stringify(state)); window.dispatchEvent(new CustomEvent("cds:saved")); }
export function update(mutator){ mutator(state); save(); return state; }
export function createProject(title, style="african"){
  const p={id:crypto.randomUUID(),title,description:"",style,width:1280,height:720,fps:24,createdAt:new Date().toISOString(),characters:[],scenes:[]};
  state.projects.unshift(p); state.activeProjectId=p.id; save(); return p;
}
export function setActiveProject(id){ if(state.projects.some(p=>p.id===id)){state.activeProjectId=id;save();} }
export function addScene(){
  const p=activeProject(); const n=p.scenes.length+1;
  const s={id:crypto.randomUUID(),title:"Scène "+String(n).padStart(2,"0"),duration:8,background:"village",dialogue:"",voice:"ff_siwis",characterId:p.characters[0]?.id||null,character2Id:null,motion:"idle",startX:.5,endX:.5,audioId:null};
  p.scenes.push(s); save(); return s;
}
export function addCharacter(name){
  const p=activeProject(); const c={id:crypto.randomUUID(),name,role:"Personnage",skin:"#8b563c",hair:"#211714",cloth:"#4e8f83",accent:"#f2d18e",scale:1};
  p.characters.push(c); save(); return c;
}
function blobToDataUrl(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);});}
function dataUrlToBlob(value){const [meta,data]=value.split(",");const mime=meta.match(/:(.*?);/)?.[1]||"application/octet-stream";const raw=atob(data);const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type:mime});}
export async function exportProject(){
  const p=activeProject();const clean={...p,scenes:p.scenes.map(({_backgroundImage,...s})=>s)};const assets={};
  for(const s of p.scenes){for(const id of [s.audioId,s.backgroundImageId]){if(id&&!assets[id]){const blob=await getAsset(id);if(blob)assets[id]=await blobToDataUrl(blob);}}}
  return new Blob([JSON.stringify({format:"cds-studio-project",project:clean,assets},null,2)],{type:"application/json"});
}
export async function importProject(data){
  const project=data?.project||data;const assets=data?.assets||{};
  if(!project || !project.title || !Array.isArray(project.scenes) || !Array.isArray(project.characters)) throw new Error("Fichier de projet CDS Studio invalide.");
  for(const [id,value] of Object.entries(assets)){if(typeof value==="string"&&value.startsWith("data:"))await putAsset(id,dataUrlToBlob(value));}
  const p={...project,id:crypto.randomUUID()};state.projects.unshift(p);state.activeProjectId=p.id;save();return p;
}import {getAsset,putAsset} from "./assets.js";
const KEY = "cds-studio-workspace-v1";
const starter = () => ({
  version: 1,
  activeProjectId: "project-demo",
  projects: [{
    id: "project-demo", title: "Les secrets du baobab", description: "Une histoire à raconter.", style: "african",
    width: 1280, height: 720, fps: 24, createdAt: new Date().toISOString(),
    characters: [
      { id:"awa", name:"Awa", role:"Héroïne", skin:"#8b563c", hair:"#211714", cloth:"#e4a64d", accent:"#f2d18e", scale:1 },
      { id:"koffi", name:"Koffi", role:"Ami", skin:"#6e412f", hair:"#171313", cloth:"#397c78", accent:"#9ed4c4", scale:1 }
    ],
    scenes: [
      { id:"scene-1", title:"Le village au coucher du soleil", duration:8, background:"village", dialogue:"Awa, viens voir ! Le soleil se couche derrière le grand baobab.", voice:"ff_siwis", characterId:"koffi", motion:"talk", startX:0.68, endX:0.68, audioId:null },
      { id:"scene-2", title:"Une étrange découverte", duration:8, background:"forest", dialogue:"Qu'est-ce que c'est ? Je n'ai jamais vu une lumière pareille.", voice:"ff_siwis", characterId:"awa", motion:"walk", startX:0.28, endX:0.48, audioId:null }
    ]
  }]
});
let state;
try { state = JSON.parse(localStorage.getItem(KEY) || "null") || starter(); } catch { state = starter(); }
export function getState(){ return state; }
export function activeProject(){ return state.projects.find(p=>p.id===state.activeProjectId) || state.projects[0]; }
export function save(){ localStorage.setItem(KEY, JSON.stringify(state)); window.dispatchEvent(new CustomEvent("cds:saved")); }
export function update(mutator){ mutator(state); save(); return state; }
export function createProject(title, style="african"){
  const p={id:crypto.randomUUID(),title,description:"",style,width:1280,height:720,fps:24,createdAt:new Date().toISOString(),characters:[],scenes:[]};
  state.projects.unshift(p); state.activeProjectId=p.id; save(); return p;
}
export function setActiveProject(id){ if(state.projects.some(p=>p.id===id)){state.activeProjectId=id;save();} }
export function addScene(){
  const p=activeProject(); const n=p.scenes.length+1;
  const s={id:crypto.randomUUID(),title:"Scène "+String(n).padStart(2,"0"),duration:8,background:"village",dialogue:"",voice:"ff_siwis",characterId:p.characters[0]?.id||null,character2Id:null,motion:"idle",startX:.5,endX:.5,audioId:null};
  p.scenes.push(s); save(); return s;
}
export function addCharacter(name){
  const p=activeProject(); const c={id:crypto.randomUUID(),name,role:"Personnage",skin:"#8b563c",hair:"#211714",cloth:"#4e8f83",accent:"#f2d18e",scale:1};
  p.characters.push(c); save(); return c;
}
export function exportProject(){
  const p=activeProject(); return new Blob([JSON.stringify(p,null,2)],{type:"application/json"});
}
export function importProject(data){
  if(!data || !data.title || !Array.isArray(data.scenes) || !Array.isArray(data.characters)) throw new Error("Fichier de projet CDS Studio invalide.");
  const p={...data,id:crypto.randomUUID()}; state.projects.unshift(p);state.activeProjectId=p.id;save();return p;
}
