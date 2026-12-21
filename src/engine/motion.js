const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=(t)=>t*t*(3-2*t);
export const MOTION_PRESETS={
 idle:{duration:2,loop:true,keys:[{t:0,rootY:0,head:0,armL:0,armR:0,legL:0,legR:0},{t:.5,rootY:-2,head:1,armL:-2,armR:2,legL:0,legR:0},{t:1,rootY:0,head:0,armL:0,armR:0,legL:0,legR:0}]},
 walk:{duration:1,loop:true,keys:[{t:0,rootY:0,head:0,armL:-28,armR:28,legL:32,legR:-32},{t:.25,rootY:-5,head:-1,armL:0,armR:0,legL:0,legR:0},{t:.5,rootY:0,head:0,armL:28,armR:-28,legL:-32,legR:32},{t:.75,rootY:-5,head:1,armL:0,armR:0,legL:0,legR:0},{t:1,rootY:0,head:0,armL:-28,armR:28,legL:32,legR:-32}]},
 run:{duration:.62,loop:true,keys:[{t:0,rootY:-5,head:0,armL:-65,armR:65,legL:55,legR:-55},{t:.5,rootY:-13,head:2,armL:65,armR:-65,legL:-55,legR:55},{t:1,rootY:-5,head:0,armL:-65,armR:65,legL:55,legR:-55}]},
 wave:{duration:1.2,loop:false,keys:[{t:0,armR:0},{t:.25,armR:-105},{t:.5,armR:-78},{t:.75,armR:-105},{t:1,armR:-78}]},
 talk:{duration:1,loop:true,keys:[{t:0,head:0,armL:0,armR:0},{t:.3,head:2,armL:-8,armR:8},{t:.6,head:-1,armL:4,armR:-4},{t:1,head:0,armL:0,armR:0}]},
};
export function sampleMotion(name,seconds=0,progress=0){
 const preset=MOTION_PRESETS[name]||MOTION_PRESETS.idle;
 const phase=preset.loop?((seconds/preset.duration)%1):clamp(progress);
 const keys=preset.keys;let a=keys[0],b=keys[keys.length-1];
 for(let i=0;i<keys.length-1;i++){if(phase>=keys[i].t&&phase<=keys[i+1].t){a=keys[i];b=keys[i+1];break;}}
 const span=Math.max(.0001,b.t-a.t),t=ease(clamp((phase-a.t)/span));
 const result={};for(const key of new Set([...Object.keys(a),...Object.keys(b)])){if(key==="t")continue;result[key]=lerp(a[key]??0,b[key]??0,t);}
 return result;
}
export function scenePosition(scene,seconds){const duration=Math.max(.001,Number(scene.duration)||1);const p=clamp(seconds/duration);const from=Number(scene.startX??.5),to=Number(scene.endX??from);return lerp(from,to,ease(p));}
