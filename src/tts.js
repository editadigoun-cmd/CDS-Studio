let engine=null;let loading=null;
const MODEL="onnx-community/Kokoro-82M-v1.0-ONNX";
export async function loadKokoro(onProgress=()=>{}){
  if(engine)return engine;if(loading)return loading;
  loading=(async()=>{const {KokoroTTS}=await import("kokoro-js");engine=await KokoroTTS.from_pretrained(MODEL,{dtype:"q8",device:"wasm",progress_callback:onProgress});return engine;})();
  try{return await loading;}finally{loading=null;}
}
export async function synthesize(text,voice="ff_siwis",onProgress=()=>{}){
  if(!text?.trim())throw new Error("Écris d'abord le texte à prononcer.");
  const tts=await loadKokoro(onProgress);const audio=await tts.generate(text,{voice,speed:1});
  return pcmToWav(audio.audio,audio.sampling_rate);
}
function pcmToWav(samples,sampleRate){
  const buffer=new ArrayBuffer(44+samples.length*2);const view=new DataView(buffer);
  const write=(offset,str)=>{for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i));};
  write(0,"RIFF");view.setUint32(4,36+samples.length*2,true);write(8,"WAVE");write(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,"data");view.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++){const s=Math.max(-1,Math.min(1,samples[i]));view.setInt16(44+i*2,s<0?s*32768:s*32767,true);}
  return new Blob([buffer],{type:"audio/wav"});
}
export function browserSpeak(text,rate=1){if(!("speechSynthesis" in window))throw new Error("La synthèse vocale du navigateur n'est pas disponible.");speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="fr-FR";u.rate=rate;speechSynthesis.speak(u);}
