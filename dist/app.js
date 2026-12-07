(() => {
'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const esc = v => String(v??'').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const icons={home:'<path d="m3 10 7-7 7 7v9H5v-9"/><path d="M8 19v-7h4v7"/>',book:'<path d="M10 5v15M3 4c3-1 5-1 7 1 2-2 4-2 7-1v14c-3-1-5-1-7 1-2-2-4-2-7-1z"/>',quiz:'<rect x="4" y="3" width="13" height="17" rx="3"/><path d="m7 8 1 1 2-2m-3 6 1 1 2-2m2-4h2m-2 5h2"/>',headphones:'<path d="M3 12V9a7 7 0 0 1 14 0v3"/><rect x="2" y="10" width="4" height="8" rx="2"/><rect x="14" y="10" width="4" height="8" rx="2"/>',chart:'<path d="M3 3v16h15M7 15v-4m4 4V7m4 8V4"/>',source:'<path d="M5 3h8l4 4v13H5zM12 3v5h5M8 12h6m-6 4h6"/>',clock:'<circle cx="10" cy="10" r="8"/><path d="M10 5v5l3 2"/>',check:'<path d="m4 10 4 4 8-9"/>',spark:'<path d="m10 2 2 6 6 2-6 2-2 6-2-6-6-2 6-2zM17 2v4m-2-2h4"/>',leaf:'<path d="M4 16C-1 6 9 2 18 3c1 9-3 16-11 14M3 19 14 7"/>',lock:'<rect x="4" y="9" width="12" height="10" rx="3"/><path d="M6 9V6a4 4 0 0 1 8 0v3M10 13v2"/>',chevron:'<path d="m8 5 5 5-5 5"/>',back:'<path d="m12 4-6 6 6 6"/>',close:'<path d="m5 5 10 10M15 5 5 15"/>',menu:'<path d="M3 5h14M3 10h14M3 15h14"/>',volume:'<path d="M3 8h4l5-4v12l-5-4H3zM15 6a6 6 0 0 1 0 8"/>',focus:'<path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4"/><circle cx="10" cy="10" r="2"/>',trophy:'<path d="M6 3h8v6a4 4 0 0 1-8 0zM6 5H3v3c0 2 1 3 4 3m7-6h3v3c0 2-1 3-4 3M10 13v4m-4 2h8"/>',refresh:'<path d="M17 8a7 7 0 0 0-12-4L2 7m0-4v4h4m-3 6a7 7 0 0 0 12 4l3-3m0 4v-4h-4"/>',download:'<path d="M10 2v11m-4-4 4 4 4-4M3 14v4h14v-4"/>',upload:'<path d="M10 14V3m-4 4 4-4 4 4M3 14v4h14v-4"/>',warning:'<path d="m10 2 9 16H1zM10 7v4m0 3v1"/>',road:'<path d="m5 2-3 17M15 2l3 17M10 3v3m0 3v3m0 3v3"/>',play:'<path d="m7 3 10 7-10 7z"/>',stop:'<rect x="4" y="4" width="12" height="12" rx="2"/>',heart:'<path d="M10 17 3 10C-2 3 8 0 10 6 12 0 22 3 17 10z"/>',settings:'<path d="M3 5h14M3 10h14M3 15h14"/><circle cx="7" cy="5" r="2" fill="white"/><circle cx="13" cy="10" r="2" fill="white"/><circle cx="8" cy="15" r="2" fill="white"/>'};
const icon = name => `<svg class="icon" viewBox="0 0 20 22" aria-hidden="true">${icons[name]||icons.book}</svg>`;
const STORE='drive-b-progress-v1';
const defaults=()=>({version:1,completed:[],lessonSteps:{},lastLesson:1,goal:10,region:'Flanders',voiceMode:'nl-en-only',results:[],mistakes:[],correctCounts:{},topicStats:{},focus:false});
let state=defaults(),storageOK=true;
function validProgress(x){
 const lessonData=window.DRIVE_COURSE?.lessons||[],lessonIds=new Set(lessonData.map(l=>l.id));
 return x&&x.version===1&&Array.isArray(x.completed)&&x.completed.every(n=>lessonIds.has(n))&&x.lessonSteps&&typeof x.lessonSteps==='object'&&!Array.isArray(x.lessonSteps)&&Object.entries(x.lessonSteps).every(([k,v])=>lessonIds.has(Number(k))&&Number.isInteger(v)&&v>=0&&v<=(lessonData.find(l=>l.id===Number(k))?.cards.length||0))&&Array.isArray(x.results)&&x.results.length<=100&&x.results.every(r=>r&&Number.isFinite(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.total<=50&&r.score>=0&&r.score<=r.total&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<=r.total&&typeof r.date==='string'&&Number.isFinite(Date.parse(r.date))&&['quiz','exam','text-exam'].includes(r.mode))&&Array.isArray(x.mistakes)&&x.mistakes.every(id=>typeof id==='string'&&/^q\d{3,}$/.test(id))&&x.correctCounts&&typeof x.correctCounts==='object'&&Object.values(x.correctCounts).every(n=>Number.isInteger(n)&&n>=0)&&(x.topicStats===undefined||!!x.topicStats&&typeof x.topicStats==='object'&&!Array.isArray(x.topicStats)&&Object.values(x.topicStats).every(t=>t&&Number.isInteger(t.attempts)&&Number.isInteger(t.correct)&&t.correct>=0&&t.attempts>=t.correct))&&[5,10,15,20].includes(x.goal)&&['Flanders','Brussels','Wallonia'].includes(x.region)&&['nl-en','en','nl-en-only'].includes(x.voiceMode)&&lessonIds.has(x.lastLesson);
}
try{const raw=localStorage.getItem(STORE);if(raw){const x=JSON.parse(raw);if(validProgress(x))state={...state,...x,completed:[...new Set(x.completed)]};else storageOK=false;}}catch(e){storageOK=false;}
let quiz=null,check=null,session=null,breakDismissed=false,activeUtterance=null,audioToken=0,audioWatchdog=null,audioCleanup=null,timer=null,audioPlaying=false,leaving=false,imageZoomKey=null;
const COURSE=window.DRIVE_COURSE;
const QUESTIONS=window.DRIVE_QUESTIONS;
if(!COURSE||!QUESTIONS){$('#app').innerHTML='<main><h1>The course could not load.</h1><p>Refresh this page to try again. Your saved progress stays in your browser.</p></main>';return;}
const lessons=COURSE.lessons,chapters=COURSE.chapters,sources=COURSE.sources;
const assetMeta=window.DRIVE_ASSETS||[];
const VISUAL_GUIDE=Array.isArray(window.DRIVE_VISUAL_GUIDE)?window.DRIVE_VISUAL_GUIDE:[];
const visualGuideMeta=window.DRIVE_VISUAL_GUIDE_META||{};
const roadGuideState={language:'en',search:'',group:'all',lesson:'all',limit:36,routeKey:null};
const getLesson=id=>lessons.find(l=>l.id===Number(id));
const getChapter=id=>chapters.find(c=>c.id===id);
const imageQuestions=()=>QUESTIONS.filter(q=>q.image);
const readinessQuestions=()=>{const ready=imageQuestions().filter(q=>q.examReadiness);return ready.length>=50?ready:imageQuestions();};
const imageMistakes=()=>imageQuestions().filter(q=>state.mistakes.includes(q.id));
const topicLabels={police:'Police directions',emergency:'Emergency vehicles',meeting:'Meeting oncoming traffic',hazard:'Danger & safe reactions',weather:'Weather & grip',paperwork:'Accident forms',documents:'Documents & paperwork',diesel:'Diesel & fuel labels',environment:'Environment & economical driving',navigation:'Routes & motorway exits',precision:'Read the exact conditions',breakdown:'Breakdowns & crashes',vehicle:'Vehicle safety',context:'Read the road scene'};
const topicLabel=topic=>topicLabels[topic]||String(topic||'Mixed rules').replace(/[-_]/g,' ');
const questionTopic=q=>q.topic||getChapter(getLesson(q.lesson)?.chapter)?.title||'Mixed rules';
const dutchScreen=()=>quiz?.screenLanguage==='nl';
const quizContextKey=()=>{
 const current=route();
 const step=current.startsWith('lesson/')?state.lessonSteps[current.split('/')[1]]||0:'';
 return `${current}:${quiz?.index??''}:${quiz?.finished?'finished':''}:${check?.lesson??''}:${step}`;
};

const percentage=()=>Math.round(state.completed.length/lessons.length*100);
const nextLesson=()=>!state.completed.includes(state.lastLesson)?getLesson(state.lastLesson):lessons.find(l=>!state.completed.includes(l.id))||lessons[0];
const source=id=>sources.find(s=>s.id===id)||sources[0];
function save(){try{localStorage.setItem(STORE,JSON.stringify(state));storageOK=true;}catch(e){storageOK=false;toast('Your browser could not save progress. Keep this tab open or export it.');}}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(toast.timeout);toast.timeout=setTimeout(()=>$('#toast').classList.remove('visible'),4000);}
function stopAudio(){audioToken++;audioCleanup?.();audioCleanup=null;clearTimeout(audioWatchdog);audioWatchdog=null;activeUtterance=null;audioPlaying=false;if('speechSynthesis' in window)speechSynthesis.cancel();}
function stopTimer(){clearInterval(timer);timer=null;}
function imageHTML(file,css='',caption=false){if(!file)return '';const m=assetMeta.find(x=>x.file===file);return `<figure class="lesson-photo ${css}"><img src="assets/${esc(file)}" alt="${esc(m?.label||file.replace(/[-.]/g,' '))}" loading="lazy">${caption?`<figcaption>${esc(m?.label||'Study illustration')}${m?.page?' · Book p. '+m.page:''}</figcaption>`:''}</figure>`;}
function ring(p){return `<div class="progress-ring" style="--angle:${p*3.6}deg" role="img" aria-label="${p}% of lessons completed"><div class="ring-value"><strong>${p}%</strong><span>completed</span></div></div>`;}
function track(p){return `<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" aria-label="Learning progress"><span style="width:${p}%"></span></div>`;}
function intro(title,description,right=''){return `<div class="page-intro"><div><h1>${title}</h1><p>${description}</p></div>${right}</div>`;}
function chapterCard(c){const n=c.lessons.filter(id=>state.completed.includes(id)).length;return `<a class="chapter-card card" href="#chapter/${c.id}"><div class="chapter-image ${c.id==='passing'?'sign-image':''}"><img src="assets/${c.image}" alt="${esc(assetMeta.find(x=>x.file===c.image)?.label||c.title)}" loading="lazy"><span class="chapter-number">${c.number}</span></div><div class="chapter-body"><h3>${c.title}</h3><p>${c.description}</p><div class="chapter-bottom"><span>${c.lessons.length} short lessons</span><span>${n}/${c.lessons.length} complete</span></div>${track(Math.round(n/c.lessons.length*100))}</div></a>`;}
const route=()=>location.hash.slice(1)||'home';
function layout(content,active='home',label='Overview'){
 const nav=[['home','home','My dashboard'],['learn','book','Learning path'],['road-guide','road','Signs & road markings'],['practice','quiz','Practice quizzes'],['exam','headphones','Exam simulator'],['progress','chart','My progress'],['sources','source','Book & sources']];
 return `<div class="app-layout ${state.focus&&route().startsWith('lesson/')?'focus':''}"><aside class="sidebar" aria-label="Main navigation"><a class="brand" href="#home"><span class="brand-mark">B</span><span class="brand-name">drive b<small>THEORY B · BELGIUM</small></span></a><div class="nav-label">YOUR LEARNING SPACE</div><nav class="nav">${nav.map(([id,ic,text])=>`<a href="#${id}" ${active===id?'class="active" aria-current="page"':''}>${icon(ic)}<span>${text}</span>${id==='practice'&&state.mistakes.length?`<span class="nav-count">${state.mistakes.length}</span>`:''}</a>`).join('')}</nav><div class="sidebar-bottom"><div class="sidebar-note">${icon('leaf')}<h3>Small steps count.</h3><p>Five focused minutes is progress. Pick a pace that works today.</p></div><div class="sidebar-footer">${icon('lock')}<span>Just you & your next milestone</span></div></div></aside><div class="content-wrap"><header class="topbar"><div class="breadcrumb"><button class="icon-button mobile-menu" data-action="menu" aria-label="Open navigation" aria-expanded="false">${icon('menu')}</button><span>Your space</span><span>/</span><strong>${label}</strong></div><div class="top-actions">${session?`<span class="active-session">${icon('clock')}${state.goal}-minute session</span>`:''}<button class="button ghost region-chip" data-action="settings" aria-label="Study settings, current region ${esc(state.region)}"><span class="flag" aria-hidden="true"></span>${esc(state.region)} · B${icon('settings')}</button><span class="avatar" aria-label="Personal study space">ME</span></div></header><main id="main" tabindex="-1">${!storageOK?'<div class="storage-warning" role="status">Browser storage is unavailable or the saved file could not be read. Your work is kept in this tab. You can export your progress from My progress.</div>':''}${session&&!breakDismissed&&Date.now()-session.start>=session.duration?`<div class="break-banner">${icon('leaf')}<p>Your ${state.goal}-minute session is complete. This is a good moment for a break.</p><button class="button secondary small" data-action="dismiss-break">Keep going</button><a href="#home" class="text-link">Take a break</a></div>`:''}${content}<footer class="footer-note"><span>${icon('lock')} Progress saved on this browser · No account or database</span><span>Visual upgrade · 31 Oct 2026 · <a href="#sources">See sources & corrections</a></span></footer></main></div></div>`;
}
function home(){const l=nextLesson(),c=getChapter(l.chapter),p=percentage();return layout(`${intro('Let’s make some progress.','Your next step is ready. Take it at your own pace.',`<span class="pill">${icon('road')}Flemish Theory B</span>`)}<div class="dashboard-top"><section class="continue-card card"><div class="continue-copy"><div class="eyebrow">${icon('book')}${state.completed.length?'CONTINUE YOUR JOURNEY':'YOUR FIRST SMALL STEP'}</div><span class="pill">Chapter ${c.number} · Lesson ${l.id}</span><h2>${esc(l.title)}</h2><p>${esc(l.cards[0].intro.split('. ')[0])}.</p><a class="button dark" href="#lesson/${l.id}" data-start-session>${icon('play')}${state.completed.length||state.lessonSteps[l.id]?'Continue learning':'Start this lesson'}</a></div><div class="continue-visual"><img src="assets/motorway-exit.webp" alt="A motorway exit, with a clearly marked hatched area"><div class="visual-badge">${icon('spark')}One lesson at a time</div><span class="image-credit">From your SourceBook · p. 15</span></div></section><section class="progress-card card"><h3>Your journey so far</h3>${ring(p)}<p>${state.completed.length} of ${lessons.length} lessons complete<br>${state.completed.length?"You’re building a solid foundation.":'Every journey starts with one lesson.'}</p><a href="#progress" class="text-link">View my progress${icon('chevron')}</a></section></div><div class="dashboard-middle"><section class="session-card card"><div class="session-header"><h3>${icon('clock')}Make time for a little win</h3><span class="pill green" id="goal-value">${state.goal} minutes</span></div><p>Choose today’s session length. We’ll give you a gentle break reminder.</p><div><input class="session-range" aria-label="Session length in minutes" type="range" min="5" max="20" step="5" value="${state.goal}" id="session-goal"><div class="range-labels"><span>5 min · quick focus</span><span>20 min · deeper dive</span></div></div></section><section class="quiz-teaser card"><span class="quiz-icon">${icon('quiz')}</span><div><h3>A quick check, without the pressure.</h3><p>${state.mistakes.length?`${state.mistakes.length} questions to revisit. A mistake is just a useful clue.`:'Try a few English questions. Get a clear explanation after every answer.'}</p><a class="text-link" href="#practice">${state.mistakes.length?'Revisit my tricky questions':'Take a practice quiz'}${icon('chevron')}</a></div></section></div><div class="section-head"><div><h2>Your learning path</h2><p>${chapters.length} sections. Small lessons. All yours to explore.</p></div><a href="#learn" class="text-link">Explore all lessons${icon('chevron')}</a></div><div class="chapter-grid">${chapters.map(chapterCard).join('')}</div>`, 'home','My dashboard');}
function learn(){return layout(`${intro('Your learning path',`${lessons.length} lessons connect the rules, visual clues and precise answer choices.`,`<span class="pill green">${state.completed.length}/${lessons.length} complete</span>`)}<section class="progress-overview card">${ring(percentage())}<div><h2>${state.completed.length===lessons.length?'You’ve covered the whole course.':'One section at a time.'}</h2><p>Study the cards, then use the quick recall check to connect the rule to a situation. Open any section, or pick up where you left off.</p><a href="#lesson/${nextLesson().id}" class="button dark" style="margin-top:18px" data-start-session>${icon('play')}Continue my lesson</a></div></section>${visualGuideTeaserHTML()}<div class="chapter-grid">${chapters.map(chapterCard).join('')}</div>`, 'learn','Learning path');}
function chapterView(id){const c=getChapter(id);if(!c)return notFound();const n=c.lessons.filter(x=>state.completed.includes(x)).length;return layout(`${intro(c.title,c.description,`<span class="pill green">${n}/${c.lessons.length} complete</span>`)}<div class="learning-header"><a href="#learn" class="text-link">${icon('back')}All sections</a><button class="button secondary" data-action="chapter-quiz" data-chapter="${c.id}">${icon('quiz')}Practice this section</button></div><div class="history-list">${c.lessons.map(id=>{const l=getLesson(id),done=state.completed.includes(id);return `<a href="#lesson/${id}" class="history-row card" style="text-decoration:none" data-start-session><div style="display:flex;align-items:center;gap:15px"><span class="lesson-status ${done?'done':''}">${done?icon('check'):id}</span><div><h3>${esc(l.title)}</h3><small>${l.cards.length} study cards · about ${l.cards.length+2} minutes${l.pages?.length?' · Book pp. '+l.pages.join('–'):' · Updated rule research'}</small></div></div><span class="pill ${done?'green':''}">${done?'Review':state.lessonSteps[id]?'Continue':'Start'}${icon('chevron')}</span></a>`;}).join('')}</div>`, 'learn',c.title);}
function studyVisualsHTML(visuals){
 if(!visuals?.length)return '';
 return `<section class="study-block" aria-label="What to look for">
   <h2>What to look for</h2>
   <div class="study-visuals ${visuals.length===1?'single':visuals.length>=4?'compact':''}">
    ${visuals.map(({file,caption})=>`<figure class="study-visual">
      <button type="button" class="study-visual-button" data-action="zoom-image" data-image="${esc(file)}" data-caption="${esc(caption)}" aria-label="${esc('Enlarge image. '+caption)}">
        <img src="assets/${esc(file)}" alt="" loading="lazy"><span aria-hidden="true">${icon('focus')}</span>
      </button>
      <figcaption>${esc(caption)}</figcaption>
    </figure>`).join('')}
   </div>
 </section>`;
}
function workedExampleHTML(example){
 if(!example)return '';
 return `<section class="study-block worked-example">
   <h2>Worked example</h2>
   <p>${esc(example.situation)}</p>
   <h3>How to decide</h3>
   <p>${esc(example.reasoning)}</p>
   <h3>If one detail changes</h3>
   <p>${esc(example.variation)}</p>
 </section>`;
}
function lessonView(id){const l=getLesson(id);if(!l)return notFound();const c=getChapter(l.chapter);let step=state.lessonSteps[l.id]||0;if(step>l.cards.length)step=0;state.lastLesson=l.id;save();const sc=source(l.source);let body='';
 if(step<l.cards.length){
  const card=l.cards[step];
  body=`<div class="lesson-step-header">
    <span class="small muted">${esc(l.title)} · Card ${step+1} of ${l.cards.length}</span>
    <div class="steps" aria-hidden="true">${l.cards.map((_,index)=>`<span class="${index<=step?'done':''}"></span>`).join('')}</div>
   </div>
   <h1 class="lesson-title">${esc(card.title)}</h1>
   <p class="lesson-summary">${esc(card.intro)}</p>
   ${studyVisualsHTML(card.visuals) || imageHTML(card.image,'',true)}
   ${workedExampleHTML(card.example)}
   <section class="study-block">
    <h2>The rules that apply</h2>
    <ul class="study-rules">${card.facts.map(fact=>`<li>${esc(fact)}</li>`).join('')}</ul>
    ${card.more?`<p class="study-note">${esc(card.more)}</p>`:''}
   </section>
   <div class="remember">${icon('spark')}<div><strong>Remember this</strong><p>${esc(card.remember)}</p></div></div>
   <div class="lesson-source">
    ${l.pages?.length?'SourceBook pp. '+l.pages.join('–')+' · ':''}<a href="${esc(sc.url)}" target="_blank" rel="noopener">${esc(sc.title)}</a>
    ${VISUAL_GUIDE.some(item=>(item.lessonIds||[]).includes(l.id))?`<br><a href="#road-guide?lesson=${l.id}">Explore this lesson’s signs and markings</a>`:''}
   </div>
   <div class="lesson-bottom">
    <button class="button ghost" data-action="previous-card" ${step===0?'disabled':''}>${icon('back')}Previous</button>
    <button class="button dark" data-action="next-card">${step===l.cards.length-1?'Quick recall check':'Next card'}</button>
   </div>`;
 }
 else {if(!check||check.lesson!==l.id){check={lesson:l.id,question:presentQuestion(QUESTIONS.filter(q=>q.lesson===l.id)[Math.floor(Math.random()*QUESTIONS.filter(q=>q.lesson===l.id).length)]),answer:null};}const q=check.question,correct=check.answer===q.answer;body=`<span class="pill green">${icon('quiz')}Quick recall check</span><h1 class="lesson-title">Let’s make it stick.</h1><p class="lesson-summary">One question. Take your time. You can try again.</p>${questionImageHTML(q,check.answer!==null)}<h2 style="font-size:1.25rem;line-height:1.55">${esc(q.text)}</h2><div class="choices">${q.options.map((x,i)=>choiceHTML(x,i,check.answer===null?'':i===q.answer?'correct':i===check.answer?'wrong':'',check.answer!==null,'check-answer')).join('')}</div>${check.answer!==null?`<div class="answer-feedback ${correct?'':'wrong'}"><strong>${icon(correct?'check':'leaf')}${correct?'That’s it. You’ve got this.':'A useful thing to remember.'}</strong>${esc(q.explanation)}${answerReasoningHTML(q)}${questionSourceHTML(q)}${imageSourceHTML(q.image)}</div><div class="result-actions"><button class="button secondary" data-action="previous-card">Read the last idea</button><button class="button dark" data-action="${correct?'complete-lesson':'retry-check'}">${correct?'Finish lesson':'Try the check again'}</button></div>`:''}`;}
 return layout(`<div class="learning-header"><div class="left"><a class="icon-button" href="#chapter/${c.id}" aria-label="Back to section">${icon('back')}</a><div class="lesson-path"><span>${c.title}</span><span>/</span><strong>Lesson ${l.id}</strong></div></div><div style="display:flex;gap:8px"><button class="button secondary small" data-action="listen-lesson">${icon(audioPlaying?'stop':'volume')}<span>${audioPlaying?'Stop audio':'Listen'}</span></button><button class="button secondary small focus-toggle" data-action="focus">${icon('focus')}${state.focus?'Exit focus':'Focus mode'}</button></div></div><div class="lesson-layout"><aside class="lesson-list card"><h3>${esc(c.title)}</h3>${c.lessons.map(n=>`<a href="#lesson/${n}" class="${n===l.id?'active':''}" ${n===l.id?'aria-current="page"':''}><span class="lesson-status ${state.completed.includes(n)?'done':''}">${state.completed.includes(n)?icon('check'):n}</span>${esc(getLesson(n).title)}</a>`).join('')}</aside><section class="lesson-panel card">${body}</section></div>`, 'learn',`Lesson ${l.id}`);
}
function choiceHTML(x,i,css='',disabled=false,action='answer'){return `<button class="choice ${css}" data-action="${action}" data-answer="${i}" ${disabled?'disabled':''} aria-pressed="${css==='selected'}"><span class="choice-letter">${String.fromCharCode(65+i)}</span><span>${esc(x)}</span>${css==='correct'?icon('check'):''}</button>`;}
function visualGuideTeaserHTML(){
 return `<section class="road-guide-teaser card"><div><span class="eyebrow">${icon('road')}LEARN THE PICTURES</span><h2>Signs, signals & road markings</h2><p>Explore the illustrations from Wegcode with their meanings, practical reminders and links to your lessons.</p></div><a href="#road-guide" class="button secondary">Open the visual guide${icon('chevron')}</a></section>`;
}
function visualGuideGroupLabel(group,language=roadGuideState.language){
 const labels={warning:['Warning signs','Gevaarsborden'],priority:['Priority signs','Voorrangsborden'],prohibition:['Prohibition signs','Verbodsborden'],mandatory:['Mandatory signs','Gebodsborden'],parking:['Stopping & parking','Stilstaan en parkeren'],information:['Information signs','Aanwijzingsborden'],signals:['Traffic signals','Verkeerslichten'],markings:['Road markings','Wegmarkeringen'],'road-diagrams':['Road situations','Verkeerssituaties'],rules:['Road situations & rules','Verkeerssituaties en regels'],historical:['Historical designs','Historische modellen']};
 return labels[group]?.[language==='nl'?1:0]||String(group||'Other illustrations').replace(/[-_]/g,' ');
}
function visualGuideSearchText(value){return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function visualGuideMatches(card,filters=roadGuideState){
 if(filters.group!=='all'&&card.group!==filters.group)return false;
 if(filters.lesson!=='all'&&!(card.lessonIds||[]).includes(Number(filters.lesson)))return false;
 const terms=visualGuideSearchText(filters.search).split(/\s+/).filter(Boolean);
 const text=visualGuideSearchText([card.code,card.article,card.title,card.titleNl,card.explanation,card.explanationNl,card.remember,card.rememberNl,card.officialNl,card.contextNl,...(card.keywords||[])].join(' '));
 return terms.every(term=>/^[a-f]\d{1,3}(?:[a-z]|bis|ter)?$/.test(term)?new RegExp(`\\b${term}\\b`).test(text):text.includes(term));
}
function filteredVisualGuide(){return VISUAL_GUIDE.filter(card=>visualGuideMatches(card));}
function roadGuideCardHTML(card,language=roadGuideState.language){
 const dutch=language==='nl',title=(dutch?card.titleNl:card.title)||card.code||`${dutch?'Artikel':'Article'} ${card.article||''}`;
 const translated=dutch?card.explanationNl:card.explanation;
 const explanation=translated||card.officialNl||card.contextNl||'';
 const fallback=!translated&&!dutch;
 const remember=dutch?card.rememberNl:card.remember;
 const diagram=card.group==='rules'||/mark|diagram|road/.test(card.group||'');
 const linkedLessons=(card.lessonIds||[]).map(getLesson).filter(Boolean);
 const sourceUrl=safeHttps(card.sourceUrl||visualGuideMeta.sourceUrl);
 const images=(card.images||[]).filter(image=>image&&image.file);
 return `<article class="road-guide-card card" id="visual-${esc(card.id)}"><div class="road-guide-pictures ${diagram?'diagram':''}">${images.map(image=>`<a href="assets/${esc(image.file)}" target="_blank" rel="noopener" aria-label="${esc(dutch?'Afbeelding vergroten':'View larger image')}: ${esc(image.alt||title)}"><img src="assets/${esc(image.file)}" alt="${esc(image.alt||title)}" loading="lazy" decoding="async"></a>`).join('')}</div><div class="road-guide-card-body"><div class="road-guide-card-meta"><span class="pill">${esc(card.code||`${dutch?'Art.':'Art.'} ${card.article||''}`)}</span><span>${esc(visualGuideGroupLabel(card.group,language))}</span></div><h2>${esc(title)}</h2>${fallback?'<span class="road-guide-language-note">Official explanation in Dutch</span>':''}${explanation?`<p class="road-guide-explanation" lang="${fallback?'nl':language}">${esc(explanation)}</p>`:''}${remember?`<div class="road-guide-remember">${icon('spark')}<p><strong>${dutch?'Onthoud':'Remember'}</strong>${esc(remember)}</p></div>`:''}${card.officialNl||card.contextNl?`<details class="details road-guide-official"><summary>${dutch?'Officiële Nederlandse tekst':'Official Dutch text'}</summary>${card.officialNl?`<p lang="nl">${esc(card.officialNl)}</p>`:''}${card.contextNl&&card.contextNl!==card.officialNl?`<p lang="nl">${esc(card.contextNl)}</p>`:''}</details>`:''}<div class="road-guide-card-links">${sourceUrl?`<a href="${esc(sourceUrl)}" target="_blank" rel="noopener">${dutch?'Wegcode · artikel':'Wegcode · article'} ${esc(card.article||'')}</a>`:''}${linkedLessons.map(lesson=>`<a href="#lesson/${lesson.id}">${dutch?'Les':'Lesson'} ${lesson.id}: ${esc(lesson.title)}</a>`).join('')}</div></div></article>`;
}
function roadGuideResultsHTML(){
 const cards=filteredVisualGuide(),dutch=roadGuideState.language==='nl';
 if(!cards.length)return `<section class="empty-state card"><h2>${dutch?'Geen afbeeldingen gevonden':'No matching illustrations'}</h2><p>${dutch?'Probeer een andere naam, bordcode of categorie.':'Try another name, sign code or category.'}</p><button class="button secondary" data-guide-reset>${dutch?'Filters wissen':'Clear filters'}</button></section>`;
 const shown=cards.slice(0,roadGuideState.limit);
 return `<div class="road-guide-grid">${shown.map(card=>roadGuideCardHTML(card)).join('')}</div>${cards.length>shown.length?`<div class="road-guide-more"><p class="muted small">${dutch?`${shown.length} van ${cards.length} weergegeven`:`Showing ${shown.length} of ${cards.length}`}</p><button class="button secondary" data-guide-more>${dutch?'Meer afbeeldingen':'Show more illustrations'}</button></div>`:''}`;
}
function roadGuideCountText(){
 const count=filteredVisualGuide().length;
 return roadGuideState.language==='nl'?`${count} van ${VISUAL_GUIDE.length} leerkaarten`:`${count} of ${VISUAL_GUIDE.length} learning cards`;
}
function roadGuideView(){
 const routeKey=route();
 if(roadGuideState.routeKey!==routeKey){const params=new URLSearchParams(routeKey.split('?')[1]||'');roadGuideState.lesson=getLesson(params.get('lesson'))?String(Number(params.get('lesson'))):'all';roadGuideState.search='';roadGuideState.group='all';roadGuideState.routeKey=routeKey;roadGuideState.limit=36;}
 const dutch=roadGuideState.language==='nl',groups=[...new Set(VISUAL_GUIDE.map(card=>card.group).filter(Boolean))];
 const checkedOn=visualGuideMeta.checkedOn||VISUAL_GUIDE.find(card=>card.checkedOn)?.checkedOn;
 return layout(`${intro(dutch?'Verkeersborden & wegmarkeringen':'Signs & road markings',dutch?'Bekijk de afbeelding, leer de betekenis en koppel de regel aan je lessen.':'Study the picture, learn its meaning and connect the rule to your lessons.')}<section class="road-guide-intro card"><div><p>${dutch?'Afbeeldingen en officiële Nederlandse uitleg uit de Wegcode. De Engelse uitleg en geheugensteuntjes helpen je de regels te oefenen.':'Illustrations and official Dutch explanations from Wegcode. English explanations and reminders help you practise the rules.'}</p>${checkedOn?`<p class="muted small">${dutch?'Bron gecontroleerd':'Source checked'}: ${esc(checkedOn)}.</p>`:''}</div><a href="#quiz-setup" class="text-link">${icon('quiz')}${dutch?'Oefen met beeldvragen':'Practise picture questions'}</a></section><section class="road-guide-controls card" aria-label="${dutch?'Filters voor afbeeldingen':'Illustration filters'}"><div class="road-guide-search field"><label for="guide-search">${dutch?'Zoeken op naam, bordcode of regel':'Search a name, sign code or rule'}</label><input id="guide-search" type="search" value="${esc(roadGuideState.search)}" placeholder="${dutch?'Bijv. B1, fietspad, doorgetrokken':'For example: B1, cycle path, doorgetrokken'}" autocomplete="off"></div><div class="field"><label for="guide-group">${dutch?'Categorie':'Category'}</label><select id="guide-group"><option value="all">${dutch?'Alle categorieën':'All categories'}</option>${groups.map(group=>`<option value="${esc(group)}" ${roadGuideState.group===group?'selected':''}>${esc(visualGuideGroupLabel(group))}</option>`).join('')}</select></div><div class="field"><label for="guide-lesson">${dutch?'Bijbehorende les':'Related lesson'}</label><select id="guide-lesson"><option value="all">${dutch?'Alle lessen':'All lessons'}</option>${lessons.filter(lesson=>VISUAL_GUIDE.some(card=>(card.lessonIds||[]).includes(lesson.id))).map(lesson=>`<option value="${lesson.id}" ${roadGuideState.lesson===String(lesson.id)?'selected':''}>${dutch?'Les':'Lesson'} ${lesson.id} · ${esc(lesson.title)}</option>`).join('')}</select></div><div class="road-guide-language" role="group" aria-label="${dutch?'Taal van de uitleg':'Explanation language'}"><button class="filter-chip ${dutch?'':'active'}" data-guide-language="en" aria-pressed="${!dutch}">English</button><button class="filter-chip ${dutch?'active':''}" data-guide-language="nl" aria-pressed="${dutch}">Nederlands</button></div></section><div class="road-guide-result-heading"><p id="guide-count" role="status" aria-live="polite">${roadGuideCountText()}</p><button class="text-link" data-guide-reset>${dutch?'Filters wissen':'Clear filters'}</button></div><div id="guide-results">${roadGuideResultsHTML()}</div>`, 'road-guide',dutch?'Verkeersborden & wegmarkeringen':'Signs & road markings');
}
function bindRoadGuideResults(){
 $$('[data-guide-more]').forEach(button=>button.onclick=()=>{roadGuideState.limit+=36;updateRoadGuideResults();});
 $$('[data-guide-reset]').forEach(button=>button.onclick=()=>{roadGuideState.search='';roadGuideState.group='all';roadGuideState.lesson='all';roadGuideState.limit=36;$('#guide-search').value='';$('#guide-group').value='all';$('#guide-lesson').value='all';updateRoadGuideResults();});
}
function updateRoadGuideResults(){
 const results=$('#guide-results');if(!results)return;
 results.innerHTML=roadGuideResultsHTML();$('#guide-count').textContent=roadGuideCountText();bindRoadGuideResults();
}
function bindRoadGuide(){
 const search=$('#guide-search');if(!search)return;
 search.oninput=()=>{roadGuideState.search=search.value;roadGuideState.limit=36;updateRoadGuideResults();};
 $('#guide-group').onchange=event=>{roadGuideState.group=event.target.value;roadGuideState.limit=36;updateRoadGuideResults();};
 $('#guide-lesson').onchange=event=>{roadGuideState.lesson=event.target.value;roadGuideState.limit=36;updateRoadGuideResults();};
 $$('[data-guide-language]').forEach(button=>button.onclick=()=>{roadGuideState.language=button.dataset.guideLanguage;render();$(`[data-guide-language="${roadGuideState.language}"]`)?.focus();});
 bindRoadGuideResults();
}
function dutchModeHTML(){return `<section class="dutch-voice-card card"><div><span class="pill blue">Nederlands op het scherm · English voice only</span><h2>Read Dutch. Hear only English.</h2><p>Inspect the image while the English voice reads the question and all three choices. The screen keeps the Dutch wording. This study mode plays no Dutch audio.</p><p class="small muted">Choose untimed practice with feedback, or 50 questions with 15 seconds after each English reading. Device voices are required for narration.</p></div><div class="dutch-mode-actions"><button class="button dark" data-action="dutch-practice">${icon('volume')}Untimed · Dutch + English voice</button><button class="button secondary" data-action="dutch-exam">${icon('clock')}Timed · Dutch + English voice</button></div></section>`;}
function targetedPracticeHTML(){const topics=[...new Set(readinessQuestions().map(questionTopic))];return `<section class="targeted-practice"><div class="section-head"><div><h2>Practise the detail that changes the answer</h2><p>Read the picture, then compare the exact conditions in all three choices.</p></div></div><div class="topic-practice-grid">${topics.map(topic=>{const count=readinessQuestions().filter(q=>questionTopic(q)===topic).length;return `<button class="topic-practice card" data-action="topic-practice" data-topic="${esc(topic)}"><strong>${esc(topicLabel(topic))}</strong><span>${count} picture questions ${icon('chevron')}</span></button>`;}).join('')}</div></section>`;}
function topicPerformanceHTML(answers=null){
 const stats=answers?answers.reduce((result,a)=>{const q=quiz.questions.find(x=>x.id===a.id),topic=questionTopic(q);result[topic]??={attempts:0,correct:0};result[topic].attempts++;if(a.correct)result[topic].correct++;return result;},{}):(state.topicStats||{});
 const entries=Object.entries(stats).filter(([,v])=>v.attempts).sort((a,b)=>(a[1].correct/a[1].attempts)-(b[1].correct/b[1].attempts));if(!entries.length)return '';
 return `<section class="topic-performance card"><h2>${answers?'This round by topic':'Your visual practice by topic'}</h2><p class="small muted">${answers?'Use the lowest scores to choose your next focused round.':'Answers recorded since this visual upgrade. Repeated questions count as new attempts.'}</p><div class="topic-performance-list">${entries.map(([topic,value])=>`<div class="topic-performance-row"><span>${esc(topicLabel(topic))}</span><strong>${value.correct}/${value.attempts}</strong>${track(Math.round(value.correct/value.attempts*100))}<button class="text-link" data-action="topic-practice" data-topic="${esc(topic)}">Practise${icon('chevron')}</button></div>`).join('')}</div></section>`;
}
function practice(){const mistakes=imageMistakes();return layout(`${intro('Learn to read the whole picture.','Every test question has an image. Find the decisive detail and compare the exact wording.')}<div class="mode-cards"><section class="mode-card card">${icon('quiz')}<h2>Picture practice with clear reasons</h2><p>Inspect a scene, choose an answer, then see the decisive visual clue and why each choice is right or wrong.</p><a href="#quiz-setup" class="button dark">Choose a picture quiz</a></section><section class="mode-card card review-card">${icon('refresh')}<h2>Give tricky pictures another go</h2><p>${mistakes.length?`${mistakes.length} picture questions are waiting for another look. Correct answers remove them from your review list.`:'Picture questions you miss will appear here for another try.'}</p><button class="button secondary" data-action="mistakes-quiz" ${mistakes.length?'':'disabled'}>Review ${mistakes.length||'my'} pictures</button>${state.mistakes.length>mistakes.length?'<p class="small muted">Earlier text-only recall mistakes remain saved in your lesson history.</p>':''}</section></div>${dutchModeHTML()}${targetedPracticeHTML()}${topicPerformanceHTML()}${additionalPracticeHTML()}<div class="section-head"><div><h2>Recent practice</h2><p>Your own progress, one round at a time.</p></div></div>${historyHTML('quiz')}`, 'practice','Picture practice');}

function quizSetup(){const params=new URLSearchParams(location.hash.split('?')[1]||''),selectedTopic=params.get('topic')||'all';return layout(`${intro('Make this picture quiz yours.','Choose a topic, a language mode and a length. Every question includes an image.')}<section class="quiz-config card"><h2>Inspect. Decide. Understand.</h2><p class="muted small">${imageQuestions().length} picture questions available, including ${imageQuestions().filter(q=>q.examReadiness).length} detailed scene questions. Question order and answer positions change each round. The feedback shows the image clue and the conditions that rule out the other choices.</p><form id="quiz-config"><div class="form-grid"><div class="field"><label for="quiz-topic">What would you like to practise?</label><select id="quiz-topic"><option value="all">All topics · full picture bank</option><option value="pictures">Picture questions · all sections</option><option value="scenarios">Traffic scenarios · all sections</option>${[...new Set(readinessQuestions().map(questionTopic))].map(topic=>`<option value="topic:${esc(topic)}" ${selectedTopic===topic?'selected':''}>${esc(topicLabel(topic))}</option>`).join('')}${chapters.map(c=>`<option value="${esc(c.id)}">${esc(c.number)} · ${esc(c.title)}</option>`).join('')}</select></div><div class="field"><label for="quiz-length">How many questions?</label><select id="quiz-length"><option value="5">5 · a quick round</option><option value="10" selected>10 · a focused round</option><option value="20">20 · a longer round</option></select></div><div class="field"><label for="quiz-audio">Text and voice</label><select id="quiz-audio"><option value="text">English text · untimed</option><option value="nl-en-only">Dutch text · English voice only · untimed</option></select></div></div><button class="button dark" type="submit">${icon('play')}Start picture practice</button></form></section><p class="legal-foot">Original study scenes and questions based on the current rules. These are not the official exam images or question bank.</p>${additionalPracticeHTML()}`, 'practice','Picture quiz setup');}

function historyHTML(mode){const results=state.results.filter(r=>mode==='exam'?r.mode!=='quiz':r.mode==='quiz').slice(0,6);if(!results.length)return `<section class="empty-state card">${icon(mode==='exam'?'headphones':'quiz')}<h3>Your first result will go here.</h3><p>${mode==='exam'?'Use the simulator when you’re ready to practise the exam rhythm.':'Start with a short quiz. You do not have to know everything first.'}</p></section>`;return `<div class="history-list">${results.map(r=>`<div class="history-row card"><div><strong>${r.mode==='quiz'?(r.screenLanguage==='nl'?'Dutch pictures · English voice':'Picture practice'):r.mode==='text-exam'?'Timed picture text':r.audioMode==='nl-en-only'?'Dutch pictures · English voice · timed':'Timed picture audio'}</strong><small>${new Date(r.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} · ${r.total} questions · ${r.correct} correct</small></div><span class="history-score">${r.score}/${r.total}${r.mode!=='quiz'?`<small>${r.score>=41?'Pass level reached':'Keep practising'}</small>`:''}</span></div>`).join('')}</div>`;}
function examSetup(){return layout(`${intro('Practise the picture exam.','50 image questions. Inspect the scene and decide from the exact conditions.')}<div class="exam-info"><section class="exam-info-main card"><span class="pill blue">${icon('headphones')}Flanders · image-based simulation</span><h2 style="margin-top:18px">Find the clue before choosing.</h2><p class="muted">Every question includes an image. The simulation balances topics across the full picture bank, covering the core rules and the new detailed scenes.</p><div class="exam-stats"><div class="exam-stat"><strong>50</strong><span>image questions</span></div><div class="exam-stat"><strong>15 s</strong><span>after narration</span></div><div class="exam-stat"><strong>41/50</strong><span>pass threshold</span></div></div><ul class="exam-rules"><li>Choose Dutch on screen with English voice only, Dutch then English narration, English narration, or timed English text.</li><li>A wrong ordinary answer or any unanswered question costs 1 point. A wrong answer on a marked 3rd/4th-degree offence or maximum-speed violation costs 5.</li><li>There is one answer per question. In timed modes, explanations and decisive image clues appear after the round.</li><li>These are original teaching scenes. The official question bank and recordings belong to the exam operator; browser voices and scenes are study approximations.</li></ul><form id="exam-config"><div class="form-grid"><div class="field"><label for="exam-audio">Screen and audio mode</label><select id="exam-audio"><option value="nl-en-only" ${state.voiceMode==='nl-en-only'?'selected':''}>Dutch text · English voice only</option><option value="nl-en" ${state.voiceMode==='nl-en'?'selected':''}>Dutch text · Dutch, then English voice</option><option value="en" ${state.voiceMode==='en'?'selected':''}>English text · English voice</option><option value="text">Timed English text · no audio</option></select></div><div class="field"><label>Check your sound</label><button class="button secondary" type="button" data-action="test-audio">${icon('volume')}Test selected audio</button></div></div><p id="audio-test-status" class="settings-note" role="status">${voiceSupportText()}</p><p class="settings-note" style="margin-top:10px">Audio uses your device’s speech voices. English-only modes require an English voice. Dutch-then-English also requires a Dutch voice. <a href="https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices" target="_blank" rel="noopener">Windows voice setup</a>.</p><button class="button dark" type="submit" style="margin-top:19px">${icon('play')}Start 50-picture simulation</button></form></section><aside class="exam-side card"><span class="eyebrow">READ THE CONDITIONS</span><h3>A small detail can change the rule</h3><p>A blue beacon alone and a beacon with the special siren are different conditions. Read the question and inspect every visible signal.</p><p>For route signs, follow the arrow and lane layout. A destination name alone does not tell you whether you stay on the motorway.</p><p>In a dangerous situation, compare safe reactions in this scene. A generally sensible statement may fail to answer what the picture requires.</p><a href="${esc(source('exam').url)}" target="_blank" rel="noopener">Check the official Flemish exam arrangements</a><p class="settings-note">If this was your second failed attempt, check the official requirement for 12 hours of recognised theory lessons before the next attempt.</p></aside></div>${dutchModeHTML()}${targetedPracticeHTML()}${additionalPracticeHTML()}<div class="section-head"><h2>Your simulations</h2></div>${historyHTML('exam')}`, 'exam','Image exam simulator');}

function voiceSupportText(){
 const mode=$('#exam-audio')?.value||state.voiceMode;
 if(mode==='text')return 'Timed text does not need any audio voices.';
 if(!('speechSynthesis' in window))return speechFailureText({code:'unsupported'});
 const voices=speechSynthesis.getVoices();
 if(!voices.length)return 'Checking browser voices. Use the sound test to let them finish loading.';
 const missing=(mode==='nl-en'?['nl','en']:['en']).find(lang=>!speechVoice(lang,voices));
 return missing?speechFailureText({code:'missing-voice',lang:missing}):`${mode==='nl-en'?'Dutch and English voices are':'An English voice is'} available. Test the selected audio mode before you start.`;
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function presentQuestion(q){
 // A session owns this order. Never shuffle during rendering or an audio retry.
 const order=shuffle(q.options.map((_,i)=>i));
 return {...q,options:order.map(i=>q.options[i]),nlOptions:order.map(i=>q.nlOptions[i]),optionExplanations:q.optionExplanations?order.map(i=>q.optionExplanations[i]):undefined,answer:order.indexOf(q.answer)};
}
function additionalPracticeHTML(){return '<p class="legal-foot">This app uses an original practice bank. Try unfamiliar questions on <a href="https://www.mijnrijbewijsb.be/studeren/" target="_blank" rel="noopener">Mijn rijbewijs B</a> as another check of your exam readiness.</p>';}
function questionSourceHTML(q){
 if(!q.sourceUrl)return '';
 try{if(new URL(q.sourceUrl).protocol!=='https:')return '';}catch{return '';}
 return `<a class="text-link small" href="${esc(q.sourceUrl)}" target="_blank" rel="noopener">Check the rule${q.ruleReference?' · '+esc(q.ruleReference):''}</a>`;
}
function safeHttps(value){try{return new URL(value).protocol==='https:'?value:null;}catch{return null;}}
function questionImageHTML(q,solved=false){
 if(!q.image)return '';
 const m=assetMeta.find(x=>x.file===q.image);
 const alt=solved?(q.imageAlt||'Review the road scene and its decisive details'):'Question illustration. Inspect the road users, signs, markings and displayed details.';
 return `<figure class="question-image ${m?.kind==='photo'?'photo':''}"><button type="button" class="question-image-zoom" data-action="zoom-image" data-image="${esc(q.image)}" aria-label="Enlarge question image"><img src="assets/${esc(q.image)}" alt="${esc(alt)}" loading="eager"><span>${icon('focus')}View larger image</span></button></figure>`;
}
function answerReasoningHTML(q){
 const clue=q.visualCue||q.imageEvidence;
 return `${clue?`<div class="visual-clue"><strong>${icon('focus')}The decisive image clue</strong><p>${esc(Array.isArray(clue)?clue.join(' '):clue)}</p></div>`:''}${q.optionExplanations?.length?`<div class="option-reasons"><h3>Why the three choices differ</h3><ol>${q.options.map((option,i)=>`<li class="${i===q.answer?'reason-correct':''}"><strong>${String.fromCharCode(65+i)}. ${esc(option)}${i===q.answer?' · correct':''}</strong><p>${esc(q.optionExplanations[i])}</p></li>`).join('')}</ol></div>`:''}`;
}
function enlargeQuestionImage(file,caption){
 imageZoomKey=quizContextKey();
 const timed=route()==='quiz'&&quiz?.mode==='exam'&&!quiz.finished;
 const guide=caption||'Inspect signs, arrows, road markings and the position of each road user.';
 openModal(`<button class="modal-close" data-close-modal aria-label="Close image">${icon('close')}</button>
  <h2 id="modal-title">Inspect the image</h2>
  <div class="enlarged-image-scroll"><img src="assets/${esc(file)}" alt="${esc(caption||'Question illustration enlarged for inspection.')}"></div>
  <p class="small">${esc(guide)}${timed?' The answer timer continues while this image is open.':''}</p>
  <button class="button secondary" data-close-modal>${caption?'Back to lesson':'Back to question'}</button>`,{preserveAudio:true,wide:true});
}

function isOriginalScene(file){return /^exam-scene-\d+\.svg$/.test(file||'')||QUESTIONS.some(q=>q.image===file&&q.examReadiness);}
function originalSceneCreditsHTML(){
 const scenes=[...new Set(QUESTIONS.filter(q=>q.image&&q.examReadiness).map(q=>q.image))];if(!scenes.length)return '';
 return `<section class="updates-list card"><h2>Original practice diagrams</h2><p class="muted small" style="margin-top:13px">${scenes.length} local vector scenes were created for this Drive B course. They are original teaching diagrams, not official exam photographs or official question-bank images. Road layouts, road-user positions, route panels and document examples are simplified to practise reading the deciding detail.</p><p class="muted small" style="margin-top:12px">Each question links to the rule used for its answer. Diagram credits appear after you answer, alongside the image clue and choice explanations.</p><p class="muted small" style="margin-top:12px">An illustration can teach the rule without reproducing the real exam’s exact visual style or difficulty. Use unfamiliar questions from the official learning resources as an additional readiness check.</p></section>`;
}
function imageSourceHTML(file){
 const m=assetMeta.find(x=>x.file===file);
 if(isOriginalScene(file))return `<p class="image-attribution">Original teaching diagram · ${esc(m?.author||'Created for the Drive B course')}${m?.license?' · '+esc(m.license):''}. This is not an official exam image.</p>`;
 if(!m||!safeHttps(m.sourceUrl))return '';
 return `<p class="image-attribution">Image: ${esc(m.author||'Unknown author')} · <a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener">Source</a>${safeHttps(m.licenseUrl)?` · <a href="${esc(m.licenseUrl)}" target="_blank" rel="noopener">${esc(m.license)}</a>`:''}${m.changes?`<br>${esc(m.changes)}`:''}</p>`;
}
function isWegcodeAsset(asset){return /^Wegcode(?:\.be|\b)/i.test(asset.source||'');}
function internetImageCreditsHTML(){
 const images=assetMeta.filter(m=>safeHttps(m.sourceUrl)&&!isWegcodeAsset(m));
 if(!images.length)return '';
 return `<section class="updates-list card"><h2>Internet image credits</h2><p class="muted small">These reusable images are stored with the app. Each retains its author, source and licence. Signs are checked against the current Belgian rules.</p><div class="image-credits-grid">${images.map(m=>`<article class="image-credit-card"><img src="assets/${esc(m.file)}" alt="${esc(m.label)}" loading="lazy"><h3>${esc(m.label)}</h3>${imageSourceHTML(m.file)}</article>`).join('')}</div></section>`;
}
function visualGuideSourceHTML(){
 if(!VISUAL_GUIDE.length)return '';
 const images=assetMeta.filter(asset=>isWegcodeAsset(asset));
 const checkedOn=visualGuideMeta.checkedOn||VISUAL_GUIDE.find(card=>card.checkedOn)?.checkedOn;
 return `<section class="updates-list card"><h2>Wegcode visual learning guide</h2><p class="muted small" style="margin-top:13px">${VISUAL_GUIDE.length} learning cards cover ${images.length} local illustrations from the Belgian road regulations. Each card links to its article and keeps the official Dutch explanation alongside the study explanation.${checkedOn?` Source checked: ${esc(checkedOn)}.`:''}</p>${images.find(asset=>asset.rightsNote)?.rightsNote?`<p class="muted small" style="margin-top:12px">${esc(images.find(asset=>asset.rightsNote).rightsNote)}</p>`:''}<a href="#road-guide" class="text-link" style="margin-top:12px">Open signs & road markings${icon('chevron')}</a></section>`;
}
function startQuiz(mode,pool,count,audio='text'){
 const visualPool=pool.filter(q=>q.image);
 if(!visualPool.length){toast('There are no picture questions in this selection yet. Choose another topic.');return;}
 if(mode!=='quiz'&&visualPool.length<Math.min(count,50)){toast('A full simulation needs enough picture questions for the requested round. Use focused practice for this selection.');return;}
 stopAudio();stopTimer();closeModal();quiz={mode,questions:shuffle(visualPool).slice(0,Math.min(count,50)).map(presentQuestion),poolIds:visualPool.map(q=>q.id),index:0,answers:[],selected:null,revealed:false,started:Date.now(),audio,screenLanguage:['nl-en','nl-en-only'].includes(audio)?'nl':'en',phase:audio==='text'?'answering':'ready',remaining:15,deadline:null,finished:false,allowAdvance:false};
 location.hash='quiz';if(route()==='quiz')render();
 if(mode!=='quiz'&&audio==='text')beginCountdown();
 else if(mode==='quiz'&&audio!=='text')beginNarration();
}

function quizView(){
 if(!quiz)return layout(`${intro('Ready for a new picture round?','Your completed results and lesson progress are saved.')}<a class="button dark" href="#practice">Choose picture practice</a>`, 'practice','Practice');
 if(quiz.finished)return quizResults();
 const q=quiz.questions[quiz.index],exam=quiz.mode!=='quiz',last=quiz.index===quiz.questions.length-1,hasAudio=quiz.audio!=='text',displayText=dutchScreen()?q.nl:q.text,displayOptions=dutchScreen()?q.nlOptions:q.options,chosen=quiz.selected;
 const answerClass=i=>!exam&&quiz.revealed?(i===q.answer?'correct':i===chosen?'wrong':''):i===chosen?'selected':'';
 const audioStatus=()=>`<div class="audio-status" id="audio-status">${icon('headphones')}<span id="audio-status-text">${quiz.phase==='ready'?'Press play when you are ready.':quiz.phase==='narrating'?(quiz.audio==='nl-en'?'Listening: Dutch, then English.':'Listening: English voice only.'):quiz.phase==='blocked'?esc(quiz.audioError||'Audio could not finish. Retry or continue without audio.'):exam?'Choose and confirm your answer.':'English reading complete. Take your time.'}</span>${!quiz.revealed&&['ready','blocked'].includes(quiz.phase)?`<button class="text-link" data-action="begin-audio">${quiz.phase==='blocked'?'Retry audio':'Play question'}</button>`:''}${!exam&&!quiz.revealed&&quiz.phase==='answering'&&hasAudio?'<button class="text-link" data-action="begin-audio">Replay English</button>':''}${!quiz.revealed&&quiz.phase!=='answering'?`<button class="text-link" data-action="use-text">${exam?'Use timed text':'Continue without audio'}</button>`:''}</div>`;
 return layout(`<div class="quiz-layout"><div class="quiz-top"><div><span class="eyebrow">${exam?'PICTURE EXAM SIMULATION':dutchScreen()?'DUTCH TEXT · ENGLISH VOICE ONLY':'PICTURE PRACTICE'}</span><strong>Question ${quiz.index+1} of ${quiz.questions.length}</strong>${track(Math.round(quiz.index/quiz.questions.length*100))}</div>${exam?`<div><span class="timer ${quiz.phase==='narrating'||quiz.phase==='ready'||quiz.phase==='blocked'?'waiting':quiz.remaining<=5?'urgent':''}" id="exam-timer" aria-label="Answer time">${icon('clock')}<span>${quiz.phase==='narrating'?'Listening':quiz.phase==='blocked'?'Audio paused':quiz.phase==='ready'?'Ready':`${quiz.remaining}s`}</span></span></div>`:''}<button class="button ghost" data-action="exit-quiz">Exit</button></div><section class="quiz-question card">${exam||hasAudio?audioStatus():''}${exam?`<div class="timer-track"><span id="timer-bar" style="width:${quiz.phase==='answering'?quiz.remaining/15*100:100}%"></span></div>`:''}${!exam?`<span class="pill">${esc(topicLabel(questionTopic(q)))}</span>`:''}<h2 lang="${dutchScreen()?'nl':'en'}">${esc(displayText)}</h2>${questionImageHTML(q,quiz.revealed)}<p class="image-inspection-note">Inspect the whole image. You can enlarge it before answering.</p><div class="choices" lang="${dutchScreen()?'nl':'en'}">${displayOptions.map((x,i)=>choiceHTML(x,i,answerClass(i),quiz.revealed||exam&&quiz.phase!=='answering'||!exam&&quiz.phase==='narrating')).join('')}</div>${!exam&&quiz.revealed?`<div class="answer-feedback ${chosen===q.answer?'':'wrong'}"><strong>${icon(chosen===q.answer?'check':'leaf')}${chosen===q.answer?'Correct. Here’s why.':'Use the deciding detail to compare the choices.'}</strong><p>${esc(q.explanation)}</p>${dutchScreen()?`<p class="review-translation"><strong>English question:</strong> ${esc(q.text)}</p>`:''}${answerReasoningHTML(q)}${questionSourceHTML(q)}${imageSourceHTML(q.image)}<a href="#lesson/${q.lesson}" data-action="review-lesson" data-lesson="${q.lesson}">Review: ${esc(getLesson(q.lesson)?.title||`Lesson ${q.lesson}`)}</a></div>`:''}<div class="question-footer">${exam?`<button class="button dark exam-submit" data-action="confirm-answer" ${chosen===null||quiz.phase!=='answering'?'disabled':''}>Confirm answer</button>`:`<span class="small">${quiz.revealed?'Compare the reasons before moving on.':'No countdown in this practice round.'}</span><button class="button dark" data-action="${quiz.revealed?'next-question':'check-quiz-answer'}" ${chosen===null&&!quiz.revealed?'disabled':''}>${quiz.revealed?(last?'See my result':'Next question'):'Check answer'}</button>`}</div></section><p class="legal-foot">${exam?'The 15-second timer begins after narration. Results and explanations follow the full round.':'Original study scenes · Image clues and answer reasons appear after you decide.'}</p></div>`,exam?'exam':'practice',exam?'Picture exam simulation':'Picture practice');
}

function recordAnswer(answer){const q=quiz.questions[quiz.index],correct=answer===q.answer;quiz.answers.push({id:q.id,answer,correct,penalty:correct?0:quiz.mode==='quiz'||answer===null?1:q.major?5:1});updateMistake(q,correct);save();}

function updateMistake(q,correct){if(correct){state.correctCounts[q.id]=(state.correctCounts[q.id]||0)+1;state.mistakes=state.mistakes.filter(id=>id!==q.id);}else if(!state.mistakes.includes(q.id))state.mistakes.push(q.id);if(q.image){const topic=questionTopic(q);state.topicStats??={};const totals=state.topicStats[topic]||{attempts:0,correct:0};state.topicStats[topic]={attempts:totals.attempts+1,correct:totals.correct+(correct?1:0)};}}

function advanceQuestion(){stopAudio();stopTimer();if(quiz.index+1>=quiz.questions.length){finishQuiz();return;}quiz.index++;quiz.selected=null;quiz.revealed=false;quiz.phase=quiz.audio==='text'?'answering':'ready';quiz.remaining=15;quiz.deadline=null;render();if(quiz.mode!=='quiz'&&quiz.audio==='text')beginCountdown();else if(quiz.audio!=='text')beginNarration();window.scrollTo({top:0,behavior:'instant'});}

function finishQuiz(){stopAudio();stopTimer();quiz.finished=true;quiz.phase='finished';const correct=quiz.answers.filter(x=>x.correct).length;const score=Math.max(0,quiz.questions.length-quiz.answers.reduce((a,x)=>a+x.penalty,0));const r={mode:quiz.mode==='quiz'?'quiz':quiz.audio==='text'?'text-exam':'exam',date:new Date().toISOString(),score,total:quiz.questions.length,correct,screenLanguage:quiz.screenLanguage,audioMode:quiz.audio};state.results.unshift(r);state.results=state.results.slice(0,100);save();render();}
function quizResults(){const exam=quiz.mode!=='quiz',correct=quiz.answers.filter(x=>x.correct).length,score=Math.max(0,quiz.questions.length-quiz.answers.reduce((a,x)=>a+x.penalty,0)),wrong=quiz.answers.filter(x=>!x.correct);return layout(`<section class="result-card card"><div class="result-symbol">${icon(exam&&score>=41?'trophy':wrong.length?'leaf':'spark')}</div><span class="pill ${exam&&score<41?'orange':'green'}">${exam?(score>=41?'Pass level reached':'Another step in your preparation'):'Practice complete'}</span><h1 style="margin-top:17px">${exam?(score>=41?'A confident practice run.':'You know what to practise next.'):wrong.length?'Every check helps it stick.':'That was a clean run.'}</h1><div class="result-score">${score}<span> / ${quiz.questions.length}</span></div><p>${correct} correct answers · ${wrong.length} to revisit${exam?`<br>${quiz.answers.filter(a=>!a.correct&&a.penalty===5).length} five-point mistakes · pass threshold 41/50`:''}</p><div class="result-actions"><button class="button dark" data-action="retry-quiz">${icon('refresh')}Try another round</button>${wrong.length?'<button class="button secondary" data-action="result-review">Practise these mistakes</button>':''}<a class="button secondary" href="#progress">My progress</a></div>${quiz.answers.length?`<div class="section-head"><h2>Review the picture clues</h2></div><div class="review-list">${[...wrong,...quiz.answers.filter(a=>a.correct)].map(a=>{const q=quiz.questions.find(q=>q.id===a.id);return `<details class="review-item decision-review" ${a.correct?'':'open'}><summary>${a.correct?'Correct':'Revisit'} · ${esc(q.text)}</summary><div class="decision-review-body"><span class="pill ${exam&&q.major?'orange':''}">${a.correct?'Correct decision':a.answer===null?'No answer in time':'To revisit'}${a.penalty===5?' · −5 points':''}</span><h3>${esc(q.text)}</h3>${questionImageHTML(q,true)}${dutchScreen()?`<p lang="nl">${esc(q.nl)}</p>`:''}<p>Your answer: ${a.answer===null?'No answer':esc(q.options[a.answer])}</p><p><strong>Correct: ${esc(q.options[q.answer])}</strong></p><p style="margin-top:7px">${esc(q.explanation)}</p>${answerReasoningHTML(q)}${questionSourceHTML(q)}${imageSourceHTML(q.image)}${a.penalty===5?`<p style="margin-top:7px"><strong>Five-point reason:</strong> ${esc(q.severityReason)} · <a href="${esc(source('degrees').url)}" target="_blank" rel="noopener">Offence classification</a></p>`:''}<a class="text-link" href="#lesson/${q.lesson}">Review lesson ${q.lesson}${icon('chevron')}</a></div></details>`;}).join('')}</div>`:''}</section>${topicPerformanceHTML(quiz.answers)}${exam?additionalPracticeHTML():''}`,exam?'exam':'practice','Your result');}
function progressView(){return layout(`${intro('Look how far you’ve come.','Lesson completion, practice results, and a clear next step.')}<section class="progress-overview card">${ring(percentage())}<div><h2>${state.completed.length} lessons complete. ${lessons.length-state.completed.length} to explore.</h2><p>Lesson progress measures the cards you’ve studied and checked. Quiz scores help you decide what to revisit; they do not automatically mark a lesson complete.</p><a class="button dark" href="#lesson/${nextLesson().id}" style="margin-top:17px" data-start-session>Continue my learning</a></div></section>${chapters.map(c=>{const n=c.lessons.filter(id=>state.completed.includes(id)).length;return `<section class="chapter-progress card"><div><h3>${c.number} · ${esc(c.title)}</h3><p>${n} of ${c.lessons.length} lessons complete</p></div>${track(Math.round(n/c.lessons.length*100))}<a class="text-link" href="#chapter/${c.id}">${n===c.lessons.length?'Review':'Continue'}${icon('chevron')}</a></section>`;}).join('')}<div class="section-head"><h2>Exam practice</h2></div>${historyHTML('exam')}<div class="section-head"><h2>Picture practice</h2></div>${historyHTML('quiz')}${topicPerformanceHTML()}<section class="storage-card card"><div><h3>${icon('lock')}Your progress stays with you</h3><p>Saved locally in this browser on this device. Clearing browser data removes it. Export a backup if you want to keep it or transfer it to another browser.</p></div><div class="storage-actions"><button class="button secondary" data-action="export">${icon('download')}Export</button><button class="button secondary" data-action="import">${icon('upload')}Import</button><button class="button ghost" data-action="reset">Reset</button><input type="file" id="import-file" accept="application/json,.json" hidden></div></section>`, 'progress','My progress');}
function sourcesView(){return layout(`${intro('Your book, brought up to date.','A clear trail from the SourceBook to current official guidance.',`<span class="pill green">Visual research update · 31 Oct 2026</span>`)}<section class="source-intro card"><p><strong>Your course combines the 239-page SourceBook with current-rule research across ${lessons.length} lessons.</strong> Its PDF metadata dates to 27 August 2022. The English explanations are rewritten for focused study, with source-linked illustrations and ${QUESTIONS.length} original bilingual questions. ${imageQuestions().filter(q=>q.examReadiness).length} detailed scene questions support image-only test practice.</p></section><div class="source-grid"><section class="source-card card"><span class="pill">YOUR ORIGINAL REFERENCE</span><h3>SourceBook.pdf</h3><p>Page references use the PDF’s 1-based page numbers. Every extracted image retains its page credit. The book’s illustrations come from the reference material; older wording is checked against current rules.</p><a href="https://github.com/molntam/BelgianDrivingLicenseTheoryAPP/blob/main/source/SourceBook.pdf" target="_blank" rel="noopener">Open your SourceBook on GitHub</a></section>${sources.map(s=>`<section class="source-card card"><span class="pill">${esc(s.publisher)}</span><h3>${esc(s.title)}</h3><p>${esc(s.note)}</p><a href="${esc(s.url)}" target="_blank" rel="noopener">Read the source${icon('chevron')}</a></section>`).join('')}</div><section class="updates-list card"><h2>What changed from the book?</h2><ul><li><strong>Cycle zones:</strong> current cycle-zone rules continue until an end sign. The book’s old “bicycle street ends at the next junction” shortcut is removed.</li><li><strong>Regional speeds:</strong> the book’s generic 50 km/h built-up summary is corrected with Flanders/Wallonia 50 and Brussels built-up areas normally 30. On ordinary roads outside town, Flanders and Brussels normally use 70, Wallonia normally 90.</li><li><strong>Phones:</strong> the current rule covers holding, using or manipulating a mobile device with a screen when it is not secured in a suitable holder, including while waiting at traffic lights.</li><li><strong>Tyres:</strong> the book’s mileage-only replacement statement is removed. Wear, damage, age and manufacturer guidance matter; cold pressures come from the vehicle specification.</li><li><strong>Stopping distances:</strong> fixed charts are treated as examples, not guaranteed stopping distances. Reaction, grip, weather and tyres all affect a real stop.</li><li><strong>Electric scooters:</strong> current cyclist treatment and the September 2026 helmet requirement for devices designed above 20 km/h are added.</li><li><strong>Exam practice:</strong> current Flemish scoring, language arrangements and answer timing come from official exam guidance, rather than the book.</li><li><strong>Future road code:</strong> the new public-road code is scheduled for 1 June 2027. This course uses rules in force on the checked date, and keeps future rules separate.</li></ul></section><section class="updates-list card"><h2>About the simulator</h2><p class="muted small" style="margin-top:13px">The questions and Dutch/English scripts were written for this course. Your device supplies the voices; pronunciation and reading speed vary. The timer starts after narration. The official question bank, recordings, booking and accommodations remain with the exam operator.</p><p class="muted small" style="margin-top:12px">This is a checked snapshot, not a live legal update service. If your exam is after the announced new-code date, recheck the official sources before studying.</p></section>${originalSceneCreditsHTML()}${visualGuideSourceHTML()}${internetImageCreditsHTML()}`, 'sources','Book & sources');}
function notFound(){return layout(`${intro('Let’s get you back on the road.','This lesson or section could not be found.')}<a class="button dark" href="#learn">Open the learning path</a>`, 'learn','Learning path');}
function render(){if(imageZoomKey!==null&&imageZoomKey!==quizContextKey())closeModal();const r=route().split('?')[0];if(r!=='road-guide')roadGuideState.routeKey=null;let html;if(r==='home')html=home();else if(r==='learn')html=learn();else if(r==='road-guide')html=roadGuideView();else if(r.startsWith('chapter/'))html=chapterView(r.split('/')[1]);else if(r.startsWith('lesson/'))html=lessonView(r.split('/')[1]);else if(r==='practice')html=practice();else if(r==='quiz-setup')html=quizSetup();else if(r==='exam')html=examSetup();else if(r==='quiz')html=quizView();else if(r==='progress')html=progressView();else if(r==='sources')html=sourcesView();else html=notFound();$('#app').innerHTML=html;document.title=`${({'home':'My dashboard','learn':'Learning path','road-guide':'Signs & road markings','practice':'Practice','exam':'Exam simulator','progress':'My progress','sources':'Book & sources'})[r]||'Learn'} · Drive B`;bind();}
function navigate(hash){if(location.hash===hash)render();else location.hash=hash;}
function openModal(html,{preserveAudio=false,wide=false}={}){openModal.cleanup?.();if(!preserveAudio){stopAudio();if(quiz&&!quiz.finished&&quiz.phase==='narrating'){quiz.phase='blocked';quiz.audioError='Audio paused. Retry the question to hear the full reading.';render();}}const lastFocus=document.activeElement;$('#modal-root').innerHTML=`<div class="modal-backdrop"><section class="modal ${wide?'image-modal':''}" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1">${html}</section></div>`;$('.modal').focus();const trap=e=>{if(e.key==='Escape'){closeModal();return;}if(e.key==='Tab'){const fs=$$('button,a,input,select,[tabindex="0"]',$('.modal')).filter(x=>!x.disabled);if(!fs.length)return;if(e.shiftKey&&(document.activeElement===fs[0]||document.activeElement===$('.modal'))){e.preventDefault();fs.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===fs.at(-1)){e.preventDefault();fs[0].focus();}}};document.addEventListener('keydown',trap);openModal.cleanup=()=>{document.removeEventListener('keydown',trap);if(lastFocus&&document.contains(lastFocus))lastFocus.focus();else $('#main')?.focus();};$$('[data-close-modal]').forEach(b=>b.onclick=closeModal);}
function closeModal(){openModal.cleanup?.();openModal.cleanup=null;$('#modal-root').innerHTML='';imageZoomKey=null;}
function settings(){openModal(`<button class="modal-close" data-close-modal aria-label="Close settings">${icon('close')}</button><h2 id="modal-title">Your study settings</h2><p>The course defaults to your Flemish exam. Regional comparisons remain in the lessons.</p><div class="field"><label for="setting-region">Your exam region</label><select id="setting-region">${['Flanders','Brussels','Wallonia'].map(x=>`<option ${state.region===x?'selected':''}>${x}</option>`).join('')}</select></div><p class="settings-note">The exam simulator follows the Flemish scoring and booking format. Changing this label does not convert it into another region’s exam.</p><div class="modal-actions"><button class="button dark" id="save-settings">Save settings</button></div>`);$('#save-settings').onclick=()=>{state.region=$('#setting-region').value;save();closeModal();render();};}
function exitQuiz(after){if(!quiz||quiz.finished){after?.();return;}if(quiz.phase==='narrating'){stopAudio();quiz.phase='blocked';render();}openModal(`<h2 id="modal-title">Finish this round early?</h2><p>Your lesson progress and answers already reviewed stay saved. This unfinished quiz will end without a result.</p><div class="modal-actions"><button class="button secondary" data-close-modal>Stay in this round</button><button class="button dark" id="confirm-exit">Leave this round</button></div>`);$('#confirm-exit').onclick=()=>{stopTimer();stopAudio();quiz=null;closeModal();after?after():navigate('#practice');};}
function exportProgress(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=`drive-b-progress-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);toast('Your progress backup is ready.');}
function bind(){
 bindRoadGuide();
 $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{if(a.dataset.action)return;if(quiz&&!quiz.finished&&route()==='quiz'&&a.hash!=='#quiz'){e.preventDefault();exitQuiz(()=>navigate(a.hash));return;}if(a.hasAttribute('data-start-session'))startSession();document.body.classList.remove('menu-open');}));
 const range=$('#session-goal');if(range)range.oninput=()=>{state.goal=Number(range.value);$('#goal-value').textContent=`${state.goal} minutes`;save();};
 const qc=$('#quiz-config');if(qc)qc.onsubmit=e=>{e.preventDefault();const c=$('#quiz-topic').value;const pool=c==='all'?imageQuestions():c==='pictures'?imageQuestions():c==='scenarios'?imageQuestions().filter(q=>q.kind==='scenario'||q.examReadiness):c.startsWith('topic:')?readinessQuestions().filter(q=>questionTopic(q)===c.slice(6)):imageQuestions().filter(q=>getLesson(q.lesson)?.chapter===c);startQuiz('quiz',pool,Number($('#quiz-length').value),$('#quiz-audio')?.value||'text');};
 const audioMode=$('#exam-audio');if(audioMode)audioMode.onchange=()=>{$('#audio-test-status').textContent=voiceSupportText();};
 const ec=$('#exam-config');if(ec)ec.onsubmit=e=>{e.preventDefault();const mode=$('#exam-audio').value;if(mode!=='text'&&!('speechSynthesis' in window)){toast('Speech is unavailable. Choose timed English text.');return;}state.voiceMode=mode==='text'?state.voiceMode:mode;save();startQuiz('exam',examPool(),50,mode);};
 $$('[data-action]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();action(b.dataset.action,b);}));
 const f=$('#import-file');if(f)f.onchange=importProgress;
}
function examPool(){
 // Round-robin topics so additional chapters cannot overfill a 50-question round.
 const pool=imageQuestions(),topics=shuffle([...new Set(pool.map(questionTopic))]),groups=topics.map(topic=>shuffle(pool.filter(q=>questionTopic(q)===topic))),chosen=[];
 while(chosen.length<50&&groups.some(group=>group.length)){for(const group of groups){if(group.length&&chosen.length<50)chosen.push(group.pop());}}
 return chosen;
}
function startSession(){if(!session||Date.now()-session.start>session.duration){session={start:Date.now(),duration:state.goal*60000};breakDismissed=false;}}
function action(a,b){
 if(a==='menu'){document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',document.body.classList.contains('menu-open'));}
 else if(a==='settings')settings();
 else if(a==='dismiss-break'){breakDismissed=true;render();}
 else if(a==='focus'){state.focus=!state.focus;save();render();}
 else if(a==='next-card'||a==='previous-card'){stopAudio();const l=getLesson(route().split('/')[1]);state.lessonSteps[l.id]=Math.max(0,Math.min(l.cards.length,(state.lessonSteps[l.id]||0)+(a==='next-card'?1:-1)));if(a==='previous-card')check=null;save();render();window.scrollTo({top:0,behavior:'instant'});}
 else if(a==='check-answer'){if(check.answer!==null)return;check.answer=Number(b.dataset.answer);updateMistake(check.question,check.answer===check.question.answer);save();render();}
 else if(a==='retry-check'){check.answer=null;render();}
 else if(a==='complete-lesson'){const l=getLesson(route().split('/')[1]);if(!state.completed.includes(l.id))state.completed.push(l.id);state.lessonSteps[l.id]=0;save();stopAudio();const next=lessons.find(x=>x.id>l.id&&!state.completed.includes(x.id))||lessons.find(x=>!state.completed.includes(x.id));openModal(`<h2 id="modal-title">${icon('spark')}One more lesson, in your pocket.</h2><p>You’ve completed <strong>${esc(l.title)}</strong>. That’s ${state.completed.length} of ${lessons.length} lessons. A break is a good next step too.</p><div class="modal-actions"><a class="button secondary" href="#home" id="complete-home">Take a break</a>${next?`<a class="button dark" href="#lesson/${next.id}" id="complete-next">Next lesson</a>`:'<a class="button dark" href="#exam" id="complete-next">Try the simulator</a>'}</div>`);$('#complete-home').onclick=()=>{session=null;closeModal();};$('#complete-next').onclick=()=>{closeModal();};render();}
 else if(a==='listen-lesson'){
  if(audioPlaying){stopAudio();render();return;}
  const l=getLesson(route().split('/')[1]),st=state.lessonSteps[l.id]||0;
  const card=l.cards[Math.min(st,l.cards.length-1)];
  const spoken=[card.title,card.intro];
  if(card.visuals?.length)spoken.push('What to look for.',...card.visuals.map(visual=>visual.caption));
  if(card.example)spoken.push('Worked example.',card.example.situation,'How to decide.',card.example.reasoning,'If one detail changes.',card.example.variation);
  spoken.push('The rules that apply.',...card.facts,card.more,'Remember this.',card.remember);
  audioPlaying=true;
  speakSegments(spoken.filter(Boolean).map(text=>({text,lang:'en'})),()=>{
   audioPlaying=false;
   if(route().startsWith('lesson/'))render();
  },()=>{
   audioPlaying=false;
   toast('Audio is unavailable on this device. You can keep reading.');
   render();
  });
  render();
 }
 else if(a==='chapter-quiz'){const pool=imageQuestions().filter(q=>getLesson(q.lesson)?.chapter===b.dataset.chapter);startQuiz('quiz',pool,Math.min(10,pool.length));}
 else if(a==='mistakes-quiz')startQuiz('quiz',imageMistakes(),Math.min(20,imageMistakes().length));
 else if(a==='dutch-practice'){state.voiceMode='nl-en-only';save();startQuiz('quiz',imageQuestions(),10,'nl-en-only');}
 else if(a==='dutch-exam'){state.voiceMode='nl-en-only';save();startQuiz('exam',examPool(),50,'nl-en-only');}
 else if(a==='topic-practice')navigate('#quiz-setup?topic='+encodeURIComponent(b.dataset.topic));
 else if(a==='zoom-image')enlargeQuestionImage(b.dataset.image,b.dataset.caption);
 else if(a==='answer'){if(!quiz||quiz.finished||quiz.revealed||quiz.phase==='narrating'||quiz.mode!=='quiz'&&quiz.phase!=='answering')return;quiz.selected=Number(b.dataset.answer);$$('.choice').forEach((x,i)=>{x.classList.toggle('selected',i===quiz.selected);x.setAttribute('aria-pressed',String(i===quiz.selected));});const btn=$('[data-action="check-quiz-answer"],[data-action="confirm-answer"]');if(btn)btn.disabled=false;}
 else if(a==='check-quiz-answer'){if(!quiz||quiz.revealed||quiz.selected===null||quiz.phase==='narrating')return;stopAudio();recordAnswer(quiz.selected);quiz.revealed=true;render();}
 else if(a==='next-question')advanceQuestion();
 else if(a==='confirm-answer'){if(quiz.phase!=='answering'||quiz.selected===null)return;stopTimer();recordAnswer(quiz.selected);advanceQuestion();}
 else if(a==='exit-quiz')exitQuiz();
 else if(a==='review-lesson'){exitQuiz(()=>navigate(`#lesson/${b.dataset.lesson}`));}
 else if(a==='retry-quiz'){const q=quiz;startQuiz(q.mode,q.mode==='quiz'?imageQuestions().filter(x=>q.poolIds.includes(x.id)):examPool(),q.questions.length,q.audio);}
 else if(a==='result-review'){const ids=quiz.answers.filter(x=>!x.correct).map(x=>x.id);startQuiz('quiz',imageQuestions().filter(x=>ids.includes(x.id)),ids.length,dutchScreen()?'nl-en-only':'text');}
 else if(a==='begin-audio')beginNarration();
 else if(a==='use-text'){stopAudio();quiz.audio='text';quiz.phase='answering';render();if(quiz.mode!=='quiz')beginCountdown();}
 else if(a==='test-audio'){
  const status=$('#audio-test-status'),mode=$('#exam-audio')?.value||state.voiceMode;
  if(mode==='text'){if(status)status.textContent=voiceSupportText();return;}
  if(status)status.textContent=mode==='nl-en'?'Playing Dutch first, then English…':'Playing the English-only sound test…';
  const segments=mode==='nl-en'?[{text:'Dit is een geluidstest. Je hoort de vraag eerst in het Nederlands.',lang:'nl'}]:[];
  segments.push({text:'This is an English audio test. In English-only mode, the screen can stay in Dutch while you hear only English. Your answer timer begins after the reading ends.',lang:'en'});
  speakSegments(segments,()=>{if(status)status.textContent='Test complete. If the selected languages sounded correct, you are ready.';},issue=>{if(status)status.textContent=speechFailureText(issue);});
 }
 else if(a==='export')exportProgress();
 else if(a==='import')$('#import-file').click();
 else if(a==='reset'){openModal(`<h2 id="modal-title">Start your progress again?</h2><p>This clears completed lessons, quiz results and your review list in this browser. Export a backup first if you want to keep them.</p><div class="modal-actions"><button class="button secondary" data-close-modal>Keep my progress</button><button class="button danger" id="confirm-reset">Reset my progress</button></div>`);$('#confirm-reset').onclick=()=>{state=defaults();check=null;session=null;save();closeModal();render();toast('Your learning path is ready for a fresh start.');};}
}
function importProgress(e){const file=e.target.files?.[0];if(!file)return;if(file.size>500000){toast('This backup is too large. Choose a Drive B progress file.');return;}const reader=new FileReader();reader.onload=()=>{let incoming;try{incoming=JSON.parse(reader.result);if(!validProgress(incoming))throw Error();}catch(e){toast('This is not a valid Drive B progress backup. Your progress is unchanged.');return;}openModal(`<h2 id="modal-title">Restore this progress?</h2><p>This backup contains ${incoming.completed.length} completed lessons and ${incoming.results.length} results. It will replace the progress in this browser.</p><div class="modal-actions"><button class="button secondary" data-close-modal>Cancel</button><button class="button dark" id="confirm-import">Restore backup</button></div>`);$('#confirm-import').onclick=()=>{state={...defaults(),...incoming,completed:[...new Set(incoming.completed)]};check=null;save();closeModal();render();toast('Your progress has been restored.');};};reader.onerror=()=>toast('The file could not be read. Your progress is unchanged.');reader.readAsText(file);e.target.value='';}
function speechVoice(lang,voices){
 const locale=lang==='nl'?'nl-be':lang==='fr'?'fr-be':'en-gb';
 const normalized=voice=>voice.lang.toLowerCase().replace(/_/g,'-');
 return voices.find(voice=>normalized(voice)===locale)||voices.find(voice=>normalized(voice).split('-')[0]===lang);
}
function speechFailureText(issue={}){
 const language=issue.lang==='nl'?'Dutch':issue.lang==='fr'?'French':'English';
 if(issue.code==='unsupported')return 'This browser does not support speech. Choose timed text.';
 if(['missing-voice','language-unavailable','voice-unavailable'].includes(issue.code))return language+' voice unavailable in this browser. Install a '+language+' speech voice on your device and restart the browser, or choose '+(issue.lang==='nl'?'English-only practice or ':'')+'timed text.';
 if(issue.code==='no-voices')return 'Your browser has not loaded any speech voices. Restart it and run the sound test, or choose timed text.';
 if(issue.code==='not-allowed')return 'The browser blocked audio. Press Retry audio, or choose timed text.';
 if(issue.code==='network')return 'The '+language+' voice could not connect. Check your connection and retry, or choose timed text.';
 if(['audio-busy','audio-hardware'].includes(issue.code))return 'The browser could not access your audio output. Check your sound device and retry, or choose timed text.';
 if(issue.code==='timeout')return 'The '+language+' audio did not finish. Keep this tab active and retry, or choose timed text.';
 return 'The browser stopped the '+language+' audio. Retry it, or choose timed text.';
}
function splitSpeechText(text){
 text=String(text).replace(/\s+/g,' ').trim();const chunks=[];
 while(text.length>220){
  const head=text.slice(0,220),sentence=Math.max(head.lastIndexOf('. '),head.lastIndexOf('? '),head.lastIndexOf('! '));
  const boundary=sentence>=60?sentence+1:head.lastIndexOf(' ');
  const end=boundary>0?boundary:220;
  chunks.push(text.slice(0,end));text=text.slice(end).trim();
 }
 if(text)chunks.push(text);return chunks;
}
function speakSegments(segments,done,failed){
 stopAudio();
 if(!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){failed({code:'unsupported'});return;}
 const token=audioToken,synth=speechSynthesis;
 const queue=segments.flatMap(segment=>splitSpeechText(segment.text).map(text=>({text,lang:segment.lang})));
 const languages=[...new Set(queue.map(segment=>segment.lang))];
 audioPlaying=true;let index=0,voices=[];
 const fail=(code,lang)=>{if(token!==audioToken)return;stopAudio();failed({code,lang});};
 const play=()=>{
  if(token!==audioToken)return;
  if(index>=queue.length){activeUtterance=null;audioPlaying=false;done();return;}
  const segment=queue[index];let utterance;
  try{utterance=new SpeechSynthesisUtterance(segment.text);}catch(error){fail('synthesis-failed',segment.lang);return;}
  utterance.voice=speechVoice(segment.lang,voices);
  utterance.lang=utterance.voice.lang;utterance.rate=.95;activeUtterance=utterance;
  const current=()=>token===audioToken&&activeUtterance===utterance;
  utterance.onend=()=>{if(!current())return;clearTimeout(audioWatchdog);audioWatchdog=null;activeUtterance=null;index++;play();};
  utterance.onerror=event=>{if(current())fail(event.error||'synthesis-failed',segment.lang);};
  audioWatchdog=setTimeout(()=>{if(current())fail('timeout',segment.lang);},Math.max(25000,segment.text.length*180));
  try{if(synth.paused)synth.resume();synth.speak(utterance);}catch(error){fail('synthesis-failed',segment.lang);}
 };
 // Some browsers populate voices after the first page load or language request.
 let voiceTimer=null;
 const cleanup=()=>{clearTimeout(voiceTimer);synth.removeEventListener('voiceschanged',checkVoices);};
 const checkVoices=(final=false)=>{
  if(token!==audioToken)return;
  try{voices=synth.getVoices();}catch(error){fail('synthesis-unavailable');return;}
  const missing=languages.find(lang=>!speechVoice(lang,voices));
  if(missing){if(final===true){cleanup();audioCleanup=null;fail(voices.length?'missing-voice':'no-voices',missing);}return;}
  cleanup();audioCleanup=null;play();
 };
 audioCleanup=cleanup;
 synth.addEventListener('voiceschanged',checkVoices);
 voiceTimer=setTimeout(()=>checkVoices(true),2000);
 checkVoices();
}
function beginNarration(){
 if(!quiz||quiz.finished)return;
 if(quiz.audio==='text'){quiz.phase='answering';render();if(quiz.mode!=='quiz')beginCountdown();return;}
 stopTimer();quiz.phase='narrating';quiz.audioError='';quiz.selected=null;render();
 const round=quiz,q=quiz.questions[quiz.index],sequence=[];
 const add=(lang,question,options)=>{sequence.push({lang,text:question},...options.map((option,index)=>({lang,text:String.fromCharCode(65+index)+'. '+option+'.'})));};
 if(quiz.audio==='nl-en')add('nl',q.nl,q.nlOptions);
 add('en',q.text,q.options);
 speakSegments(sequence,()=>{if(quiz!==round||quiz.finished)return;quiz.phase='answering';render();if(quiz.mode!=='quiz')beginCountdown();},issue=>{if(quiz!==round||quiz.finished)return;quiz.phase='blocked';quiz.audioError=speechFailureText(issue);render();});
}
function beginCountdown(){if(!quiz||quiz.finished)return;stopTimer();quiz.remaining=15;quiz.deadline=Date.now()+15000;quiz.phase='answering';if($('#exam-timer')){$('#exam-timer').className='timer';$('#exam-timer span').textContent='15s';}const tick=()=>{if(!quiz||quiz.finished||quiz.phase!=='answering'){stopTimer();return;}quiz.remaining=Math.max(0,Math.ceil((quiz.deadline-Date.now())/1000));const el=$('#exam-timer');if(el){el.className=`timer ${quiz.remaining<=5?'urgent':''}`;$('span',el).textContent=`${quiz.remaining}s`;}const bar=$('#timer-bar');if(bar)bar.style.width=`${quiz.remaining/15*100}%`;if(quiz.remaining===0){stopTimer();recordAnswer(null);advanceQuestion();}};tick();timer=setInterval(tick,150);}
window.addEventListener('hashchange',()=>{closeModal();document.body.classList.remove('menu-open');if(route()!=='quiz'){stopAudio();if(quiz&&!quiz.finished){stopTimer();quiz=null;toast('The unfinished round ended. Your reviewed answers and lessons are saved.');}}render();window.scrollTo({top:0,behavior:'instant'});});
window.addEventListener('beforeunload',e=>{if(quiz&&!quiz.finished){e.preventDefault();e.returnValue='';}});
document.addEventListener('keydown',e=>{if($('#modal-root').children.length)return;if(route()==='quiz'&&quiz&&!quiz.finished&&['a','b','c'].includes(e.key.toLowerCase())&&!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)){const i=e.key.toLowerCase().charCodeAt(0)-97;const b=$(`[data-action="answer"][data-answer="${i}"]`);if(b&&!b.disabled)b.click();}});
setInterval(()=>{if(session&&!breakDismissed&&Date.now()-session.start>=session.duration&&route().startsWith('lesson/')&&!$('.break-banner'))render();},15000);
if('speechSynthesis' in window)speechSynthesis.addEventListener('voiceschanged',()=>{const el=$('#audio-test-status');if(el&&!audioPlaying)el.textContent=voiceSupportText();});
// Feature-detected WebMCP actions use exactly the same navigation and state as the UI.
if(document.modelContext?.registerTool){const lifecycle=new AbortController();const register=(tool)=>Promise.resolve(document.modelContext.registerTool(tool,{signal:lifecycle.signal})).catch(()=>{});register({name:'read_learning_progress',title:'Read learning progress',description:'Read completed lessons and recent quiz results without changing progress.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},execute:()=>({completedLessons:state.completed,totalLessons:lessons.length,percentage:percentage(),nextLesson:nextLesson().id,recentResults:state.results.slice(0,5)})});register({name:'open_driving_lesson',title:'Open a driving lesson',description:'Open a lesson for study. This does not mark it complete.',inputSchema:{type:'object',properties:{lessonId:{type:'integer',minimum:1,maximum:Math.max(...lessons.map(l=>l.id))}},required:['lessonId'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute:async input=>{if(!input||!Number.isInteger(input.lessonId)||!getLesson(input.lessonId))throw new Error('Choose one of the '+lessons.length+' available lessons.');if(quiz&&!quiz.finished)throw new Error('Finish or leave the current quiz first.');navigate(`#lesson/${input.lessonId}`);await new Promise(r=>setTimeout(r,30));return {lessonId:input.lessonId,title:getLesson(input.lessonId).title,completed:state.completed.includes(input.lessonId)};}});window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true});}
render();
})();
