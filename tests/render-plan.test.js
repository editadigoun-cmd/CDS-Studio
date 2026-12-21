import test from "node:test";
import assert from "node:assert/strict";
import {buildRenderPlan,resumableSegments,nextSegment} from "../src/engine/render-plan.js";

test("splits long scenes into deterministic segments no longer than 40 seconds",()=>{
 const project={visualStyle:"anime",characters:[{id:"hero",name:"Aiko",skin:"#e0b99a"}],scenes:[{id:"s1",duration:95,characterId:"hero",motion:"walk"}]};
 const a=buildRenderPlan(project),b=buildRenderPlan(project);
 assert.deepEqual(a,b);
 assert.equal(a.length,3);
 assert.ok(a.every(s=>s.duration<=40&&s.duration>=10));
 assert.equal(a.reduce((n,s)=>n+s.duration,0),95);
 assert.equal(a[0].continuity.characters[0].name,"Aiko");
});

test("resumes only unfinished segments",()=>{
 const plan=[{id:"a",status:"completed"},{id:"b",status:"failed"},{id:"c",status:"pending"}];
 assert.deepEqual(resumableSegments(plan).map(s=>s.id),["b","c"]);
 assert.equal(nextSegment(plan).id,"b");
});

test("skips scenes with no positive duration",()=>{
 assert.deepEqual(buildRenderPlan({scenes:[{id:"empty",duration:0}]}),[]);
});
