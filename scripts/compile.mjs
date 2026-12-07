import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import crypto from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const course=JSON.parse(fs.readFileSync(path.join(root,'dist/course-content.json'),'utf8'));
const questions=JSON.parse(fs.readFileSync(path.join(root,'dist/questions.json'),'utf8'));
const assets=JSON.parse(fs.readFileSync(path.join(root,'dist/assets/credits.json'),'utf8'));
const guide=JSON.parse(fs.readFileSync(path.join(root,'dist/visual-guide.json'),'utf8'));
const guideDates=[...new Set(guide.map(x=>x.checkedOn))];
if(guideDates.length!==1||!/^\d{4}-\d{2}-\d{2}$/.test(guideDates[0]))throw new Error('Visual guide must have one verified snapshot date');
const guideMeta={checkedOn:guideDates[0],sourceUrl:'https://www.wegcode.be/nl/regelgeving/1975120109~hra8v386pu',cards:guide.length,bilingual:guide.filter(x=>x.explanation).length};
fs.writeFileSync(path.join(root,'dist/course.js'),`window.DRIVE_COURSE=${JSON.stringify(course)};\nwindow.DRIVE_QUESTIONS=${JSON.stringify(questions)};\nwindow.DRIVE_ASSETS=${JSON.stringify(assets)};\nwindow.DRIVE_VISUAL_GUIDE=${JSON.stringify(guide)};\nwindow.DRIVE_VISUAL_GUIDE_META=${JSON.stringify(guideMeta)};\n`);
// Content hashes keep a normal reload from retaining an older embedded question bank.
const entry=path.join(root,'dist/index.html');
let html=fs.readFileSync(entry,'utf8');
for(const filename of ['styles.css','course.js','app.js']){
 const hash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'dist',filename))).digest('hex').slice(0,12);
 html=html.replace(new RegExp(`((?:href|src)="${filename.replace('.', '\\.')})(?:\\?[^"\\s]*)?"`),`$1?v=${hash}"`);
}
fs.writeFileSync(entry,html);
console.log(`Compiled ${course.lessons.length} lessons, ${questions.length} questions, ${guide.length} visual learning cards, ${assets.length} image credits.`);
