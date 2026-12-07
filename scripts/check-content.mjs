import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'dist/course.js'),'utf8'),ctx);
const c=ctx.window.DRIVE_COURSE,q=ctx.window.DRIVE_QUESTIONS,a=ctx.window.DRIVE_ASSETS;
const rawQuestions=JSON.parse(fs.readFileSync(path.join(root,'dist/questions.json'),'utf8'));
const rawCourse=JSON.parse(fs.readFileSync(path.join(root,'dist/course-content.json'),'utf8'));
assert.deepEqual(JSON.parse(JSON.stringify(c)),rawCourse,'Compiled lessons are stale; run scripts/build.mjs');
assert.deepEqual(JSON.parse(JSON.stringify(q)),rawQuestions,'Compiled question bank is stale; run scripts/compile.mjs');
const rawAssets=JSON.parse(fs.readFileSync(path.join(root,'dist/assets/credits.json'),'utf8'));
assert.deepEqual(JSON.parse(JSON.stringify(a)),rawAssets,'Compiled image credits are stale; run scripts/compile.mjs');
const guide=ctx.window.DRIVE_VISUAL_GUIDE;
const rawGuide=JSON.parse(fs.readFileSync(path.join(root,'dist/visual-guide.json'),'utf8'));
assert.deepEqual(JSON.parse(JSON.stringify(guide)),rawGuide,'Compiled visual guide is stale');
assert.equal(new Set(guide.map(x=>x.id)).size,guide.length);
assert.ok(guide.length>=100,'Wegcode visual catalogue is missing');
const sourceGuide=JSON.parse(fs.readFileSync(path.join(root,'dist/wegcode-visuals-raw.json'),'utf8'));
assert.deepEqual([...guide.map(x=>x.id)].sort(),sourceGuide.map(x=>x.id).sort(),'Every imported source card must remain in the guide');
for(const card of guide){
 const original=sourceGuide.find(x=>x.id===card.id);
 assert.equal(card.officialNl,original.officialNl,'Keep the exact statutory Dutch explanation');
 assert.equal(card.sourceUrl,original.sourceUrl);
 assert.deepEqual(JSON.parse(JSON.stringify(card.images)),original.images,'Preserve the source image-to-explanation mapping');
 assert.ok(card.title&&card.titleNl&&card.article&&card.officialNl&&card.group);
 assert.ok(/[a-z]{3,}/i.test(card.officialNl.replace(/\b[A-F]\d+(?:[a-z]|bis|ter)?\b/g,'')),'A source explanation must contain more than sign codes');
 assert.ok(card.images.length>0);assert.equal(new URL(card.sourceUrl).hostname,'www.wegcode.be');
 assert.ok(new URL(card.sourceUrl).hash,'Every visual card needs its article link');
 assert.match(card.checkedOn,/^\d{4}-\d{2}-\d{2}$/);
 assert.ok(card.lessonIds.every(id=>c.lessons.some(x=>x.id===id)));
 for(const picture of card.images)assert.ok(a.some(x=>x.file===picture.file),`${card.id} image needs credits`);
 for(const field of ['title','titleNl','explanation','explanationNl','remember','rememberNl'])
  assert.ok(typeof card[field]==='string'&&card[field].trim(),`${card.id} needs ${field} in the bilingual guide`);
 assert.notEqual(card.title,card.code,`${card.id} needs an English title describing its meaning`);
 assert.notEqual(card.title,`Article ${card.article}`,`${card.id} needs an English title describing its meaning`);
 if(card.article==='85')assert.ok(card.group==='historical'&&card.lessonIds.length===0&&/historical/i.test(card.title),'Expired transition designs must be labelled historical');
}
assert.ok(c.lessons.length>=45);assert.equal(c.chapters.length,9);assert.ok(q.length>=350);
assert.equal(new Set(q.map(x=>x.id)).size,q.length);
assert.deepEqual(JSON.parse(JSON.stringify(c.chapters.flatMap(x=>x.lessons).sort((a,b)=>a-b))),rawCourse.lessons.map(l=>l.id).sort((a,b)=>a-b));
assert.equal(new Set(c.lessons.map(l=>l.id)).size,c.lessons.length);
assert.equal(new Set(c.sources.map(s=>s.id)).size,c.sources.length,'Source IDs must remain unique');
for(const source of c.sources)assert.equal(new URL(source.url).protocol,'https:');
for(const lesson of c.lessons)assert.ok(c.sources.some(s=>s.id===lesson.source),`Lesson ${lesson.id} needs a known source`);
const assetFiles=new Set(a.map(asset=>asset.file));
for(const lesson of c.lessons){
 assert.ok(lesson.cards.length>=3);
 assert.ok(q.filter(item=>item.lesson===lesson.id).length>=3,`Lesson ${lesson.id} needs recall coverage`);
 for(const card of lesson.cards){
  assert.ok(card.title&&card.intro&&card.remember);
  assert.ok(card.facts.length>=3);
  for(const field of ['situation','reasoning','variation'])assert.ok(card.example?.[field]?.trim(),`${card.title} needs ${field}`);
  assert.ok(card.visuals?.length,`${card.title} needs a visual`);
  for(const visual of card.visuals){
   assert.ok(assetFiles.has(visual.file),`${card.title}: uncredited image ${visual.file}`);
   assert.ok(visual.caption?.trim(),`${card.title}: add a caption explaining what to look for`);
  }
 }
}
for(const x of q){assert.match(x.id,/^q\d{3,}$/);assert.ok(c.lessons.some(l=>l.id===x.lesson));assert.equal(x.options.length,3);assert.equal(x.nlOptions.length,3);assert.ok(x.text&&x.nl&&x.explanation);assert.ok([...x.options,...x.nlOptions].every(option=>typeof option==='string'&&option.trim()));assert.equal(new Set(x.options).size,3);assert.equal(new Set(x.nlOptions).size,3);assert.ok(Number.isInteger(x.answer)&&x.answer>=0&&x.answer<3);assert.equal(typeof x.major,'boolean');assert.ok(x.severityReason);if(x.image)assert.ok(a.some(y=>y.file===x.image));}
const readiness=JSON.parse(fs.readFileSync(path.join(root,'scripts/exam-readiness-questions.json'),'utf8'));
assert.ok(readiness.length>=120,'Need substantial new visual scenario coverage');
for(const question of readiness){
 assert.ok(question.image&&question.visualCue&&question.topic,`${question.id} needs visual evidence and a topic`);
 assert.equal(question.optionExplanations?.length,3,`${question.id} must explain each answer choice`);
 assert.ok(question.optionExplanations.every(x=>typeof x==='string'&&x.trim()));
 assert.equal(question.kind,'scenario');
 const {scene,...compiledQuestion}=question;
 assert.ok(scene&&typeof scene==='object','Every new question needs a reproducible scene specification');
 assert.deepEqual(rawQuestions.find(x=>x.id===question.id),compiledQuestion,'Generated readiness questions must match authoring JSON');
}
const scenarios=q.filter(x=>x.kind==='scenario');
assert.ok(scenarios.length>=90,'The expanded bank must include at least 90 traffic scenarios');
for(const l of c.lessons)assert.ok(scenarios.filter(x=>x.lesson===l.id).length>=2,`Lesson ${l.id} needs scenario coverage`);
for(const x of scenarios){assert.ok(x.ruleReference);assert.match(x.sourceUrl,/^https:\/\//);assert.match(x.checkedOn,/^\d{4}-\d{2}-\d{2}$/);}
const used=new Set([...c.chapters.map(x=>x.image),...c.lessons.flatMap(l=>l.cards.flatMap(card=>card.visuals.map(visual=>visual.file))),...q.map(x=>x.image),...guide.flatMap(x=>x.images.map(i=>i.file))].filter(Boolean));
assert.equal(new Set(a.map(x=>x.file)).size,a.length,'Image credits must be unique');
for(const x of a){
 assert.equal(path.basename(x.file),x.file,'Asset paths must be basenames');
 const file=path.join(root,'dist/assets',x.file);assert.ok(fs.existsSync(file));
 if(x.sha256)assert.equal(x.sha256,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),`${x.file} changed without updated credits`);
 if(x.file.startsWith('exam-scene-')){
  assert.ok(x.author&&x.license&&x.width>=900&&x.height>=500,'Original scenes need authorship and readable dimensions');
  for(const embedded of x.embeddedAssets||[])assert.ok(a.some(asset=>asset.file===embedded),`${x.file} needs credits for embedded sign ${embedded}`);
  const svg=fs.readFileSync(file,'utf8');
  assert.match(svg,/<svg\b/);
  assert.ok(!/<\s*(script|foreignObject)\b|\bon\w+\s*=|(?:href|src)\s*=\s*['"](?:https?:|\/\/)/i.test(svg),'Scenes must stay offline and passive');
 }
 if(x.sourceUrl){
  for(const key of ['sourceUrl','downloadUrl'])assert.equal(new URL(x[key]).protocol,'https:');
  if(x.source.startsWith('Wegcode'))assert.ok(x.rightsNote&&x.termsUrl);
  else assert.equal(new URL(x.licenseUrl).protocol,'https:');
  if(x.licenseUrl)assert.equal(new URL(x.licenseUrl).protocol,'https:');
  for(const key of ['author','license','label','changes'])assert.ok(x[key]?.trim(),`${x.file} needs ${key}`);
  assert.ok(x.width>0&&x.height>0);
  assert.equal(x.sha256,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),`${x.file} changed without updated credits`);
 }
}
for(const name of ['visual-gap-questions.json','visual-sign-questions.json','visual-photo-questions.json']){
 const visual=JSON.parse(fs.readFileSync(path.join(root,'scripts',name),'utf8'));
 assert.ok(visual.length>=12);for(const x of visual){assert.ok(x.image);assert.ok(q.some(y=>y.id===x.id));}
}
assert.ok(!JSON.stringify(rawQuestions).includes('\uFFFD'),'Question bank must not contain replacement characters');
assert.ok(!JSON.stringify(rawGuide).includes('\uFFFD'),'Visual guide must not contain replacement characters');
for(const f of ['app.js','course.js'])new vm.Script(fs.readFileSync(path.join(root,'dist',f),'utf8'));
console.log(`Content integrity passed: ${c.lessons.length} lessons, ${c.lessons.reduce((n,l)=>n+l.cards.length,0)} cards, ${q.length} bilingual questions (${scenarios.length} scenarios, ${readiness.length} new visual-context questions), ${guide.length} visual learning cards, ${used.size} used images, all references resolve.`);
