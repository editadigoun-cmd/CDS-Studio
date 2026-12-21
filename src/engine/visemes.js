const MAP={
 A:"open",AA:"open",E:"wide",EE:"wide",I:"wide",II:"wide",O:"round",OO:"round",U:"round",UU:"round",
 M:"closed",B:"closed",P:"closed",F:"teeth",V:"teeth",S:"teeth",Z:"teeth",CH:"teeth",JH:"teeth",
 L:"tongue",R:"open",T:"tongue",D:"tongue",N:"tongue",NG:"tongue",K:"open",G:"open",TH:"teeth",
 SIL:"rest",SP:"rest"
};
export const VISEME_SHAPES={
 rest:{open:.04,width:1,teeth:0},closed:{open:.04,width:1,teeth:0},open:{open:1,width:1.05,teeth:0},
 wide:{open:.48,width:1.55,teeth:0},round:{open:.52,width:.62,teeth:0},teeth:{open:.28,width:1.2,teeth:1},tongue:{open:.38,width:1.1,teeth:0}
};
export function phonemeToViseme(phoneme){return MAP[String(phoneme||"").toUpperCase()]||"open";}
export function buildVisemeTimeline(phonemes=[]){
 return phonemes.map((item,index)=>({start:Math.max(0,Number(item.start)||0),end:Math.max(Number(item.start)||0,Number(item.end)||0),viseme:phonemeToViseme(item.phoneme||item.value),index}))
 .sort((a,b)=>a.start-b.start);
}
export function visemeAt(timeline,seconds){
 let current="rest";for(const item of timeline){if(seconds>=item.start&&seconds<=item.end){current=item.viseme;break;}if(seconds>item.end)current="rest";}
 return VISEME_SHAPES[current]||VISEME_SHAPES.rest;
}
