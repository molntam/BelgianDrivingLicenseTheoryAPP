import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const appSource=fs.readFileSync(path.join(root,'dist/app.js'),'utf8').replace(/\r\n/g,'\n');
// Exercise the production app inside its closure, without adding a public test API.
const finalRender='render();\n})();';
assert.ok(appSource.endsWith(finalRender+'\n'));
const testSource=appSource.replace(finalRender,`globalThis.appUnderTest={
 presentQuestion,startQuiz,recordAnswer,finishQuiz,quizResults,quizView,render,
 lessonView,action,beginNarration,practice,quizSetup,examSetup,bind,sourcesView,
 visualGuideMatches,roadGuideCardHTML,roadGuideResultsHTML,roadGuideView,bindRoadGuide,
 getGuideState:()=>roadGuideState,filteredVisualGuide,
 validProgress,imageQuestions,readinessQuestions,examPool,
 getQuiz:()=>quiz,getCheck:()=>check,getState:()=>state,
};\n})();`);
const plain=value=>JSON.parse(JSON.stringify(value));
function freeze(value){
 if(value&&typeof value==='object'){
  Object.values(value).forEach(freeze);Object.freeze(value);
 }
 return value;
}
function question(overrides={}){
 return freeze({id:'q001',lesson:1,text:'Which action is safe here?',nl:'Welke handeling is hier veilig?',
  options:['Wait for the full gap','Go after checking both directions','Follow the car ahead'],
  nlOptions:['Wacht op de volledige ruimte','Rijd na controle in beide richtingen','Volg de auto voor je'],
  answer:1,explanation:'Check both directions before entering.',major:false,image:'scene.svg',...overrides});
}
function makeApp(questions=[question()],assets=[],guide=[],overrides={}){
 let entropy=[],spoken=[],speechError=null,clockId=0,deferSpeech=false,pendingSpeech=[];
 let clockNow=Date.now();
 const scheduled=new Map(),windowEvents=new Map(),documentEvents=new Map();
 const addEvent=(events,name,fn)=>events.set(name,[...(events.get(name)||[]),fn]);
 const removeEvent=(events,name,fn)=>events.set(name,(events.get(name)||[]).filter(callback=>callback!==fn));
 const schedule=(callback,delay=0,repeat=false)=>{const id=++clockId;scheduled.set(id,{callback,at:clockNow+Math.max(1,delay),repeat:repeat?Math.max(1,delay):0});return id;};
 const advanceTime=milliseconds=>{
  const target=clockNow+milliseconds;
  while(true){
   const due=[...scheduled.entries()].filter(([,job])=>job.at<=target).sort((a,b)=>a[1].at-b[1].at)[0];
   if(!due)break;
   const [id,job]=due;clockNow=job.at;
   if(job.repeat)job.at+=job.repeat;else scheduled.delete(id);
   job.callback();
  }
  clockNow=target;
 };
 class TestDate extends Date{constructor(...args){super(...(args.length?args:[clockNow]));}static now(){return clockNow;}}
 const random=Object.create(Math);
 random.random=()=>entropy.length?entropy.shift():0;
 const nodes=new Map(['app','toast','modal-root','modal','main'].map(id=>[id,{
  innerHTML:'',textContent:'',children:[],classList:{add(){},remove(){}},
  focus(){document.activeElement=this;},
 }]));
 const noop=()=>{};
 const selectorGroups=new Map();
 let hash='#quiz';
 const location={get hash(){return hash;},set hash(value){hash=value.startsWith('#')?value:'#'+value;}};
 const document={title:'',activeElement:{tagName:'BODY'},
  querySelector:selector=>nodes.get(selector)||nodes.get(selector.slice(1))||null,
  querySelectorAll:selector=>selectorGroups.get(selector)||[],
  addEventListener:(name,fn)=>addEvent(documentEvents,name,fn),removeEventListener:(name,fn)=>removeEvent(documentEvents,name,fn),
  contains:node=>[...nodes.values()].includes(node),
  body:{classList:{add:noop,remove:noop,toggle:noop}},
 };
 const synth={cancel:()=>{pendingSpeech=[];},resume:noop,paused:false,
  addEventListener:noop,removeEventListener:noop,
  getVoices:()=>[{lang:'nl-BE',name:'Windows Dutch'},{lang:'en-GB',name:'Windows English'}],
  speak(utterance){spoken.push({text:utterance.text,lang:utterance.lang});
   if(speechError){const error=speechError;speechError=null;utterance.onerror({error});}
   else if(deferSpeech)pendingSpeech.push(utterance);else utterance.onend();
  },
 };
 const card={title:'Card',intro:'Read this rule.',facts:['One','Two','Three'],remember:'Check first.'};
 const course={lessons:[{id:1,title:'Priority',chapter:'priority',source:'rules',pages:[1,2],cards:[card,card,card]}],
  chapters:[{id:'priority',number:1,title:'Priority',lessons:[1]}],
  sources:[{id:'rules',publisher:'Rules',url:'https://example.test/rules'},
   {id:'degrees',publisher:'Rules',url:'https://example.test/degrees'},
   {id:'centres',url:'https://example.test/centres'}, {id:'exam',url:'https://example.test/exam'}],
 };
 const window={DRIVE_COURSE:overrides.course||course,DRIVE_QUESTIONS:questions,DRIVE_ASSETS:assets,DRIVE_VISUAL_GUIDE:guide,
  speechSynthesis:synth,addEventListener:(name,fn)=>addEvent(windowEvents,name,fn),scrollTo:noop};
 let stored=null;
 const context=vm.createContext({window,document,location,Math:random,URL,URLSearchParams,Date:TestDate,
  localStorage:{getItem:()=>overrides.progress?JSON.stringify(overrides.progress):null,setItem:(key,value)=>{stored=JSON.parse(value);}},
  speechSynthesis:synth,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},
  setTimeout:(fn,delay)=>schedule(fn,delay),clearTimeout:id=>scheduled.delete(id),setInterval:(fn,delay)=>schedule(fn,delay,true),clearInterval:id=>scheduled.delete(id),
 });
 vm.runInContext(testSource,context);
 return {app:context.appUnderTest,questions,location,
  setEntropy:values=>{entropy=[...values];},
  getSpoken:()=>spoken,clearSpoken:()=>{spoken=[];},
  setControl:(id,control)=>nodes.set(id,control),
  setControls:(selector,controls)=>selectorGroups.set(selector,controls),
  failNextSpeech:error=>{speechError=error;},getStored:()=>stored,
  deferSpeech:()=>{deferSpeech=true;},finishSpeechSegment:()=>pendingSpeech.shift()?.onend(),pendingSpeech:()=>pendingSpeech.length,
  takePendingSpeech:()=>pendingSpeech.shift(),advanceTime,
  fireWindowEvent:(name,event={})=>(windowEvents.get(name)||[]).forEach(fn=>fn(event)),
  fireDocumentEvent:(name,event={})=>(documentEvents.get(name)||[]).forEach(fn=>fn(event)),
  getHTML:()=>nodes.get('app').innerHTML,
  getModalHTML:()=>nodes.get('modal-root').innerHTML,
 };
}

test('all six orders preserve Dutch/English pairs and the correct answer without editing the bank',()=>{
 const env=makeApp(),original=plain(env.questions),orders=new Set(),positions=new Set();
 for(const first of [.1,.5,.9])for(const second of [.1,.9]){
  env.setEntropy([first,second]);const q=env.app.presentQuestion(env.questions[0]);
  const order=q.options.map(option=>env.questions[0].options.indexOf(option));
  orders.add(order.join(''));positions.add(q.answer);
  for(let i=0;i<3;i++)assert.equal(q.nlOptions[i],env.questions[0].nlOptions[order[i]]);
  assert.equal(q.options[q.answer],env.questions[0].options[env.questions[0].answer]);
  assert.equal(q.nlOptions[q.answer],env.questions[0].nlOptions[env.questions[0].answer]);
  assert.notEqual(q,env.questions[0]);assert.notEqual(q.options,env.questions[0].options);
  assert.equal(q.id,'q001');
 }
 assert.deepEqual([...orders].sort(),['012','021','102','120','201','210']);
 assert.deepEqual([...positions].sort(),[0,1,2]);assert.deepEqual(plain(env.questions),original);
});

test('every answer permutation preserves the explanation for that same choice',()=>{
 const q=question({optionExplanations:['Reason one','Reason two','Reason three']});
 const env=makeApp([q]);
 for(const first of [.1,.5,.9])for(const second of [.1,.9]){
  env.setEntropy([first,second]);const shown=env.app.presentQuestion(q);
  for(let i=0;i<3;i++)assert.equal(shown.optionExplanations[i],q.optionExplanations[q.options.indexOf(shown.options[i])]);
 }
 assert.deepEqual(plain(q.optionExplanations),['Reason one','Reason two','Reason three']);
});

test('Dutch screen with English-only narration never queues Dutch and waits for all four speech segments',()=>{
 for(const mode of ['quiz','exam']){
  const env=makeApp(),{app}=env;
  app.startQuiz(mode,env.questions,1,'nl-en-only');
  const shown=app.getQuiz().questions[0];
  assert.ok(env.getHTML().includes(shown.nl));
  for(const option of shown.nlOptions)assert.ok(env.getHTML().includes(option));
  env.clearSpoken();env.deferSpeech();app.beginNarration();
  assert.equal(app.getQuiz().phase,'narrating');
  for(let i=0;i<3;i++){
   assert.equal(env.pendingSpeech(),1);env.finishSpeechSegment();
   assert.equal(app.getQuiz().phase,'narrating','Do not start a timer before the final English option ends');
  }
  env.finishSpeechSegment();
  assert.deepEqual(env.getSpoken(),[
   {text:shown.text,lang:'en-GB'},...shown.options.map((text,i)=>({text:`${'ABC'[i]}. ${text}.`,lang:'en-GB'})),
  ]);
  assert.equal(app.getQuiz().phase,'answering');
 }
});

test('image inspection survives English narration and Escape returns to the same question',()=>{
 for(const mode of ['quiz','exam']){
  const env=makeApp();env.deferSpeech();
  env.app.startQuiz(mode,env.questions,1,'nl-en-only');
  if(mode==='exam')env.app.beginNarration();
  env.app.action('zoom-image',{dataset:{image:'scene.svg'}});
  assert.match(env.getModalHTML(),/Inspect the image/);
  for(let i=0;i<4;i++)env.finishSpeechSegment();
  assert.equal(env.app.getQuiz().phase,'answering');
  assert.match(env.getModalHTML(),/Inspect the image/,'Finishing narration must not close the image');
  env.fireDocumentEvent('keydown',{key:'Escape'});
  assert.equal(env.getModalHTML(),'');
  assert.equal(env.app.getQuiz().index,0);
  assert.equal(env.app.getQuiz().answers.length,0);
 }
});

test('the answer clock continues during image inspection and closes stale images on timeout and finish',()=>{
 const env=makeApp([question({major:true}),question({id:'q002',major:true})]);
 env.app.startQuiz('exam',env.questions,2,'text');
 env.app.action('zoom-image',{dataset:{image:'scene.svg'}});
 env.advanceTime(14900);
 assert.equal(env.app.getQuiz().index,0);
 assert.match(env.getModalHTML(),/Inspect the image/);
 env.advanceTime(250);
 assert.equal(env.app.getQuiz().index,1);
 assert.equal(env.getModalHTML(),'','A timed-out question must not leave its image covering the next question');
 assert.equal(env.app.getQuiz().answers[0].answer,null);
 assert.equal(env.app.getQuiz().answers[0].penalty,1,'An unanswered major question costs one point');
 env.app.action('zoom-image',{dataset:{image:'scene.svg'}});
 env.advanceTime(15000);
 assert.equal(env.app.getQuiz().finished,true);
 assert.equal(env.getModalHTML(),'');
 assert.equal(env.app.getState().results.length,1);
 assert.equal(env.app.getState().results[0].score,0);
 env.advanceTime(30000);
 assert.equal(env.app.getState().results.length,1,'A finished timer must not write duplicate results');
});

test('leaving during narration closes the image, cancels speech and ignores a late speech event',()=>{
 const env=makeApp();env.deferSpeech();env.app.startQuiz('quiz',env.questions,1,'nl-en-only');
 env.app.action('zoom-image',{dataset:{image:'scene.svg'}});
 const lateUtterance=env.takePendingSpeech();
 env.location.hash='#practice';env.fireWindowEvent('hashchange');
 assert.equal(env.getModalHTML(),'');
 assert.equal(env.app.getQuiz(),null);
 assert.equal(env.pendingSpeech(),0);
 lateUtterance.onend();
 assert.equal(env.app.getQuiz(),null);
 assert.match(env.getHTML(),/Learn to read the whole picture/);
});

test('failed English narration can continue without audio while retaining Dutch questions',()=>{
 const env=makeApp();env.failNextSpeech('network');
 env.app.startQuiz('quiz',env.questions,1,'nl-en-only');
 assert.equal(env.app.getQuiz().phase,'blocked');
 assert.match(env.getHTML(),/could not connect/);
 env.app.action('use-text',{});
 const q=env.app.getQuiz().questions[0];
 assert.equal(env.app.getQuiz().phase,'answering');
 assert.match(env.getHTML(),/lang="nl"/);
 assert.ok(env.getHTML().includes(q.nl));
 env.app.action('answer',{dataset:{answer:String(q.answer)}});
 env.app.action('check-quiz-answer',{});
 assert.equal(env.app.getQuiz().revealed,true);
 assert.equal(env.app.getQuiz().answers[0].correct,true);
});

test('lesson narration reads the visual clues and worked explanation, then can be stopped',()=>{
 const course=JSON.parse(fs.readFileSync(path.join(root,'dist/course-content.json'),'utf8'));
 const env=makeApp(undefined,[],[],{course});
 env.location.hash='#lesson/1';
 env.app.getState().lessonSteps[1]=2;
 env.app.render();
 assert.match(env.getHTML(),/Read signs in layers/);
 assert.match(env.getHTML(),/If one detail changes/);
 env.app.action('listen-lesson',{});
 const narration=env.getSpoken().map(segment=>segment.text).join(' ');
 assert.match(narration,/What to look for.*Octagon B5.*Worked example.*How to decide.*If one detail changes/);
 env.deferSpeech();
 env.app.action('listen-lesson',{});
 assert.equal(env.pendingSpeech(),1);
 assert.match(env.getHTML(),/Stop audio/);
 env.app.action('listen-lesson',{});
 assert.equal(env.pendingSpeech(),0);
 assert.match(env.getHTML(),/Read signs in layers/);
});

test('full rounds include the original image curriculum while new-scene focus remains available',()=>{
 const newScenes=Array.from({length:50},(_,i)=>question({id:'q'+(400+i),topic:'police',examReadiness:true}));
 const bank=[question({id:'q001'}),question({id:'q002',image:null}),...newScenes];
 const env=makeApp(bank),pool=env.app.examPool();
 assert.equal(pool.length,50);
 assert.equal(new Set(pool.map(q=>q.id)).size,50);
 assert.ok(pool.some(q=>q.id==='q001'),'Original pictured rules must remain eligible for the full exam');
 assert.ok(pool.every(q=>q.image));
 assert.equal(env.app.readinessQuestions().length,50);
 assert.ok(env.app.readinessQuestions().every(q=>q.examReadiness));
 const form={};env.setControl('quiz-config',form);
 env.setControl('quiz-topic',{value:'all'});env.setControl('quiz-length',{value:'5'});
 env.app.bind();form.onsubmit({preventDefault(){}});
 assert.equal(env.app.getQuiz().poolIds.length,51);
 assert.ok(env.app.getQuiz().poolIds.includes('q001'));
 assert.ok(!env.app.getQuiz().poolIds.includes('q002'));
});

test('ordinary quizzes and exams reject text-only entries while retaining a text bank for lesson recall',()=>{
 const bank=[question({id:'q001',image:null}),question({id:'q002'}),question({id:'q003',image:'other.svg'})];
 for(const mode of ['quiz','exam']){
  const env=makeApp(bank);env.app.startQuiz(mode,bank,2,'text');
  assert.deepEqual(plain(env.app.getQuiz().questions.map(q=>q.id)).sort(),['q002','q003']);
  assert.ok(env.app.getQuiz().questions.every(q=>q.image));
 }
});

test('the image clue and choice rationales appear only after answering and survive review',()=>{
 const q=question({visualCue:'The arrow leaves the motorway after the junction.',optionExplanations:['Wrong route','Right route','Wrong lane']});
 const env=makeApp([q]),{app}=env;app.startQuiz('quiz',env.questions,1);
 assert.ok(!env.getHTML().includes(q.visualCue));
 for(const reason of q.optionExplanations)assert.ok(!env.getHTML().includes(reason));
 app.action('answer',{dataset:{answer:String((app.getQuiz().questions[0].answer+1)%3)}});
 app.action('check-quiz-answer',{});
 assert.ok(env.getHTML().includes(q.visualCue));
 for(const reason of q.optionExplanations)assert.ok(env.getHTML().includes(reason));
 app.finishQuiz();assert.ok(app.quizResults().includes(q.visualCue));
});

test('expanded lessons accept progress through four cards and restore existing mistakes',()=>{
 const old=makeApp().app.getState(),course=JSON.parse(fs.readFileSync(path.join(root,'dist/course-content.json'),'utf8'));
 const progress={...plain(old),completed:[1,32],lessonSteps:{1:3,32:4},lastLesson:45,mistakes:['q001','q400'],voiceMode:'nl-en-only'};
 const env=makeApp([question()],[],[],{course,progress});
 assert.equal(env.app.validProgress(progress),true);
 assert.deepEqual(plain(env.app.getState().completed),[1,32]);
 assert.equal(env.app.getState().lessonSteps[32],4);
 assert.deepEqual(plain(env.app.getState().mistakes),['q001','q400']);
 assert.equal(env.app.validProgress({...progress,lessonSteps:{32:5}}),false);
 assert.equal(env.app.validProgress({...progress,lastLesson:999}),false);
});

test('topic totals persist across a restored session and malformed totals are rejected',()=>{
 const env=makeApp([question({topic:'police'}),question({id:'q002',topic:'hazard'})]);
 const legacy=plain(env.app.getState());delete legacy.topicStats;
 assert.equal(env.app.validProgress(legacy),true,'Existing progress without topic totals stays importable');
 env.app.startQuiz('quiz',env.questions,2);
 for(let i=0;i<2;i++){
  const q=env.app.getQuiz().questions[i],answer=i===0?q.answer:(q.answer+1)%3;
  env.app.action('answer',{dataset:{answer:String(answer)}});env.app.action('check-quiz-answer',{});
  if(i===0)env.app.action('next-question',{});
 }
 const stored=env.getStored(),totals=Object.values(stored.topicStats);
 assert.equal(totals.reduce((sum,t)=>sum+t.attempts,0),2);
 assert.equal(totals.reduce((sum,t)=>sum+t.correct,0),1);
 assert.equal(env.app.validProgress(stored),true);
 const restored=makeApp(env.questions,[],[],{progress:stored});
 assert.deepEqual(plain(restored.app.getState().topicStats),stored.topicStats);
 for(const topicStats of [null,0,'',false,[],{police:{attempts:-1,correct:0}},{police:{attempts:1,correct:2}},{police:{attempts:1.5,correct:1}}]){
  assert.equal(env.app.validProgress({...stored,topicStats}),false);
 }
});

test('practice feedback, scoring and progress use the remapped correct answer',()=>{
 const env=makeApp(),{app}=env;
 app.startQuiz('quiz',env.questions,1);
 const q=app.getQuiz().questions[0];assert.equal(q.answer,0);
 app.action('answer',{dataset:{answer:String(q.answer)}});
 app.action('check-quiz-answer',{});
 assert.equal(app.getQuiz().answers[0].correct,true);
 assert.match(env.getHTML(),/Correct\. Here’s why\./);
 app.finishQuiz();assert.equal(app.getState().results[0].score,1);
 assert.equal(app.getState().correctCounts.q001,1);
 assert.deepEqual(plain(env.getStored().mistakes),[]);
 assert.ok(app.getState().results.every(result=>!('questions' in result)));
});

test('wrong-answer review names the selected shuffled option, and mistake practice makes a new presentation',()=>{
 const env=makeApp(),{app}=env;
 app.startQuiz('quiz',env.questions,1);
 const q=app.getQuiz().questions[0],selected=1;
 assert.notEqual(q.options[selected],env.questions[0].options[selected]);
 app.recordAnswer(selected);app.finishQuiz();
 const html=app.quizResults();
 assert.ok(html.includes(`Your answer: ${q.options[selected]}`));
 assert.ok(html.includes(`Correct: ${env.questions[0].options[1]}`));
 assert.equal(app.getState().results[0].score,0);
 assert.deepEqual(plain(app.getState().mistakes),['q001']);
 env.setEntropy([.9,.9]);app.action('result-review',{});
 assert.equal(app.getQuiz().questions[0].id,'q001');
 assert.deepEqual(plain(app.getQuiz().questions[0].options),plain(env.questions[0].options));
 assert.equal(env.questions[0].answer,1);
});

test('exam penalties distinguish wrong major answers from unanswered questions after shuffling',()=>{
 for(const [major,outcome,expectedPenalty] of [[true,'wrong',5],[false,'wrong',1],[true,'correct',0],[true,'unanswered',1],[false,'unanswered',1]]){
  const env=makeApp([question({major,severityReason:'Marked offence'})]),{app}=env;
  app.startQuiz('exam',env.questions,1,'text');
  const q=app.getQuiz().questions[0];app.recordAnswer(outcome==='correct'?q.answer:outcome==='unanswered'?null:(q.answer+1)%3);
  assert.equal(app.getQuiz().answers[0].penalty,expectedPenalty);
  assert.equal(app.getQuiz().answers[0].correct,outcome==='correct');
  app.finishQuiz();assert.equal(app.getState().results[0].score,Math.max(0,1-expectedPenalty));
  if(outcome==='unanswered')assert.match(app.quizResults(),/Your answer: No answer/);
 }
});

test('Dutch and English audio follow the displayed options and keep the order on a blocked audio retry',()=>{
 const env=makeApp(),{app}=env;
 app.startQuiz('exam',env.questions,1,'nl-en');
 const q=app.getQuiz().questions[0],snapshot=plain(q);
 const initialHTML=app.quizView();
 let previous=-1;for(const option of q.nlOptions){const index=initialHTML.indexOf(option);assert.ok(index>previous);previous=index;}
 env.failNextSpeech('network');app.beginNarration();assert.equal(app.getQuiz().phase,'blocked');
 env.setEntropy([.9,.9]);app.render();assert.deepEqual(plain(app.getQuiz().questions[0]),snapshot);
 env.clearSpoken();app.beginNarration();
 assert.deepEqual(env.getSpoken(),[
  {text:q.nl,lang:'nl-BE'},...q.nlOptions.map((text,i)=>({text:`${'ABC'[i]}. ${text}.`,lang:'nl-BE'})),
  {text:q.text,lang:'en-GB'},...q.options.map((text,i)=>({text:`${'ABC'[i]}. ${text}.`,lang:'en-GB'})),
 ]);
 assert.equal(app.getQuiz().phase,'answering');
 assert.deepEqual(plain(app.getQuiz().questions[0]),snapshot);
 app.getQuiz().audio='en';env.clearSpoken();app.beginNarration();
 assert.deepEqual(env.getSpoken(),[
  {text:q.text,lang:'en-GB'},...q.options.map((text,i)=>({text:`${'ABC'[i]}. ${text}.`,lang:'en-GB'})),
 ]);
 assert.deepEqual(plain(env.questions[0]),plain(question()));
});

test('quick recall keeps its shuffled order during feedback, re-rendering and retries',()=>{
 const env=makeApp(),{app}=env;
 env.location.hash='#lesson/1';app.getState().lessonSteps[1]=3;app.render();
 const q=app.getCheck().question,snapshot=plain(q);
 assert.notEqual(q,env.questions[0]);assert.equal(q.answer,0);
 app.action('check-answer',{dataset:{answer:'1'}});
 assert.match(env.getHTML(),/A useful thing to remember\./);
 env.setEntropy([.9,.9]);app.render();app.action('retry-check',{});
 assert.deepEqual(plain(app.getCheck().question),snapshot);
 app.action('check-answer',{dataset:{answer:String(q.answer)}});
 assert.match(env.getHTML(),/That’s it\. You’ve got this\./);
 assert.deepEqual(plain(app.getState().mistakes),[]);
});

test('additional readiness links appear on practice, setup and exam results',()=>{
 const env=makeApp(),{app}=env;
 for(const html of [app.practice(),app.quizSetup(),app.examSetup()]){
  assert.match(html,/href="https:\/\/www\.mijnrijbewijsb\.be\/studeren\/"/);
  assert.match(html,/original practice bank/);
 }
 app.startQuiz('exam',env.questions,1,'text');app.recordAnswer(app.getQuiz().questions[0].answer);app.finishQuiz();
 assert.match(app.quizResults(),/mijnrijbewijsb\.be\/studeren\//);
});

test('scenario rule links are shown after practice answers and in review, without giving clues before exam answers',()=>{
 const q=question({kind:'scenario',sourceUrl:'https://example.test/code#article-12',ruleReference:'Art. 12'});
 const env=makeApp([q]),{app}=env;
 app.startQuiz('quiz',env.questions,1);
 assert.ok(!env.getHTML().includes(q.sourceUrl));
 app.action('answer',{dataset:{answer:'1'}});app.action('check-quiz-answer',{});
 assert.ok(env.getHTML().includes(q.sourceUrl));assert.match(env.getHTML(),/Check the rule · Art\. 12/);
 app.finishQuiz();assert.ok(app.quizResults().includes(q.sourceUrl));
 app.startQuiz('exam',env.questions,1,'text');
 assert.ok(!env.getHTML().includes(q.sourceUrl));
 app.recordAnswer(1);app.finishQuiz();assert.ok(app.quizResults().includes(q.sourceUrl));
 env.location.hash='#lesson/1';app.getState().lessonSteps[1]=3;app.render();
 assert.ok(!env.getHTML().includes(q.sourceUrl));
 app.action('check-answer',{dataset:{answer:'1'}});assert.ok(env.getHTML().includes(q.sourceUrl));
});

test('rule links escape source metadata and accept only absolute HTTPS URLs',()=>{
 const q=question({sourceUrl:'https://example.test/code?q="scope"&a=b',ruleReference:'Art. <12> & "priority"'});
 const env=makeApp([q]),{app}=env;
 app.startQuiz('quiz',env.questions,1);app.action('answer',{dataset:{answer:'1'}});app.action('check-quiz-answer',{});
 assert.ok(env.getHTML().includes('href="https://example.test/code?q=&quot;scope&quot;&amp;a=b"'));
 assert.ok(env.getHTML().includes('Check the rule · Art. &lt;12&gt; &amp; &quot;priority&quot;'));
 assert.ok(!env.getHTML().includes('<12>'));
 for(const sourceUrl of ['javascript:alert(1)','http://example.test/code','//example.test/code','not a URL']){
  const invalid=makeApp([question({sourceUrl})]);invalid.app.startQuiz('quiz',invalid.questions,1);
  invalid.app.action('answer',{dataset:{answer:'1'}});invalid.app.action('check-quiz-answer',{});
  assert.ok(!invalid.getHTML().includes('Check the rule'));
 }
});

test('the traffic-scenarios selection starts a quiz with only scenario questions',()=>{
 const env=makeApp([question(),question({id:'q002',kind:'scenario'}),question({id:'q003',kind:'scenario'})]);
 assert.match(env.app.quizSetup(),/<option value="scenarios">Traffic scenarios · all sections<\/option>/);
 const form={};env.setControl('quiz-config',form);
 env.setControl('quiz-topic',{value:'scenarios'});env.setControl('quiz-length',{value:'5'});
 env.app.bind();form.onsubmit({preventDefault(){}});
 assert.deepEqual(plain(env.app.getQuiz().questions.map(q=>q.id)).sort(),['q002','q003']);
 assert.ok(env.app.getQuiz().questions.every(q=>q.kind==='scenario'));
 env.setControl('quiz-topic',{value:'all'});form.onsubmit({preventDefault(){}});
 assert.deepEqual(plain(env.app.getQuiz().questions.map(q=>q.id)).sort(),['q001','q002','q003']);
 env.setControl('quiz-topic',{value:'priority'});form.onsubmit({preventDefault(){}});
 assert.deepEqual(plain(env.app.getQuiz().questions.map(q=>q.id)).sort(),['q001','q002','q003']);
});

test('picture practice includes images across both original questions and scenarios',()=>{
 const env=makeApp([question({image:null}),question({id:'q002',image:'sign.svg'}),question({id:'q003',kind:'scenario',image:'street.jpg'}),question({id:'q004',kind:'scenario',image:null})]);
 assert.match(env.app.quizSetup(),/<option value="pictures">Picture questions · all sections<\/option>/);
 const form={};env.setControl('quiz-config',form);
 env.setControl('quiz-topic',{value:'pictures'});env.setControl('quiz-length',{value:'5'});
 env.app.bind();form.onsubmit({preventDefault(){}});
 assert.deepEqual(plain(env.app.getQuiz().questions.map(q=>q.id)).sort(),['q002','q003']);
});

test('photo scenes remain visible in practice, exam, recall and wrong-answer review, with attribution after answering',()=>{
 const q=question({image:'street.jpg'});
 const asset={file:q.image,label:'Street scene',kind:'photo',sourceUrl:'https://example.test/photo',
  author:'A <Photographer>',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',changes:'Preview scaled; no content changes.'};
 const env=makeApp([q],[asset]),{app}=env;
 app.startQuiz('quiz',env.questions,1);
 assert.match(env.getHTML(),/question-image photo/);assert.match(env.getHTML(),/View larger image/);
 assert.ok(!env.getHTML().includes(asset.sourceUrl));
 app.action('answer',{dataset:{answer:'1'}});app.action('check-quiz-answer',{});
 assert.ok(env.getHTML().includes(asset.sourceUrl));assert.match(env.getHTML(),/A &lt;Photographer&gt;/);
 assert.ok(env.getHTML().includes(asset.changes));
 app.finishQuiz();assert.match(app.quizResults(),/src="assets\/street.jpg"/);
 assert.ok(app.quizResults().includes(asset.sourceUrl));
 app.startQuiz('exam',env.questions,1,'text');assert.match(env.getHTML(),/src="assets\/street.jpg"/);
 assert.ok(!env.getHTML().includes(asset.sourceUrl));
 env.location.hash='#lesson/1';app.getState().lessonSteps[1]=3;app.render();
 assert.match(env.getHTML(),/src="assets\/street.jpg"/);assert.ok(!env.getHTML().includes(asset.sourceUrl));
 app.action('check-answer',{dataset:{answer:'1'}});assert.ok(env.getHTML().includes(asset.sourceUrl));
 assert.match(app.sourcesView(),/Internet image credits/);assert.ok(app.sourcesView().includes(asset.licenseUrl));
});

function visual(overrides={}){
 return {id:'wv-b1',code:'B1',article:'67',group:'priority',title:'Give way',titleNl:'Voorrang verlenen',
  explanation:'Let traffic on the other road go first.',explanationNl:'Laat het verkeer op de andere weg eerst rijden.',
  remember:'Check both directions.',rememberNl:'Kijk in beide richtingen.',officialNl:'B1. Voorrang verlenen.',
  contextNl:'67.3. De verkeersborden betreffende de voorrang.',lessonIds:[1],keywords:['yield'],
  images:[{file:'b1.png',alt:'Give way sign'}],sourceUrl:'https://www.wegcode.be/nl/regelgeving/code#67.3',...overrides};
}

test('visual-guide search matches Dutch and English words together and combines category and lesson filters',()=>{
 const cards=[visual(),visual({id:'wv-b11',code:'B11',title:'End of priority road',titleNl:'Einde voorrangsweg',officialNl:'B11. Einde voorrangsweg.',explanation:'Priority road ends.',explanationNl:'De voorrangsweg eindigt.',remember:'Read the junction signs.',rememberNl:'Lees de kruispuntborden.',keywords:[]}),visual({id:'wv-d7',code:'D7',group:'mandatory',title:'Cycle path',titleNl:'Fietspad',
  officialNl:'Verplicht fietspad.',lessonIds:[3],keywords:['vélo']})];
 const {app}=makeApp([question()],[],cards);
 const search=(text,group='all',lesson='all')=>plain(cards.filter(card=>app.visualGuideMatches(card,{search:text,group,lesson})).map(x=>x.id));
 assert.deepEqual(search('give voorrang'),['wv-b1']);
 assert.deepEqual(search('B1'),['wv-b1']);
 assert.deepEqual(search('velo'),['wv-d7']);
 assert.deepEqual(search('fietspad','mandatory','3'),['wv-d7']);
 assert.deepEqual(search('fietspad','priority','3'),[]);
 assert.deepEqual(search('fietspad','mandatory','1'),[]);
});

test('visual-guide controls update results, paginate, reset filters and keep the selected language',()=>{
 const cards=Array.from({length:42},(_,i)=>visual({id:'wv-'+i,code:'B'+i}));
 const env=makeApp([question()],[],cards),{app}=env;
 env.location.hash='#road-guide';app.render();
 const controls=Object.fromEntries(['guide-search','guide-group','guide-lesson','guide-results','guide-count'].map(id=>[id,{value:id==='guide-search'?'':'all',innerHTML:'',textContent:''}]));
 for(const [id,node] of Object.entries(controls))env.setControl(id,node);
 const more={},reset={},dutch={dataset:{guideLanguage:'nl'},focus(){}};
 env.setControls('[data-guide-more]',[more]);env.setControls('[data-guide-reset]',[reset]);
 env.setControls('[data-guide-language]',[dutch]);env.setControl('[data-guide-language="nl"]',dutch);
 app.bindRoadGuide();
 assert.equal((app.roadGuideResultsHTML().match(/<article /g)||[]).length,36);
 more.onclick();assert.equal((controls['guide-results'].innerHTML.match(/<article /g)||[]).length,42);
 controls['guide-search'].value='unknown visual';controls['guide-search'].oninput();
 assert.match(controls['guide-results'].innerHTML,/No matching illustrations/);
 assert.equal(controls['guide-count'].textContent,'0 of 42 learning cards');
 reset.onclick();assert.equal(controls['guide-search'].value,'');
 assert.equal((controls['guide-results'].innerHTML.match(/<article /g)||[]).length,36);
 dutch.onclick();assert.equal(app.getGuideState().language,'nl');
 assert.match(env.getHTML(),/Verkeersborden & wegmarkeringen/);
 assert.match(env.getHTML(),/Laat het verkeer/);
});

test('lesson links open a relevant visual-guide subset and invalid lesson links fall back to all cards',()=>{
 const env=makeApp([question()],[],[visual(),visual({id:'wv-other',lessonIds:[3]})]);
 assert.match(env.app.lessonView(1),/href="#road-guide\?lesson=1"/);
 Object.assign(env.app.getGuideState(),{search:'old query',group:'mandatory'});
 env.location.hash='#road-guide?lesson=1';env.app.render();
 assert.deepEqual(plain(env.app.filteredVisualGuide().map(x=>x.id)),['wv-b1']);
 env.location.hash='#road-guide?lesson=999';env.app.render();
 assert.equal(env.app.filteredVisualGuide().length,2);
});

test('visual cards retain official Dutch text, disclose untranslated entries and escape source text',()=>{
 const {app}=makeApp();
 const card=visual({title:'A <sign>',titleNl:'Een <bord>',explanation:'',explanationNl:'Officiële betekenis',
  officialNl:'B1. <Voorrang> & weggebruikers',contextNl:'Article <67>',sourceUrl:'javascript:alert(1)'});
 const html=app.roadGuideCardHTML(card,'en');
 assert.match(html,/Official explanation in Dutch/);assert.match(html,/lang="nl">B1\./);
 assert.match(html,/B1\. &lt;Voorrang&gt; &amp; weggebruikers/);
 assert.match(html,/href="assets\/b1.png"/);assert.match(html,/Official Dutch text/);
 assert.ok(!html.includes('<Voorrang>'));assert.ok(!html.includes('javascript:'));
});

test('every production guide card renders English learning text without falling back to Dutch',()=>{
 const cards=JSON.parse(fs.readFileSync(path.join(root,'dist/visual-guide.json'),'utf8'));
 const {app}=makeApp([question()],[],cards);
 assert.equal(cards.length,299);
 for(const card of cards){
  const english=app.roadGuideCardHTML(card,'en'),dutch=app.roadGuideCardHTML(card,'nl');
  assert.ok(!english.includes('Official explanation in Dutch'),`${card.id} fell back to Dutch`);
  assert.match(english,/<p class="road-guide-explanation" lang="en">[^<]+<\/p>/,card.id);
  assert.match(english,/<strong>Remember<\/strong>[^<]+/,card.id);
  assert.match(english,/<summary>Official Dutch text<\/summary>/,card.id);
  assert.match(dutch,/<p class="road-guide-explanation" lang="nl">[^<]+<\/p>/,card.id);
  assert.notEqual(card.explanation,card.officialNl,`${card.id} copied Dutch into its English explanation`);
 }
 const meanings={
  'wv-66-66-3-3ec7aff283':/length.*dangerous/i,'wv-66-a5':/steep ascent/i,
  'wv-66-a9':/opening bridge/i,'wv-66-a11':/quay.*riverbank/i,'wv-66-a13':/dip.*hump/i,
  'wv-66-a19':/falling rocks/i,'wv-66-a29':/livestock crossing/i,'wv-66-a35':/low.flying aircraft/i,
 };
 for(const [id,meaning] of Object.entries(meanings))assert.match(cards.find(card=>card.id===id)?.title||'',meaning,id);
});

test('Sources separates the Wegcode catalogue from the existing Wikimedia attribution gallery',()=>{
 const assets=[{file:'b1.png',source:'Wegcode.be — published traffic regulation',sourceUrl:'https://www.wegcode.be/code',rightsNote:'Source file rights recorded.'},
  {file:'street.jpg',label:'Street photograph',source:'Wikimedia Commons',sourceUrl:'https://commons.wikimedia.org/wiki/File:Street.jpg',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',author:'Photographer',license:'CC BY 4.0'}];
 const {app}=makeApp([question()],assets,[visual()]),html=app.sourcesView();
 assert.match(html,/1 learning cards cover 1 local illustrations/);
 assert.match(html,/Street photograph/);assert.match(html,/Source file rights recorded/);
 assert.ok(!html.includes('src="assets/b1.png"'));
 assert.match(html,/href="#road-guide"/);
});
