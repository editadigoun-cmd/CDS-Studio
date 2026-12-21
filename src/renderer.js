const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
function rounded(ctx,x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function background(ctx,type,w,h,t=0){
  const sky=ctx.createLinearGradient(0,0,0,h);
  if(type==="forest"){sky.addColorStop(0,"#142e35");sky.addColorStop(.58,"#426b53");sky.addColorStop(1,"#1b392f");}
  else if(type==="night"){sky.addColorStop(0,"#101b39");sky.addColorStop(.7,"#384b70");sky.addColorStop(1,"#263b4b");}
  else {sky.addColorStop(0,"#e6a56f");sky.addColorStop(.55,"#f2d2a1");sky.addColorStop(1,"#c6a06f");}
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  if(type==="night"){ctx.fillStyle="#fff1bd";ctx.beginPath();ctx.arc(w*.78,h*.18,36,0,Math.PI*2);ctx.fill();for(let i=0;i<55;i++){ctx.fillStyle="rgba(255,255,255,.7)";ctx.fillRect((i*197)%w,(i*83)%160,2,2);}}
  else {ctx.fillStyle="#fff0bd";ctx.beginPath();ctx.arc(w*.78,h*.2,42,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle=type==="forest"?"#315a42":"#8b8c52";ctx.beginPath();ctx.moveTo(0,h*.68);for(let x=0;x<=w;x+=70)ctx.lineTo(x,h*(.58+Math.sin(x*.008+t*.1)*.05));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
  ctx.fillStyle=type==="forest"?"#183d31":"#536a43";ctx.fillRect(0,h*.78,w,h*.22);
  if(type==="village"){
    for(let i=0;i<4;i++){const x=70+i*290;ctx.fillStyle="#a86f4c";ctx.fillRect(x,h*.49,150,130);ctx.fillStyle="#684536";ctx.beginPath();ctx.moveTo(x-15,h*.5);ctx.lineTo(x+75,h*.37);ctx.lineTo(x+165,h*.5);ctx.fill();ctx.fillStyle="#503a2d";ctx.fillRect(x+58,h*.55,34,75);}
    ctx.fillStyle="#4b4d32";ctx.fillRect(w*.12,h*.32,24,h*.44);ctx.fillStyle="#365a3b";ctx.beginPath();ctx.ellipse(w*.13,h*.3,100,70,0,0,Math.PI*2);ctx.fill();
  } else if(type==="forest"){
    for(let i=0;i<9;i++){const x=i*w/8;ctx.fillStyle="#203e31";ctx.fillRect(x,h*.12,18,h*.7);ctx.fillStyle="#1e4938";ctx.beginPath();ctx.arc(x+8,h*.18,70,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle="rgba(225,241,187,.18)";for(let i=0;i<6;i++)ctx.fillRect(i*240,h*.2,36,h*.8);
  }
}
function drawPuppet(ctx,c,x,y,scale=1,pose="idle",t=0,flip=false){
  const s=scale*(c.scale||1);ctx.save();ctx.translate(x,y);ctx.scale(flip?-s:s,s);
  const walk=pose==="walk"?Math.sin(t*7):0, talk=pose==="talk"?Math.sin(t*12):0;
  ctx.fillStyle="rgba(0,0,0,.22)";ctx.beginPath();ctx.ellipse(0,6,42,10,0,0,Math.PI*2);ctx.fill();
  // Legs
  ctx.strokeStyle="#302b2a";ctx.lineWidth=13;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(-13,-54);ctx.lineTo(-17+walk*13,-8);ctx.moveTo(13,-54);ctx.lineTo(17-walk*13,-8);ctx.stroke();
  // Shoes
  ctx.strokeStyle="#211e20";ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(-17+walk*13,-8);ctx.lineTo(-29+walk*13,-5);ctx.moveTo(17-walk*13,-8);ctx.lineTo(29-walk*13,-5);ctx.stroke();
  // Arms
  ctx.strokeStyle=c.skin;ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(-24,-120);ctx.lineTo(-39+talk*5,-76);ctx.moveTo(24,-120);ctx.lineTo(40-talk*5,-79);ctx.stroke();
  // Body
  ctx.fillStyle=c.cloth;ctx.beginPath();ctx.moveTo(-25,-133);ctx.quadraticCurveTo(-37,-120,-32,-62);ctx.quadraticCurveTo(0,-48,32,-62);ctx.quadraticCurveTo(37,-120,25,-133);ctx.closePath();ctx.fill();
  ctx.strokeStyle=c.accent||"#f2d18e";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-18,-128);ctx.lineTo(0,-103);ctx.lineTo(18,-128);ctx.stroke();
  // Neck/head
  ctx.fillStyle=c.skin;rounded(ctx,-10,-151,20,25,7,c.skin);
  ctx.beginPath();ctx.ellipse(0,-177,30,36,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=c.hair;ctx.beginPath();ctx.arc(0,-193,30,Math.PI,Math.PI*2);ctx.lineTo(28,-177);ctx.quadraticCurveTo(0,-190,-28,-177);ctx.fill();
  // Eyes/blink
  const blink=(Math.sin(t*1.7+1.2)>0.995)?1:0;ctx.fillStyle="#211714";ctx.beginPath();ctx.ellipse(-10,-178,3,blink?1:4,0,0,Math.PI*2);ctx.ellipse(10,-178,3,blink?1:4,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#6d302b";ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-164,7,-.2,Math.PI+.2);ctx.stroke();
  if(talk>.55){ctx.fillStyle="#351c1b";ctx.beginPath();ctx.ellipse(0,-163,4,4+talk*3,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}
export function drawScene(canvas,project,scene,seconds=0){
  const ctx=canvas.getContext("2d");const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
  if(scene._backgroundImage){const img=scene._backgroundImage;const scale=Math.max(w/img.width,h/img.height);const iw=img.width*scale,ih=img.height*scale;ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);}else{background(ctx,scene.background||"village",w,h,seconds);}
  const p=clamp(seconds/Math.max(.1,scene.duration),0,1);
  const c=project.characters.find(x=>x.id===scene.characterId)||project.characters[0];
  if(c){const x=lerp(scene.startX??.5,scene.endX??scene.startX??.5,p)*w;drawPuppet(ctx,c,x,h*.83,1.12,scene.motion||"idle",seconds);}
  const c2=scene.character2Id&&project.characters.find(x=>x.id===scene.character2Id);
  if(c2&&c2.id!==c?.id){const x=(scene.character2X??.28)*w;drawPuppet(ctx,c2,x,h*.83,1.05,"idle",seconds,true);}
  if(scene.caption!==false&&scene.dialogue){ctx.fillStyle="rgba(8,15,20,.72)";rounded(ctx,45,h-104,w-90,70,15,"rgba(8,15,20,.72)");ctx.fillStyle="#fff";ctx.font="600 24px system-ui";ctx.textAlign="center";wrapText(ctx,scene.dialogue,w/2,h-62,w-140,30);}
}
function wrapText(ctx,text,x,y,maxWidth,lineHeight){const words=String(text).split(/\s+/);let line="",lines=[];for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);const visible=lines.slice(-2);visible.forEach((v,i)=>ctx.fillText(v,x,y+(i-(visible.length-1)/2)*lineHeight));}
