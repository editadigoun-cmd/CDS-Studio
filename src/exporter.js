import {drawScene} from "./renderer.js";
import {getAsset} from "./assets.js";
function wait(ms){return new Promise(r=>setTimeout(r,ms));}
export async function renderEpisode(project,{onProgress=()=>{},format="webm",fps=24}={}){
  if(!project.scenes.length)throw new Error("Ajoute au moins une scène avant l'export.");
  if(!("MediaRecorder" in window))throw new Error("L'enregistrement vidéo n'est pas pris en charge par ce navigateur.");
  const canvas=document.createElement("canvas");canvas.width=project.width||1280;canvas.height=project.height||720;
  const ctx=canvas.getContext("2d");const stream=canvas.captureStream(fps);const audioCtx=new AudioContext();await audioCtx.resume();const destination=audioCtx.createMediaStreamDestination();stream.addTrack(destination.stream.getAudioTracks()[0]);
  const mime=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  const recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:3500000,audioBitsPerSecond:128000});
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  const stopped=new Promise((resolve,reject)=>{recorder.onstop=()=>resolve();recorder.onerror=e=>reject(e.error||new Error("Erreur pendant le rendu vidéo."));});
  const audioBuffers=new Map();
  for(const s of project.scenes){
    if(s.backgroundImageId){const imageBlob=await getAsset(s.backgroundImageId);if(imageBlob){const image=new Image();image.src=URL.createObjectURL(imageBlob);await image.decode();s._backgroundImage=image;}}
    if(s.audioId){const blob=await getAsset(s.audioId);if(blob){const ab=await blob.arrayBuffer();audioBuffers.set(s.id,await audioCtx.decodeAudioData(ab));}}
  }
  recorder.start(1000);let elapsed=0;const total=project.scenes.reduce((n,s)=>n+Math.max(1,+s.duration||1),0);
  for(let i=0;i<project.scenes.length;i++){
    const scene=project.scenes[i],duration=Math.max(1,+scene.duration||1),audio=audioBuffers.get(scene.id);
    if(audio){const src=audioCtx.createBufferSource();src.buffer=audio;src.connect(destination);src.start();}
    const start=performance.now();
    while((performance.now()-start)/1000<duration){
      const t=(performance.now()-start)/1000;drawScene(canvas,project,scene,t);
      const pct=(elapsed+t)/total;onProgress({percent:Math.min(99,Math.round(pct*100)),scene:i+1,totalScenes:project.scenes.length,seconds:elapsed+t,totalSeconds:total});
      await wait(1000/fps);
    }
    elapsed+=duration;
  }
  drawScene(canvas,project,project.scenes.at(-1),project.scenes.at(-1).duration||1);
  await wait(300);recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());await audioCtx.close();
  const blob=new Blob(chunks,{type:recorder.mimeType||"video/webm"});
  if(format==="mp4")return convertToMp4(blob,onProgress);
  return blob;
}
async function convertToMp4(blob,onProgress){
  onProgress({percent:99,label:"Conversion MP4 — chargement du moteur"});
  const [{FFmpeg},{fetchFile,toBlobURL}]=await Promise.all([import("@ffmpeg/ffmpeg"),import("@ffmpeg/util")]);
  const ffmpeg=new FFmpeg();const base="https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
  await ffmpeg.load({coreURL:await toBlobURL(base+"/ffmpeg-core.js","text/javascript"),wasmURL:await toBlobURL(base+"/ffmpeg-core.wasm","application/wasm")});
  await ffmpeg.writeFile("input.webm",await fetchFile(blob));
  await ffmpeg.exec(["-i","input.webm","-c:v","libx264","-preset","ultrafast","-crf","24","-c:a","aac","-b:a","128k","-movflags","+faststart","output.mp4"]);
  const data=await ffmpeg.readFile("output.mp4");await ffmpeg.terminate();return new Blob([data],{type:"video/mp4"});
}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
