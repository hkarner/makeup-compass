'use strict';
const {questions,reference,about,skill,assets,rules}=DATA;
const sections=[
 ['base','Base','Coverage and shade direction','#C49A6C'],
 ['undereye','Undereye','Targeted correction','#8FA3BF'],
 ['brows','Brows','Format and definition','#8B6F5E'],
 ['eyes','Eyes','Placement and finish','#9B8EA8'],
 ['mascara','Lashes & Mascara','Formula and technique','#9B8EA8'],
 ['lips','Lips','Format and shade family','#C97B84'],
 ['store','At the Store','Words to look for','#C9A84C']
];
const contrastDescriptions={
 low:'Your hair, eyes, and skin are close in depth. Soft, blended looks tend to work well.',
 medium:'Moderate difference between features. You have flexibility between soft everyday looks and more defined looks.',
 'medium-high':'Features read noticeably against skin. You can experiment with more definition in brows, liner and eyeshadow.',
 high:'Very dark features against lighter skin or vice versa. Bold definition and rich color may suit your natural contrast.'
};
const main=document.querySelector('main'), primaryQs=questions.slice(0,10), followQs=questions.slice(10);
const initial=Object.fromEntries(primaryQs.map(q=>[q.key,q.default]));
const inactiveFollow={deep_set_subtype:'uniform',hooded_subtype:'outer',dark_circle_location:'everywhere',lid_discoloration:'none'};
let answers={...initial,...inactiveFollow}, quizStage='quiz', current='home', guide=null;
let notes={works:'',doesnt:'',owned:''};
const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const label=x=>String(x).replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const img=(key,alt='',cls='')=>'<img class="'+cls+'" src="'+assets[key]+'" alt="'+esc(alt)+'">';
function inline(s){return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/\n/g,'<br>')}
function md(s){
 const lines=s.trim().split('\n').map(l=>l.trim()); let out='',i=0,buf=[];
 const flush=()=>{if(buf.length){out+='<p>'+inline(buf.join('\n'))+'</p>';buf=[]}};
 while(i<lines.length){
  const l=lines[i];
  if(!l){flush();i++;continue}
  const heading=l.match(/^(#{1,4})\s+(.+)$/);
  if(heading){flush();const n=Math.min(4,heading[1].length);out+='<h'+n+'>'+inline(heading[2])+'</h'+n+'>';i++;continue}
  if(l==='---'){flush();out+='<hr>';i++;continue}
  if(/^[-*]\s+/.test(l)||/^\d+\.\s+/.test(l)){
   flush();const ordered=/^\d+\.\s+/.test(l), tag=ordered?'ol':'ul',rx=ordered?/^\d+\.\s+/:/^[-*]\s+/;
   out+='<'+tag+'>';while(i<lines.length&&rx.test(lines[i])){out+='<li>'+inline(lines[i].replace(rx,''))+'</li>';i++}out+='</'+tag+'>';continue;
  }
  if(l.startsWith('|')&&lines[i+1]?.includes('---')){
   flush();const cells=v=>v.replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
   out+='<div class="table-scroll"><table><thead><tr>'+cells(l).map(c=>'<th scope="col">'+inline(c)+'</th>').join('')+'</tr></thead><tbody>';i+=2;
   while(i<lines.length&&lines[i].startsWith('|')){out+='<tr>'+cells(lines[i]).map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';i++}out+='</tbody></table></div>';continue;
  }
  buf.push(l);i++;
 }
 flush();return out;
}
function renderQuestion(q){
 const help=q.help?'<p class="help" id="help-'+q.key+'">'+esc(q.help)+'</p>':'';
 return '<fieldset '+(help?'aria-describedby="help-'+q.key+'"':'')+'><legend>'+esc(q.title)+'</legend>'+help+'<div class="options">'+q.options.map(o=>'<label class="choice"><input type="radio" name="'+q.key+'" value="'+esc(o.value)+'" '+(String(answers[q.key])===String(o.value)?'checked':'')+' required><span>'+esc(o.label)+'</span></label>').join('')+'</div></fieldset>';
}
function activeFollow(a){
 return followQs.filter(q=>(q.key==='deep_set_subtype'&&a.eye_shape==='deep-set')||(q.key==='hooded_subtype'&&a.eye_shape==='hooded')||(['dark_circle_location','lid_discoloration'].includes(q.key)&&!['none','mild'].includes(a.dark_circles)));
}
function calc(a){
 return Object.fromEntries(Object.entries(rules.sections).map(([key,t])=>{
  const idx=t.lookup[t.fields.map(f=>a[f]).join('|')];
  if(idx===undefined)throw Error('No matching rule for '+key);
  return [key,t.texts[idx].map(i=>rules.chunks[i]).join('')];
 }));
}
function home(){
 main.innerHTML='<section class="hero"><div class="hero-art">'+img('welcome_banner','Original Makeup Compass welcome illustration')+'</div><div class="hero-copy"><h1>Find your direction.</h1><p class="lead">A personalized makeup guide for your features — not a list of products.</p><p>Ten questions, plus tailored follow-ups, help you find the formats, finishes and shade directions that tend to work for you.</p><button class="primary" data-page="quiz">Find My Direction →</button><p class="privacy">Free · 3–4 minutes · No login. Your answers stay on your device.</p></div></section><section class="section"><h2>What you’ll get</h2><div class="feature-grid">'+sections.map(([k,t,desc])=>'<article class="feature">'+img(k)+'<h3>'+esc(t)+'</h3><p>'+esc(desc)+'</p></article>').join('')+'</div></section><section class="section prepare"><h2>Before you start</h2><ul><li>Find natural daylight and a mirror.</li><li>Grab a white and an off-white or cream piece of paper.</li><li>Remove makeup if possible, or keep it minimal.</li></ul><p>New to makeup terms? <button class="secondary" data-page="reference">Explore Makeup 101</button></p></section>';
}
function quiz(){
 main.innerHTML='<div class="page-title"><h1>About you</h1><span class="status">10 questions</span></div><p class="quiz-intro lead">Choose what best describes you in natural light. There’s no one right look.</p><form class="quiz-form" id="quiz-form">'+primaryQs.map(renderQuestion).join('')+'<div class="actions"><button type="submit" class="primary">Get My Guide →</button></div></form>';
 document.querySelector('#quiz-form').addEventListener('submit',e=>{
  e.preventDefault();Object.assign(answers,inactiveFollow);const f=activeFollow(answers);
  // New relevant follow-ups start with the same radio defaults as the original.
  f.forEach(q=>answers[q.key]=q.default);guide=null;quizStage=f.length?'follow':'results';if(!f.length)guide=calc(answers);show('quiz');
 });
}
function follow(){
 const active=activeFollow(answers);
 main.innerHTML='<div class="page-title"><h1>One more thing…</h1><span class="status">'+active.length+' quick follow-up'+(active.length===1?'':'s')+'</span></div><p class="lead">These answers help refine placement advice for your eye anatomy.</p><form class="quiz-form" id="follow-form">'+active.map(renderQuestion).join('')+'<div class="actions"><button type="button" class="secondary" data-action="edit">← Back to questions</button><button type="submit" class="primary">View My Results →</button></div></form>';
 document.querySelector('#follow-form').addEventListener('submit',e=>{e.preventDefault();guide=calc(answers);quizStage='results';show('quiz')});
}
// Reuse the same artwork as the quiz and results wherever the reference explains that topic.
const referenceIcons={
 'The Vein Test (for undertone)':'base',
 'The Paper Test (for undertone)':'base',
 'Undertone — warm, neutral, cool':'base',
 'Skin Depth — the 1–5 scale':'base',
 'Contrast Level':'eyes',
 'Coverage':'base',
 'Eye Shapes':'eyes',
 'Dark Circles':'undereye',
 'Lip Types':'lips',
 'How to Read Product Labels':'store',
 'Mascara — formulas, curl, and application':'mascara'
};
function referenceBlocks(items, useIcons=false){
 return items.map(o=>{
  if(o.type==='title')return '<h1>'+esc(o.text.replace(/^\S+\s+/,''))+'</h1>';
  if(o.type==='subheader')return '<h2>'+esc(o.text)+'</h2>';
  if(o.type==='caption')return '<p class="lead">'+inline(o.text)+'</p>';
  if(o.type==='detail'){
   const title=useIcons?o.title.replace(/^\S+\s+/,''):o.title;
   const icon=useIcons&&referenceIcons[title];
   return '<details'+(useIcons?' class="reference-topic"':'')+'><summary>'+(icon?img(icon,'','reference-icon'):'')+'<span>'+esc(title)+'</span></summary><div class="detail-body">'+md(o.text)+'</div></details>';
  }
  if(o.type==='divider')return '<hr>';
  return md(o.text);
 }).join('');
}
function results(){
 if(!guide)guide=calc(answers);
 main.innerHTML='<div class="page-title"><h1>Your personalized makeup guide</h1></div><p class="lead result-intro">These are starting points, not rules. Use this as a lens for shopping and experimenting. What you love always wins.</p><div class="profile-card"><h2>Your profile</h2><dl class="profile-grid">'+[['Skin depth',answers.depth+'/5'],['Undertone',label(answers.undertone)],['Eye shape',label(answers.eye_shape)],['Contrast',label(answers.contrast)],['Lip type',label(answers.lip_type)],['Coverage',label(answers.coverage)]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p>'+esc(contrastDescriptions[answers.contrast])+'</p></div><div class="actions"><button class="primary" data-action="download">Download guide (.txt)</button><button class="secondary" data-action="print">Print / save as PDF</button><button class="secondary" data-action="edit">Edit answers</button></div><div id="results-sections">'+sections.map(([k,t,,color])=>'<details class="result-section" open style="--section-accent:'+color+'"><summary>'+img(k)+'<span>'+esc(t)+'</span></summary><div class="detail-body">'+md(guide[k])+'</div></details>').join('')+'</div><details id="skill-area"><summary>Use your profile with AI — download a skill page</summary><div class="detail-body"><p>Paste the file at the start of any AI chat for your personal makeup context. Ask about a product, a swatch, or a look using items you already own. No AI service is built into this app.</p><ol><li>Download and open your skill page.</li><li>Copy the text into a new conversation with an AI assistant of your choice.</li><li>Ask your makeup question. Only share information you are comfortable giving that service.</li></ol><h3>Optional: personalize it with your own products</h3><label class="text-area" for="works">Products that work for me</label><textarea id="works" placeholder="Products or shades that suit you, one per line or comma-separated">'+esc(notes.works)+'</textarea><label class="text-area" for="doesnt">Products that haven’t worked for me</label><textarea id="doesnt" placeholder="Wrong shades, undertones, finishes, or products">'+esc(notes.doesnt)+'</textarea><label class="text-area" for="owned">Products I own</label><textarea id="owned" placeholder="List by category: Lips, Eyes, Blush, Base, Brows, Undereye, Powder…" rows="5">'+esc(notes.owned)+'</textarea><p class="privacy">Optional notes stay in memory. You can always edit the text file later.</p><button class="primary" data-action="skill">Download my AI Skill Page (.txt)</button></div></details><div class="actions"><button class="secondary" data-action="reset">Start a new quiz</button></div>';
}
function guideText(){
 return '# MY MAKEUP COMPASS GUIDE\n\n'+sections.map(([k,t])=>'## '+t+'\n'+guide[k]).join('\n\n');
}
function skillText(){
 const a=answers, blocks=skill, list=Object.entries(a).filter(([k])=>primaryQs.some(q=>q.key===k)||activeFollow(a).some(q=>q.key===k));
 const profile=list.map(([k,v])=>label(k.replace(/_/g,' '))+': '+(k==='depth'?blocks.depth_labels[v]:label(v))).join('\n');
 const b=[
  ['Undertone',blocks.undertone_blocks[a.undertone]],['Skin Depth',blocks.depth_notes[a.depth]],['Contrast',blocks.contrast_blocks[a.contrast]],['Eye Shape',blocks.eye_blocks[a.eye_shape]],['Dark Circles',blocks.dark_circle_blocks[a.dark_circles]],['Lip Type',guide.lips],['Coverage',blocks.coverage_blocks[a.coverage]],['Lashes & Mascara',[blocks.mascara_curl_blocks[a.lash_curl],blocks.mascara_density_notes[a.lash_density],blocks.mascara_color_notes[a.lash_color]].join('\n')]
 ];
 return '# MY MAKEUP COMPASS SKILL PAGE\n# Generated by Makeup Compass\n\n## HOW TO USE THIS FILE\nPaste this entire document into a new AI chat before asking makeup questions. Ask the AI to use this profile as context, not as a rigid prescription. You can ask it to evaluate swatches or build looks.\n\n## MY PROFILE SUMMARY\n'+profile+'\n\n## WHAT MY PROFILE MEANS FOR PRODUCT SCREENING\n\n'+b.map(([k,v])=>'### '+k+'\n'+v).join('\n\n')+'\n\n## MY PERSONALIZED GUIDE\n'+guideText().replace('# MY MAKEUP COMPASS GUIDE\n\n','')+'\n\n## SUGGESTED QUESTIONS TO ASK\n'+blocks.swatch_prompts.map(x=>'- '+x).join('\n')+'\n\n## LOOKS FROM MY KIT\n### My Owned / Confirmed Products\n'+(notes.owned.trim()||'(Add your owned products here by category.)')+'\n\n### Instructions for AI — Generating Looks From This Kit\n- Use only my listed products; omit unavailable categories or note the gap.\n- Use my actual undertone, eye shape, follow-up answers, lip type, lash characteristics and coverage preference, and the corresponding personalized recommendations above. Do not impose a different profile.\n- Suggest a daytime and a night-out look; give product names and placement instructions. Adapt to my preferences.\n- If the kit has gaps, suggest a substitute only from my kit.\n\n### Suggested prompts\n- Using only my kit, build me a daytime look.\n- What is the most polished night-out look using only my kit?\n- I have five minutes; what is the minimum I need?\n- I want to feature my lips; what look does that build to?\n\n## PRODUCTS I KNOW WORK FOR ME\n'+(notes.works.trim()||'(Add yours here.)')+'\n\n## PRODUCTS THAT HAVEN’T WORKED FOR ME\n'+(notes.doesnt.trim()||'(Add yours here.)')+'\n\n# END OF SKILL PAGE\n';
}
function download(name,txt){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.append(a);a.click();const url=a.href;a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function show(page){
 current=page;document.querySelectorAll('nav button').forEach(b=>{if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(page==='home')home();
 else if(page==='reference')main.innerHTML='<div class="reference-content">'+referenceBlocks(reference,true)+'</div>';
 else if(page==='about')main.innerHTML='<div class="reference-content">'+img('about_makeup_compass_banner','About Makeup Compass','reference-banner')+referenceBlocks(about)+'</div>';
 else if(quizStage==='follow')follow();
 else if(quizStage==='results')results();
 else quiz();
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
document.addEventListener('change',e=>{const t=e.target;if(t.matches('input[type=radio]'))answers[t.name]=t.name==='depth'?Number(t.value):t.value});
document.addEventListener('input',e=>{if(e.target.matches('textarea')&&e.target.id in notes)notes[e.target.id]=e.target.value});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){show(b.dataset.page);return}
 switch(b.dataset.action){
  case 'download':download('my_makeup_guide.txt',guideText());break;
  case 'skill':download('my_makeup_skill_page.txt',skillText());break;
  case 'edit':quizStage='quiz';show('quiz');break;
  case 'reset':answers={...initial,...inactiveFollow};notes={works:'',doesnt:'',owned:''};guide=null;quizStage='quiz';show('quiz');break;
  case 'print':window.print();break;
 }
});
let printState=[];
window.addEventListener('beforeprint',()=>{printState=[...document.querySelectorAll('.result-section')].map(d=>[d,d.open]);printState.forEach(([d])=>d.open=true)});
window.addEventListener('afterprint',()=>printState.forEach(([d,o])=>d.open=o));
document.querySelector('#logo').src=assets.makeup_compass_logo;
document.querySelector('#creator').src=assets.creator_mark;
show('home');
