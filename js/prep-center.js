(() => {
'use strict';
const KEYS={companies:'dsa-tracker-company-tracks-v1',contests:'dsa-tracker-contest-log-v1',snippets:'dsa-tracker-snippet-vault-v1'};
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
let companyState=read(KEYS.companies,{}),contests=read(KEYS.contests,[]),snippets=read(KEYS.snippets,[]);
if(!companyState||typeof companyState!=='object'||Array.isArray(companyState))companyState={};
if(!Array.isArray(contests))contests=[];
if(!Array.isArray(snippets))snippets=[];
const tracks=[
{name:'Amazon',focus:'Problem solving, trees, graphs, arrays and behavioural stories.',topics:['Arrays & hash maps','Sliding window & two pointers','Trees, BST and BFS/DFS','Graphs and shortest paths','Heaps, intervals and greedy','Dynamic programming','Complexity and edge-case explanation','Prepare STAR-format leadership stories']},
{name:'Google',focus:'Strong fundamentals, algorithmic reasoning and clear trade-off analysis.',topics:['Arrays, strings and hashing','Binary search and sorting','Trees, tries and recursion','Graph traversal and topological sort','Greedy and interval problems','Dynamic programming','Backtracking and combinatorics','Explain correctness and complexity']},
{name:'Microsoft',focus:'Core data structures, problem decomposition and communication.',topics:['Arrays, strings and linked lists','Stacks, queues and heaps','Trees and graph traversal','Binary search and intervals','Dynamic programming','Design a clean API for a small component','Testing, edge cases and complexity','Practise explaining trade-offs']},
{name:'Meta',focus:'Fast problem solving, coding fluency and systematic testing.',topics:['Arrays and strings','Hash maps and sets','Two pointers and sliding window','Trees and graph BFS/DFS','Recursion and backtracking','Dynamic programming','Timed medium-level practice','Verbalise test cases and complexity']},
{name:'Atlassian',focus:'DSA fundamentals plus practical design and collaboration.',topics:['Arrays, maps and sets','Trees, graphs and traversal','Sorting, searching and intervals','Queues, heaps and scheduling','Dynamic programming','Object-oriented design fundamentals','API and data modelling basics','Explain decisions and alternatives']}
];
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);\nconst todayKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function renderCompanies(){
 let total=0,done=0;
 $('companyGrid').innerHTML=tracks.map((track,index)=>{
 const key=track.name,checks=companyState[key]||[];
 total+=track.topics.length;done+=track.topics.filter((_,i)=>checks.includes(i)).length;
 const count=track.topics.filter((_,i)=>checks.includes(i)).length;
 return '<article class="company-card"><h3>'+track.name+'</h3><p>'+track.focus+'</p><div class="track-list">'+track.topics.map((topic,i)=>'<label><input type="checkbox" data-company="'+index+'" data-topic="'+i+'" '+(checks.includes(i)?'checked':'')+'><span>'+esc(topic)+'</span></label>').join('')+'</div><div class="track-progress"><i style="width:'+(count/track.topics.length*100)+'%"></i></div><p>'+count+' / '+track.topics.length+' completed</p></article>';
 }).join('');
 $('companyProgress').textContent=done+' / '+total+' complete';
}
function renderContests(){
 const sorted=[...contests].sort((a,b)=>b.date.localeCompare(a.date));
 const changes=contests.filter(x=>Number.isFinite(x.before)&&Number.isFinite(x.after)).map(x=>x.after-x.before);
 const latest=sorted[0],best=changes.length?Math.max(...changes):null;
 $('contestSummary').textContent=contests.length+' contests';
 $('contestStats').innerHTML=[['Contests logged',contests.length],['Problems solved',contests.reduce((s,x)=>s+x.solved,0)],['Latest rating',latest&&Number.isFinite(latest.after)?latest.after:'—'],['Best rating gain',best===null?'—':(best>=0?'+':'')+best]].map(x=>'<div class="stat"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('');
 $('contestList').innerHTML=sorted.length?sorted.map(x=>{const delta=Number.isFinite(x.before)&&Number.isFinite(x.after)?x.after-x.before:null;return '<article class="contest-item"><div class="contest-item-head"><div><h3>'+esc(x.platform)+' · '+esc(x.name)+'</h3><p>'+esc(x.date)+' · '+x.solved+' solved</p></div><div class="item-actions"><button data-contest-delete="'+esc(x.id)+'" class="danger">Delete</button></div></div><p>'+(delta===null?'Rating change not recorded':'Rating '+x.before+' → '+x.after+' · <span class="delta '+(delta<0?'negative':'')+'">'+(delta>0?'+':'')+delta+'</span>')+'</p>'+(x.notes?'<p>'+esc(x.notes)+'</p>':'')+'</article>'}).join(''):'<div class="empty">No contests logged yet. Add your first result above.</div>';
}
function renderSnippets(){
 const query=$('snippetSearch').value.trim().toLowerCase();
 const filtered=snippets.filter(x=>(x.title+' '+x.language+' '+x.tags+' '+x.code).toLowerCase().includes(query));
 $('snippetCount').textContent=snippets.length+' templates';
 $('snippetList').innerHTML=filtered.length?filtered.map(x=>'<article class="snippet-item"><div class="snippet-head"><div><h3>'+esc(x.title)+'</h3><p>'+esc(x.language)+' · '+esc(x.tags||'untagged')+'</p></div><div class="item-actions"><button data-snippet-copy="'+esc(x.id)+'">Copy code</button><button data-snippet-delete="'+esc(x.id)+'" class="danger">Delete</button></div></div><pre class="snippet-code">'+esc(x.code)+'</pre></article>').join(''):'<div class="empty">No matching templates. Save a reusable snippet above.</div>';
}
$('companyGrid').addEventListener('change',event=>{const input=event.target.closest('[data-company]');if(!input)return;const track=tracks[Number(input.dataset.company)],key=track.name;const set=new Set(companyState[key]||[]),index=Number(input.dataset.topic);input.checked?set.add(index):set.delete(index);companyState[key]=[...set];save(KEYS.companies,companyState);renderCompanies();});
$('contestDate').value=todayKey();
$('contestForm').addEventListener('submit',event=>{event.preventDefault();const before=$('ratingBefore').value===''?null:Number($('ratingBefore').value),after=$('ratingAfter').value===''?null:Number($('ratingAfter').value);if((before===null)!==(after===null)){ $('contestFeedback').textContent='Enter both ratings or leave both blank.';return;}contests.push({id:uid(),platform:$('contestPlatform').value,name:$('contestName').value.trim(),date:$('contestDate').value,before,after,solved:Number($('contestSolved').value),notes:$('contestNotes').value.trim()});save(KEYS.contests,contests);event.target.reset();$('contestDate').value=new Date().toLocaleDateString('en-CA');$('contestSolved').value='0';$('contestFeedback').textContent='Contest saved locally.';renderContests();});
$('contestList').addEventListener('click',event=>{const button=event.target.closest('[data-contest-delete]');if(!button)return;contests=contests.filter(x=>x.id!==button.dataset.contestDelete);save(KEYS.contests,contests);renderContests();});
$('snippetForm').addEventListener('submit',event=>{event.preventDefault();snippets.unshift({id:uid(),title:$('snippetTitle').value.trim(),language:$('snippetLanguage').value,tags:$('snippetTags').value.trim(),code:$('snippetCode').value,createdAt:new Date().toISOString()});save(KEYS.snippets,snippets);event.target.reset();$('snippetFeedback').textContent='Template saved locally.';renderSnippets();});
$('snippetSearch').addEventListener('input',renderSnippets);
$('snippetList').addEventListener('click',async event=>{const copy=event.target.closest('[data-snippet-copy]'),del=event.target.closest('[data-snippet-delete]');if(copy){const item=snippets.find(x=>x.id===copy.dataset.snippetCopy);if(item){try{await navigator.clipboard.writeText(item.code);copy.textContent='Copied!';}catch{$('snippetFeedback').textContent='Clipboard access unavailable. Select and copy the code manually.';}}}if(del){snippets=snippets.filter(x=>x.id!==del.dataset.snippetDelete);save(KEYS.snippets,snippets);renderSnippets();}});
renderCompanies();renderContests();renderSnippets();
})();