"""Test the JS runtime against Python for deterministic rule parity.
Requires Node.js (free); no dependencies or network.
"""
import json, random, subprocess, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root))
from logic import build_profile
sys.path.insert(0,str(root/'scripts'))
from export_web_rules import export_rules
rules=export_rules()
rng=random.Random(23)
cases=[{k:rng.choice(v) for k,v in rules['options'].items()} for _ in range(1000)]
# Evaluate the actual bundled scripts in a minimal DOM harness;
# this is not a substitute for visual or full browser testing.
node=r"""
const fs=require('fs'),vm=require('vm');
const input=JSON.parse(fs.readFileSync(0,'utf8'));
const html=fs.readFileSync('web/index.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const main={innerHTML:'',focus(){}};
const handlers={};
const form={addEventListener(type,callback){handlers[type]=callback}};
const doc={querySelector(s){return s==='main'?main:s.endsWith('-form')?form:{}},querySelectorAll(){return[]},addEventListener(type,f){handlers[type]=f}};
const context=vm.createContext({document:doc,window:{scrollTo(){},addEventListener(){}},console,setTimeout});
vm.runInContext(scripts.join('\n'),context);
context.cases=input;
const result=vm.runInContext('cases.map(calc)',context);
const tests=vm.runInContext(`
 const checks=[];
 checks.push(main.innerHTML.includes('Find My Direction'));
 show('quiz'); checks.push((main.innerHTML.match(/<fieldset/g)||[]).length===10);
 Object.assign(answers,{eye_shape:'hooded',dark_circles:'mixed',undertone:'cool',coverage:'none',lip_type:'full-two-toned'});
 handlersChanged=0;
 activeFollow(answers).forEach(q=>answers[q.key]=q.default);
 checks.push(activeFollow(answers).length===3);
 show('quiz'); quizStage='follow'; show('quiz');
 checks.push((main.innerHTML.match(/<fieldset/g)||[]).length===3);
 answers.hooded_subtype='full';answers.dark_circle_location='outer';answers.lid_discoloration='full';
 guide=calc(answers);quizStage='results';show('quiz');
 checks.push((main.innerHTML.match(/class="result-section"/g)||[]).length===7);
 checks.push(guideText().includes('Skipping base'));
 notes={works:'Sample A',doesnt:'Sample B',owned:'Sample C'};
 const st=skillText();
 checks.push(['Sample A','Sample B','Sample C','Full Two Toned','Hooded Subtype: Full','Lid Discoloration: Full','Undertone: Cool'].every(x=>st.includes(x)));
 checks.push(!st.includes('warm undertone only'));
 show('reference'); checks.push(main.innerHTML.includes('The Vein Test'));
 show('about');checks.push(main.innerHTML.includes('why these 10 questions'));
 checks.push(md('<script>alert(1)</script>').includes('&lt;script&gt;'));
 checks;
`.replace(' handlersChanged=0;',''),context);
console.log(JSON.stringify({result,tests}));
"""
p=subprocess.run(['node','-e',node],input=json.dumps(cases),text=True,cwd=root,check=True,capture_output=True)
output=json.loads(p.stdout);assert all(output['tests']),output['tests']
for a,r in zip(cases,output['result']): assert build_profile(**a)==r
print('PASS: 1,000 randomized complete profiles / 7,000 exact section comparisons, 11 rendering/export/branch checks in JS DOM harness.')
