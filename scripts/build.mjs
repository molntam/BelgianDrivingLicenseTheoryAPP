import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// Run every authoring step in order, including local scene generation before credits.
const python=process.env.DRIVE_B_PYTHON || 'python3';
const steps=[
 [python,'scripts/author-exam-scenes.py'],
 [python,'scripts/author-course.py'],
 [python,'scripts/prepare-internet-assets.py'],
 [python,'scripts/author-questions.py'],
 [python,'scripts/author-wegcode-learning.py'],
 [python,'scripts/author-visual-guide.py'],
 [process.execPath,'scripts/compile.mjs'],
];
for(const [command,...args] of steps){
 const result=spawnSync(command,args,{cwd:root,stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
