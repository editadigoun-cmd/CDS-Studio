import {sampleMotion} from "./motion.js";
import {visemeAt} from "./visemes.js";
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const color=(v,fallback)=>/^#[0-9a-f]{3,8}$/i.test(String(v||""))?v:fallback;
export function characterRigSvg(character={},options={}){
 const c=character,skin=color(c.skin,"#8b563c"),hair=color(c.hair,"#211714"),cloth=color(c.cloth,"#d58b42"),accent=color(c.accent,"#f2d18e");
 const width=options.width||420,height=options.height||560,seconds=Number(options.seconds)||0,progress=Number(options.progress)||0;
 const motion=sampleMotion(options.motion||"idle",seconds,progress),mouth=visemeAt(options.visemes||[],seconds);
 const scale=Number(c.scale)||1,tx=width/2,ty=height*.88;
 const arm=(side,angle)=>`<g transform="rotate(${angle} ${side*55} 190)"><path d="M ${side*55} 190 Q ${side*88} 225 ${side*82} 278" fill="none" stroke="${skin}" stroke-width="24" stroke-linecap="round"/><path d="M ${side*82} 278 q -4 15 7 18 q 12 1 12 -13" fill="${skin}"/></g>`;
 const leg=(side,angle)=>`<g transform="rotate(${angle} ${side*27} 365)"><path d="M ${side*27} 365 Q ${side*31} 410 ${side*35} 466" fill="none" stroke="${skin}" stroke-width="28" stroke-linecap="round"/><path d="M ${side*35} 466 q 8 2 29 5 q 9 4 4 12 h -47 q -8 -5 0 -14" fill="#342b2b"/></g>`;
 const open=Math.max(.04,mouth.open),mouthY=135,mouthH=3+open*12;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 420 560" role="img" aria-label="${esc(c.name||"Personnage")}">
 <defs><linearGradient id="cloth" x2="0" y2="1"><stop stop-color="${cloth}"/><stop offset="1" stop-color="${accent}"/></linearGradient><radialGradient id="skin"><stop stop-color="${skin}"/><stop offset="1" stop-color="${skin}"/></radialGradient></defs>
 <g transform="translate(${tx} ${ty+motion.rootY}) scale(${scale})">
 <ellipse cx="0" cy="5" rx="105" ry="18" fill="#000" opacity=".16"/>
 ${leg(-1,motion.legL||0)}${leg(1,motion.legR||0)}
 <path d="M -58 190 Q -76 218 -70 340 Q 0 365 70 340 Q 76 218 58 190 Z" fill="url(#cloth)" stroke="#533c30" stroke-width="4"/>
 <path d="M -48 205 L 0 257 L 48 205" fill="none" stroke="${accent}" stroke-width="9"/>
 <path d="M -52 290 Q 0 310 52 290" fill="none" stroke="${accent}" stroke-width="5" opacity=".8"/>
 ${arm(-1,motion.armL||0)}${arm(1,motion.armR||0)}
 <path d="M -18 177 L -18 205 L 18 205 L 18 177" fill="${skin}"/>
 <ellipse cx="0" cy="112" rx="75" ry="88" fill="url(#skin)" stroke="#4a2c24" stroke-width="3"/>
 <path d="M -75 104 Q -86 15 -20 22 Q 50 -4 76 65 L 70 105 Q 42 70 20 73 Q -20 55 -75 104" fill="${hair}" stroke="#171313" stroke-width="5"/>
 <path d="M -58 83 Q -45 42 -10 43 M 10 43 Q 47 44 58 82" fill="none" stroke="${hair}" stroke-width="12" stroke-linecap="round"/>
 <path d="M -45 104 q 18 -12 34 0 M 11 104 q 18 -12 34 0" fill="none" stroke="#291b18" stroke-width="7" stroke-linecap="round"/>
 <ellipse cx="-28" cy="117" rx="7" ry="10" fill="#211714"/><ellipse cx="28" cy="117" rx="7" ry="10" fill="#211714"/>
 <path d="M -7 139 Q 0 147 7 139" fill="none" stroke="#6b3c32" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="0" cy="${mouthY}" rx="${10*mouth.width}" ry="${mouthH}" fill="#401b20"/>
 <path d="M -16 145 Q 0 150 16 145" fill="none" stroke="#5d2b2c" stroke-width="3"/>
 </g></svg>`;
}
export function rigToDataUrl(svg){return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);}
