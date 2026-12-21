const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const stablePart=value=>String(value??"").replace(/[^a-zA-Z0-9_-]/g,"_").slice(0,64)||"item";

/**
 * Creates deterministic render segments. Segments are independently retryable;
 * continuity metadata is copied into every segment so workers never have to
 * infer a character's identity or scene setup from a previous segment.
 */
export function buildRenderPlan(project,{segmentSeconds=30,minSegmentSeconds=10}={}){
  const max=clamp(Number(segmentSeconds)||30,10,40);
  const min=clamp(Number(minSegmentSeconds)||10,1,max);
  const scenes=Array.isArray(project?.scenes)?project.scenes:[];
  const characters=Array.isArray(project?.characters)?project.characters:[];
  const plan=[];
  for(let sceneIndex=0;sceneIndex<scenes.length;sceneIndex++){
    const scene=scenes[sceneIndex];
    const duration=Math.max(0,Number(scene.duration)||0);
    if(!duration)continue;
    const count=Math.ceil(duration/max);
    const base=Math.floor(duration/count*1000)/1000;
    let offset=0;
    for(let part=0;part<count;part++){
      const remaining=duration-offset;
      const length=part===count-1?remaining:Math.min(max,base);
      const characterIds=[scene.characterId,scene.character2Id].filter(Boolean);
      const segmentIndex=part+1;
      plan.push({
        id:`scene_${stablePart(scene.id??sceneIndex)}_part_${segmentIndex}`,
        sceneId:scene.id??String(sceneIndex),
        sceneIndex,
        segmentIndex,
        startSeconds:Number(offset.toFixed(3)),
        duration:Number(length.toFixed(3)),
        status:"pending",
        continuity:{
          visualStyle:project.visualStyle??project.visual_style??"african",
          characterIds,
          characters:characters.filter(c=>characterIds.includes(c.id)).map(c=>({
            id:c.id,name:c.name,skin:c.skin,hair:c.hair,cloth:c.cloth,accent:c.accent,
            outfit:c.outfit,accessories:c.accessories,voiceId:c.voiceId
          })),
          background:scene.background??"village",
          backgroundImageId:scene.backgroundImageId??null,
          motion:scene.motion??"idle",
          startX:scene.startX??.5,
          endX:scene.endX??scene.startX??.5
        }
      });
      offset+=length;
    }
  }
  return plan;
}

export function resumableSegments(plan){
  return (Array.isArray(plan)?plan:[]).filter(segment=>segment.status!=="completed");
}

export function nextSegment(plan){
  return resumableSegments(plan).find(segment=>segment.status!=="running")??null;
}
