(() => {
'use strict';
const $ = id => document.getElementById(id);
const HISTORY_KEY = 'dsa-tracker-complexity-history-v1';
const samples = {
  linear: { cpp: 'int sum(vector<int>& nums) {\n    int total = 0;\n    for (int i = 0; i < nums.size(); i++) {\n        total += nums[i];\n    }\n    return total;\n}', java: 'int sum(int[] nums) {\n    int total = 0;\n    for (int i = 0; i < nums.length; i++) {\n        total += nums[i];\n    }\n    return total;\n}', python: 'def total(nums):\n    result = 0\n    for value in nums:\n        result += value\n    return result' },
  nested: { cpp: 'void pairs(vector<int>& nums) {\n    for (int i = 0; i < nums.size(); i++) {\n        for (int j = 0; j < nums.size(); j++) {\n            cout << nums[i] << nums[j];\n        }\n    }\n}', java: 'void pairs(int[] nums) {\n    for (int i = 0; i < nums.length; i++) {\n        for (int j = 0; j < nums.length; j++) {\n            System.out.println(nums[i] + nums[j]);\n        }\n    }\n}', python: 'def pairs(nums):\n    for i in range(len(nums)):\n        for j in range(len(nums)):\n            print(nums[i], nums[j])' },
  binary: { cpp: 'int search(vector<int>& a, int target) {\n    int left = 0, right = a.size() - 1;\n    while (left <= right) {\n        int mid = left + (right - left) / 2;\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}', java: 'int search(int[] a, int target) {\n    int left = 0, right = a.length - 1;\n    while (left <= right) {\n        int mid = left + (right - left) / 2;\n        if (a[mid] == target) return mid;\n        if (a[mid] < target) left = mid + 1;\n        else right = mid - 1;\n    }\n    return -1;\n}', python: 'def search(a, target):\n    left, right = 0, len(a) - 1\n    while left <= right:\n        mid = left + (right - left) // 2\n        if a[mid] == target:\n            return mid\n        if a[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1' },
  recursive: { cpp: 'int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}', java: 'int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}', python: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)' }
};
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function tokenize(source) {
  const tokens=[]; const re=/\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\d+(?:\.\d+)?|[A-Za-z_$][\w$]*|===|!==|<=|>=|\+=|-=|\*=|\/=|\+\+|--|&&|\|\||=>|\.\.\.|[^\s]/g;
  let match; while((match=re.exec(source))){const value=match[0];if(/^\/\//.test(value)||/^#/.test(value)||/^\/\*/.test(value))continue;tokens.push({value,index:match.index,line:source.slice(0,match.index).split('\n').length});}
  return tokens;
}
function simplifyFactors(factors) {
  const ranks={constant:0,log:1,linear:2,nlogn:3,quadratic:4,cubic:5,exponential:6,unknown:7};
  return factors.reduce((best,item)=>ranks[item.rank]>ranks[best.rank]?item:best,{rank:'constant',label:'O(1)'});
}
function loopKind(header, language) {
  const h=header.replace(/\s+/g,' ');
  if(/\b(range|enumerate|zip)\s*\(/.test(h)||/\bin\s+[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)?/.test(h)&&language==='python')return {rank:'linear',label:'O(n)',detail:'Iterates over a collection or range whose size is treated as n.'};
  if(/\*=\s*2|\/=\s*2|>>=\s*1|<<=\s*1|\b(?:i|left|right|low|high)\s*=\s*(?:\w+\s*\*\s*2|\w+\s*\/\s*2)/.test(h)||/\b(?:i|left|right|low|high)\s*\/=\s*2/.test(h))return {rank:'log',label:'O(log n)',detail:'The loop variable appears to grow or shrink geometrically.'};
  if(/\b(?:i|j|k|left|right|low|high|start|end)\s*(?:\+\+|--|\+=\s*1|-=\s*1)/.test(h)||/\b(?:i|j|k|left|right)\s*=\s*\w+\s*;/.test(h)||/\b(?:i|j|k)\s*<\s*(?:n|\w+\.length|\w+\.size\(\)|len\s*\()/.test(h))return {rank:'linear',label:'O(n)',detail:'The induction variable advances by a constant step toward a size-dependent bound.'};
  if(/\b(?:n|length|size)\b/.test(h))return {rank:'unknown',label:'O(?)',detail:'A loop is present, but its iteration count cannot be inferred confidently from the header.'};
  return {rank:'unknown',label:'O(?)',detail:'The loop bound or update is not a recognized growth pattern.'};
}
function analyzeBraced(source,tokens,language) {
  const findings=[], factors=[], assumptions=[], calls=new Map(); let confidence='high';
  const matching=new Map(), stack=[];
  tokens.forEach((t,i)=>{if(t.value==='{')stack.push(i);else if(t.value==='}'&&stack.length){const open=stack.pop();matching.set(open,i);}});
  const loops=[];
  for(let i=0;i<tokens.length;i++){
    if(tokens[i].value==='for'||tokens[i].value==='while'){
      let j=i+1,header='';
      if(tokens[j]?.value==='('){let depth=0;for(;j<tokens.length;j++){header+=tokens[j].value;if(tokens[j].value==='(')depth++;if(tokens[j].value===')'&&--depth===0){j++;break;}}}
      else {for(;j<tokens.length&&tokens[j].value!=='{'&&tokens[j].line<=tokens[i].line+2;j++)header+=tokens[j].value+' ';}
      let kind=loopKind(header,language); let end=j;
      while(end<tokens.length&&tokens[end].value!== '{'&&tokens[end].value!==';'&&tokens[end].line<=tokens[i].line+2)end++;
      if(tokens[end]?.value==='{')end=matching.get(end)??end;
      if(tokens[i].value==='while'&&kind.rank==='unknown'){
        const bodyText=tokens.slice(j+1,end).map(t=>t.value).join(' ');
        if(source.includes('mid')&&/\b(?:l|r|left|right|lo|hi|low|high)\s*=/.test(source))kind={rank:'log',label:'O(log n)',detail:'The loop updates search bounds around a midpoint, consistent with binary-search-style halving.'};
      }
      const nesting=loops.filter(loop=>i>loop.start&&i<loop.end).length;
      loops.push({start:i,end,line:tokens[i].line,kind});
      findings.push({line:tokens[i].line,title:(tokens[i].value==='for'?'For':'While')+' loop · '+kind.label,detail:kind.detail});
      factors.push({rank:kind.rank,label:kind.label});
      if(kind.rank==='unknown'){confidence='low';assumptions.push({title:'Unknown loop bound',detail:'Line '+tokens[i].line+': '+kind.detail});}
      if(nesting>0)findings.push({line:tokens[i].line,title:'Nested loop level '+(nesting+1),detail:'This loop is lexically nested inside '+nesting+' other loop(s).'});
    }
  }
  const ifCount=tokens.filter(t=>t.value==='if'||t.value==='switch').length;
  if(ifCount)findings.push({line:tokens.find(t=>t.value==='if'||t.value==='switch').line,title:'Conditional branches detected',detail:ifCount+' branch condition(s). Worst-case analysis follows the most expensive branch; sequential branches are not automatically multiplied.'});
  const functionNames=[];
  for(let i=1;i<tokens.length-1;i++)if(tokens[i].value==='('&&tokens[i-1].value.match(/^[A-Za-z_$][\w$]*$/)&&!['if','for','while','switch','catch','sizeof'].includes(tokens[i-1].value)){
    let depth=0,j=i;for(;j<tokens.length;j++){if(tokens[j].value==='(')depth++;if(tokens[j].value===')'&&--depth===0)break;}
    if(tokens[j+1]?.value==='{')functionNames.push({name:tokens[i-1].value,line:tokens[i-1].line,start:i,end:matching.get(j+1)??j+1});
  }
  let recursive=false;
  for(const fn of functionNames){const body=tokens.slice(fn.start,fn.end+1);const count=body.filter(t=>t.value===fn.name).length;if(count){recursive=true;const multi=count>1;findings.push({line:fn.line,title:'Recursive function · '+fn.name,detail:count+' recursive call occurrence(s) found in the function body.'});
      if(multi){factors.push({rank:'exponential',label:'O(2^n)'});assumptions.push({title:'Multiple recursive calls',detail:'Several self-call sites suggest branching recursion. The exact recurrence and overlap must be checked.'});confidence='estimated';}
      else if(/\/\s*2|>>\s*1/.test(body.map(t=>t.value).join(' '))){factors.push({rank:'log',label:'O(log n)'});assumptions.push({title:'Halving recurrence assumed',detail:'One recursive call appears to reduce the input by half; constant work per level is assumed.'});}
      else {factors.push({rank:'linear',label:'O(n)'});assumptions.push({title:'Linear-depth recursion assumed',detail:'One self-call appears to reduce the problem by a constant amount. Stack depth is estimated as O(n).'});}
    }}
  const allocationPattern=language==='python'?/\b(?:\[\s*0\s*\]\s*\*|list\s*\(|\{\s*\})/:/\b(?:new\s+\w+\s*\[|vector\s*<|ArrayList|HashMap|unordered_map|map\s*<)/;
  const allocation=allocationPattern.test(source);
  if(allocation)findings.push({line:1,title:'Dynamic allocation / container',detail:'A container or dynamic allocation appears. Its size depends on the allocated element count; inspect the expression to determine whether it grows with n.'});
  const unknownCalls=tokens.filter((t,i)=>t.value==='sort'||t.value==='stable_sort'||t.value==='qsort'||t.value==='sortBy');
  if(unknownCalls.length){findings.push({line:unknownCalls[0].line,title:'Sorting operation',detail:'Sorting is commonly O(n log n), but the exact guarantee depends on the language/library and comparator.'});factors.push({rank:'nlogn',label:'O(n log n)'});}
  const top=simplifyFactors(factors);
  let time=top.label;
  if(loops.length>1){
    const nestedPair=loops.some(a=>loops.some(b=>a!==b&&b.start>a.start&&b.start<a.end));
    if(nestedPair){const maxDepth=Math.max(...loops.map(loop=>loops.filter(other=>loop.start>other.start&&loop.start<other.end).length+1));const loopKinds=loops.map(l=>l.kind.rank);if(loopKinds.every(x=>x==='linear'))time=maxDepth>=3?'O(n^'+maxDepth+')':'O(n²)';else if(loopKinds.every(x=>x==='log'))time=maxDepth>=2?'O(log² n)':'O(log n)';else if(loopKinds.includes('unknown'))time='O(?)';else time='O(n log n)';}
    else if(loops.every(l=>l.kind.rank==='linear'))time='O(n)';
  }
  if(recursive&&loops.length)assumptions.push({title:'Loop + recursion composition',detail:'The analyzer reports the dominant visible growth pattern; verify whether the loop executes at every recursive level.'});
  if(!findings.length){confidence='low';assumptions.push({title:'No recognizable growth structure',detail:'No supported loop, recursion, or sorting construct was found. The snippet may still call functions with non-constant complexity.'});}
  if(tokens.some(t=>t.value==='break'||t.value==='return')&&loops.length)assumptions.push({title:'Early exits',detail:'Breaks and returns may reduce actual work for some inputs; the estimate uses the recognized loop bound as a worst-case model.'});
  let space='O(1)';
  if(allocation)space='O(n) (assumed)';
  if(recursive)space='O(n) stack (assumed)';
  if(allocation&&recursive)space='O(n) + recursion stack';
  return {time,space,confidence,findings,assumptions,reasoning:[
    {title:'Detected '+loops.length+' loop(s)',detail:loops.length?'Loop growth factors: '+loops.map(l=>l.kind.label).join(', ')+'.':'No supported loop construct was found.'},
    {title:'Branch handling',detail:ifCount?'Conditional paths are treated as alternatives; the worst visible branch dominates.':'No conditional branch was detected.'},
    {title:'Dominant growth',detail:'The reported time estimate is '+time+'. Constants and lower-order terms are omitted.'},
    {title:'Auxiliary memory',detail:space+'. Input storage is excluded; dynamic allocations and recursion depth are only estimated.'}
  ]};
}
function analyzePython(source) {
  const lines=source.split('\n');const loops=[];const findings=[];const assumptions=[];let maxDepth=0;let confidence='high';
  const active=[];
  lines.forEach((line,index)=>{if(!line.trim()||/^\s*#/.test(line))return;const indent=(line.match(/^\s*/)||[''])[0].replace(/\t/g,'    ').length;while(active.length&&active[active.length-1]>=indent)active.pop();if(/^\s*(for|while)\b/.test(line)){let kind=loopKind(line,'python');if(/^\s*while\b/.test(line)){const body=lines.slice(index+1).filter(next=>next.trim()&&((next.match(/^\s*/)||[''])[0].replace(/\t/g,'    ').length)>indent).join(' ');if((body.includes('//'))||(body.includes('mid')&&/\b(?:l|r|left|right|lo|hi|low|high)\s*=/.test(body)))kind={rank:'log',label:'O(log n)',detail:'The loop appears to halve its remaining search range.'};}active.push(indent);maxDepth=Math.max(maxDepth,active.length);loops.push(kind);findings.push({line:index+1,title:(/^\s*for/.test(line)?'For':'While')+' loop · '+kind.label,detail:kind.detail});if(kind.rank==='unknown'){confidence='low';assumptions.push({title:'Unknown loop bound',detail:'Line '+(index+1)+': '+kind.detail});}if(active.length>1)findings.push({line:index+1,title:'Nested loop level '+active.length,detail:'Indentation indicates nested loop structure.'});}});
  const funcs=[...source.matchAll(/^\s*def\s+(\w+)\s*\(/gm)];
  let recursive=false;for(const f of funcs){const name=f[1],start=f.index,bodyStart=start+f[0].length;const next=source.slice(bodyStart).search(/^\s*def\s+\w+\s*\(/m);const body=source.slice(bodyStart,next<0?undefined:bodyStart+next);const count=(body.match(new RegExp('\\b'+name+'\\s*\\(','g'))||[]).length;if(count){recursive=true;findings.push({line:source.slice(0,start).split('\n').length,title:'Recursive function · '+name,detail:count+' self-call occurrence(s) found.'});if(count>1){assumptions.push({title:'Branching recursion',detail:'Multiple recursive call sites may indicate exponential growth; inspect the recurrence.'});confidence='estimated';}else assumptions.push({title:'Recursive depth assumed',detail:'One self-call found. Depth depends on how the argument changes.'});}}
  if(/\b(?:sorted|sort)\s*\(/.test(source)){loops.push({rank:'nlogn',label:'O(n log n)'});findings.push({line:1,title:'Sorting operation',detail:'Python sorting is O(n log n) in the typical documented model.'});}
  if(/\[\s*[^\]]+\s+for\s+\w+\s+in\s+/.test(source)){findings.push({line:1,title:'List comprehension',detail:'Creates a collection proportional to the number of generated elements.'});}
  if(!findings.length){confidence='low';assumptions.push({title:'No recognizable growth structure',detail:'No supported loop, recursion, or sorting construct was found.'});}
  const nested= maxDepth>1;let time=nested?(loops.every(l=>l.rank==='linear')?'O(n²)':'O(?)'):simplifyFactors(loops).label;
  if(recursive)time=assumptions.some(a=>a.title==='Branching recursion')?'O(2^n) (possible)':'O(n) depth (assumed)';
  const alloc=/\[[^\]]+\s+for\s+\w+\s+in\s+|\[\s*0\s*\]\s*\*/.test(source);
  const space=alloc?'O(n) (assumed)':recursive?'O(n) stack (assumed)':'O(1)';
  return {time,space,confidence,findings,assumptions,reasoning:[
    {title:'Detected '+loops.length+' growth construct(s)',detail:loops.length?'Recognized growth factors: '+loops.map(l=>l.label).join(', ')+'.':'No supported loop construct was found.'},
    {title:'Indentation-based nesting',detail:'Maximum detected loop nesting depth: '+maxDepth+'.'},
    {title:'Dominant growth',detail:'The reported estimate is '+time+'. Constants and lower-order terms are omitted.'},
    {title:'Auxiliary memory',detail:space+'. Input storage is excluded.'}
  ]};
}
function runAnalysis() {
  const source=$('sourceCode').value;const language=$('languageSelect').value;
  if(!source.trim()){$('sourceCode').focus();return;}
  const tokens=tokenize(source);const result=language==='python'?analyzePython(source):analyzeBraced(source,tokens,language);
  $('report').hidden=false;$('timeBigO').textContent=result.time;$('spaceBigO').textContent=result.space;$('timeCase').textContent='Worst-case structural estimate';$('spaceCase').textContent='Excludes input storage';
  const pill=$('confidencePill');pill.textContent=result.confidence==='high'?'High confidence':result.confidence==='estimated'?'Estimated':'Low confidence';pill.className='confidence-pill '+(result.confidence==='high'?'high':result.confidence==='estimated'?'estimated':'low');
  $('structureCount').textContent=result.findings.length;$('structureSummary').textContent=result.findings.length+' recognized constructs';$('findingCount').textContent=result.findings.length+' findings';
  $('reasoningList').innerHTML=result.reasoning.map(item=>'<div class="reason-item"><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(item.detail)+'</p></div>').join('');
  $('assumptionList').innerHTML=result.assumptions.length?result.assumptions.map(item=>'<div class="assumption-item '+(/unknown|no recognizable/i.test(item.title)?'is-unknown':'')+'"><strong>'+escapeHTML(item.title)+'</strong><p>'+escapeHTML(item.detail)+'</p></div>').join(''):'<div class="reason-item"><strong>No major caveats detected</strong><p>Still verify library operations and the input constraints manually.</p></div>';
  $('findingList').innerHTML=result.findings.length?result.findings.map(item=>'<div class="finding"><span class="finding-line">L'+item.line+'</span><div><strong>'+escapeHTML(item.title)+'</strong><small>'+escapeHTML(item.detail)+'</small></div></div>').join(''):'<div class="history-empty">No supported constructs were recognized.</div>';
  const record={language,time:result.time,space:result.space,confidence:result.confidence,at:new Date().toISOString(),preview:source.trim().split('\n')[0].slice(0,90)};
  const history=readHistory();history.unshift(record);writeHistory(history.slice(0,9));renderHistory();$('report').scrollIntoView({behavior:'smooth',block:'start'});
}
function readHistory(){try{const value=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return[];}}
function writeHistory(items){try{localStorage.setItem(HISTORY_KEY,JSON.stringify(items));}catch(error){console.warn('Could not save analysis history',error);}}
function renderHistory(){const history=readHistory();$('historyList').innerHTML=history.length?history.map(item=>'<article class="history-item"><strong>'+escapeHTML(item.preview||'Code analysis')+'</strong><span>'+escapeHTML(item.language.toUpperCase())+' · Time '+escapeHTML(item.time)+' · Space '+escapeHTML(item.space)+' · '+new Date(item.at).toLocaleDateString()+'</span></article>').join(''):'<div class="history-empty">Your recent analyses will appear here on this device.</div>';}
function updateLineCount(){$('lineCount').textContent=$('sourceCode').value.split('\n').length+' lines';}
$('analyzeBtn').addEventListener('click',runAnalysis);$('sourceCode').addEventListener('input',updateLineCount);
$('clearCodeBtn').addEventListener('click',()=>{$('sourceCode').value='';updateLineCount();$('sourceCode').focus();});
document.querySelectorAll('[data-sample]').forEach(button=>button.addEventListener('click',()=>{$('sourceCode').value=samples[button.dataset.sample][$('languageSelect').value];updateLineCount();}));
$('languageSelect').addEventListener('change',()=>{const active=document.querySelector('[data-sample].is-active');if(active)$('sourceCode').value=samples[active.dataset.sample][$('languageSelect').value];updateLineCount();});
document.querySelectorAll('[data-sample]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-sample]').forEach(item=>item.classList.toggle('is-active',item===button));}));
$('clearHistoryBtn').addEventListener('click',()=>{writeHistory([]);renderHistory();});
$('sourceCode').value=samples.linear.cpp;updateLineCount();renderHistory();
})();