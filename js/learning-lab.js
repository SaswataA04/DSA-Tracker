/* DSA Learning Lab: offline hinting, sandboxed JS tests, dependency map, adaptive cards and readiness. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const CARD_KEY = 'dsa-learning-lab-card-state-v1';
  const ASSESSMENT_KEY = 'dsa-learning-lab-assessment-v1';
  const doneKey = 'dsa-clone-done';
  const masteryKey = 'dsa-tracker-mastery-v1';
  const activityKey = 'dsa-tracker-activity-v1';
  const safeRead = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value == null ? fallback : value; } catch (_) { return fallback; } };
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const done = new Set(safeRead(doneKey, []));
  const mastery = safeRead(masteryKey, {});
  const catalogue = typeof problems !== 'undefined' ? problems : [];
  const cardState = safeRead(CARD_KEY, {});
  const cards = [
    ['What invariant makes binary search safe?','The search interval must preserve the condition that any valid answer remains inside it. Each comparison must discard only a region proven impossible.'],
    ['When is a sliding window useful?','When a contiguous range can be expanded or contracted while maintaining a property, often in linear time.'],
    ['What is the key idea behind a monotonic stack?','Maintain elements in sorted order so each item is pushed and popped at most once, supporting next-greater/smaller queries.'],
    ['Why does BFS find shortest paths in an unweighted graph?','It explores vertices in nondecreasing distance layers; the first discovery of a vertex uses the fewest edges.'],
    ['What are overlapping subproblems in dynamic programming?','The same smaller states are reached repeatedly. Memoization or tabulation computes each state once and reuses it.'],
    ['What must a backtracking solution do after exploring a choice?','Undo the state change before exploring the next choice, preserving the invariant for sibling branches.'],
    ['When is a greedy strategy valid?','When a local choice can be shown to be part of some globally optimal solution, often via an exchange argument or invariant.'],
    ['What does a prefix sum represent?','A cumulative aggregate from the start through each index; range sums can be answered by subtracting two prefix values.'],
    ['What does union-find efficiently maintain?','A partition of elements into disjoint connected components, supporting near-constant amortized union and find operations.'],
    ['Why use a heap for top-k problems?','A bounded heap keeps only the best k candidates, reducing repeated full sorting when k is much smaller than n.']
  ];
  const hints = {
    'Hash Map / Hash Set':['Ask whether you need fast membership, frequency counts, or a mapping from a value to its previous position.','Choose what the key represents. Update the map as you scan rather than repeatedly searching the prefix.','Check duplicates, missing keys, and whether the map must store an index, count, or boolean.'],
    'Sliding Window':['Is the target a contiguous subarray or substring? If so, think about a moving interval.','Identify what makes the current window valid and which pointer can move to restore validity.','Try a single pass: expand right, update state, and shrink left while the invariant is broken.'],
    'Two Pointers':['Can sorted order or opposite ends help eliminate candidates without checking every pair?','Decide whether pointers move toward each other or advance at different speeds.','State why moving one pointer cannot skip a valid answer.'],
    'Binary Search':['Can the answer space be ordered so one comparison tells you which half is impossible?','Write the interval convention first: closed [lo, hi] or half-open [lo, hi).','Check progress on equality, boundary cases, and termination when the interval is empty.'],
    'Prefix Sum':['Are you answering repeated range-sum or cumulative-count questions?','Build a cumulative array with an explicit empty-prefix position.','For an inclusive range [l,r], subtract the prefix before l from the prefix through r.'],
    'Stack':['Does the most recently seen unresolved item need to be handled first?','Push candidates when they become relevant and pop when their condition is resolved.','Check empty-stack access and whether each item is pushed/popped at most once.'],
    'Monotonic Stack / Queue (Specific Variants)':['For each item, do you need the next greater/smaller value or a window extremum?','Choose increasing or decreasing order based on the comparison you need.','When a new value breaks monotonicity, pop and resolve affected indices.'],
    'Graph BFS':['Is the graph unweighted and the goal a minimum number of edges?','Use a queue and mark a node visited when enqueued, not when dequeued.','Store distance or parent information at first discovery.'],
    'Graph DFS':['Do you need reachability, connected components, or exhaustive traversal?','Track visited nodes before recursing to prevent cycles.','For grids, define bounds and the four/eight directions explicitly.'],
    'Dynamic Programming - 1D':['Can the problem be expressed using a smaller prefix or previous state?','Define dp[i] in one sentence before writing a recurrence.','Set base cases, transition dependencies, and iteration order.'],
    'Recursion / Divide and Conquer':['Can the problem be split into smaller instances of the same shape?','Define the base case and what each recursive call returns.','Combine subresults and ensure each call makes progress toward the base case.'],
    'Backtracking / Subsets / Combinations / Permutations':['Does the task ask to enumerate valid choices or arrangements?','Represent the current partial choice and the next decision position.','Choose, recurse, and undo; prune only when a branch cannot produce a valid result.'],
    'Heap / Priority Queue':['Do you repeatedly need the smallest or largest available candidate?','Use a min-heap or max-heap; for top-k, consider keeping a heap of size k.','Check whether stale entries need lazy deletion and whether ties matter.'],
    'Intervals (Merge / Insert / Overlap)':['Can sorting intervals by start time simplify the overlap relationships?','Sort once, then compare each interval with the end of the current merged interval.','Clarify whether touching endpoints count as overlapping.'],
    'Greedy':['Can you make a locally optimal choice and prove it never blocks an optimal solution?','Look for a sorting key, earliest-finish rule, or exchange argument.','Test a counterexample before trusting the greedy choice.'],
    'Dynamic Programming - 2D / Grid':['Does each state depend on a small set of neighboring coordinates or prefixes?','Define dp[i][j] and identify valid predecessor states.','Initialize boundaries and verify traversal order respects dependencies.'],
    'Topological Sort':['Are there directed prerequisites and must every dependency come first?','Compute indegrees and start with all zero-indegree nodes.','If fewer than V nodes are processed, the graph contains a cycle.'],
    'Union-Find (Disjoint Set)':['Do you need to merge groups and query whether two elements share a component?','Use parent roots, path compression, and union by size or rank.','Count successful merges or inspect component sizes as needed.'],
    'Tree DFS (Preorder / Inorder / Postorder)':['What information should be returned from each subtree?','Choose preorder, inorder, or postorder based on when the parent needs child results.','Handle null children and avoid shared mutable state unless you restore it.'],
    'Tree BFS (Level Order)':['Does the task ask for level-by-level information?','Process exactly the queue size at the start of each level.','Track depth or aggregate values while processing that fixed layer.']
  };
  const challengeMap = {
    'two-sum': { title:'Two Sum', starter:'function solve(input) {\n  const nums = input.nums;\n  const target = input.target;\n  // Return the two indices whose values add to target.\n  return [];\n}', tests:[[{nums:[2,7,11,15],target:9},[0,1]],[{nums:[3,2,4],target:6},[1,2]],[{nums:[3,3],target:6},[0,1]]]},
    'valid-parentheses': { title:'Valid Parentheses', starter:'function solve(input) {\n  // Return true when every bracket is correctly closed and nested.\n  return false;\n}', tests:[[{s:'()'},true],[{s:'()[]{}'},true],[{s:'(]'},false],[{s:'([)]'},false]]},
    'binary-search': { title:'Binary Search', starter:'function solve(input) {\n  // Return the index of target in sorted nums, or -1.\n  return -1;\n}', tests:[[{nums:[-1,0,3,5,9,12],target:9},4],[{nums:[-1,0,3,5,9,12],target:2},-1],[{nums:[5],target:5},0]]}
  };
  let currentCard = 0;
  let hintIndex = 0;
  let assessment = safeRead(ASSESSMENT_KEY, null);
  let assessmentTimer = null;
  let assessmentPassed = {};
  let runnerRequest = 0;
  let runnerTimer = null;

  function initLinksAndStats() {
    $('labSolved').textContent = done.size;
    $('labMastery').textContent = Object.keys(mastery).length ? Math.round(Object.values(mastery).filter(v => v === 'Mastered').length / Object.keys(mastery).length * 100) + '%' : '0%';
    $('labDue').textContent = cards.filter((card,index) => !cardState[index] || !cardState[index].due || cardState[index].due <= Date.now()).length;
    const challenge = safeRead('dsa-tracker-daily-challenges-v1', {});
    const today = new Date().toISOString().slice(0,10);
    const entry = challenge && challenge[today];
    $('challengePreview').textContent = entry && entry.problemId ? 'Today’s saved challenge is ready in your tracker. Open it to view the problem and history.' : 'Your tracker keeps one daily selection stable for the day. Open the challenge to see today’s problem and your recent picks.';
  }
  function initHints() {
    $('hintPattern').innerHTML = patterns.map(p => '<option value="' + esc(p[0]) + '">' + esc(p[0]) + '</option>').join('');
    $('nextHint').addEventListener('click', () => {
      const name = $('hintPattern').value;
      const steps = hints[name] || ['Identify the input structure and the operation repeated most often.','Look for an invariant or a smaller subproblem that makes the operation efficient.','State the complexity and test an edge case before coding.'];
      if (hintIndex >= steps.length) { $('hintOutput').textContent = 'No more hints. Write down your own approach and test it against a small example.'; return; }
      hintIndex++;
      $('hintOutput').textContent = 'Hint ' + hintIndex + ' of ' + steps.length + ': ' + steps[hintIndex - 1];
    });
    $('resetHints').addEventListener('click', () => { hintIndex = 0; $('hintOutput').textContent = 'Hints reset. Try reasoning about the pattern before revealing the next prompt.'; });
  }
  function renderWeakness() {
    const stats = patterns.map((p, index) => {
      const group = catalogue.filter(problem => problem.pattern === p[0]);
      const solved = group.filter(problem => done.has(problem.id)).length;
      const rated = group.filter(problem => mastery[problem.id]);
      const learning = rated.filter(problem => mastery[problem.id] === 'Learning').length;
      const lowConfidence = rated.filter(problem => mastery[problem.id] === 'Comfortable').length;
      const completionGap = group.length ? 1 - solved / group.length : 1;
      const uncertainty = solved ? Math.min(1, (learning * 1.3 + lowConfidence * 0.45 + Math.max(0, solved - rated.length) * 0.2) / solved) : 0.35;
      return { name:p[0], solved, total:group.length, score:Math.round((completionGap * 65 + uncertainty * 35)), index };
    }).sort((a,b) => b.score - a.score || a.index - b.index).slice(0,8);
    $('weaknessList').innerHTML = stats.map((item,i) => '<article class="lab-rank-item"><div><strong>' + (i+1) + '. ' + esc(item.name) + '</strong><br><small>' + item.solved + '/' + item.total + ' complete</small></div><div class="lab-track"><span style="width:' + item.score + '%"></span></div><strong>' + item.score + '</strong></article>').join('');
  }
  const prerequisites = {
    'Sliding Window':['Two Pointers'], 'Binary Search':['Sorting'], 'Prefix Sum':['Hash Map / Hash Set'],
    'Monotonic Stack / Queue (Specific Variants)':['Stack'], 'Queue / Deque':['Stack'],
    'Tree DFS (Preorder / Inorder / Postorder)':['Recursion / Divide and Conquer'],
    'Tree BFS (Level Order)':['Queue / Deque'], 'Binary Search Tree (BST)':['Tree DFS (Preorder / Inorder / Postorder)','Binary Search'],
    'Graph DFS':['Recursion / Divide and Conquer'], 'Graph BFS':['Queue / Deque'],
    'Matrix / Grid Traversal':['Graph BFS','Graph DFS'], 'Topological Sort':['Graph BFS','Graph DFS'],
    'Union-Find (Disjoint Set)':['Graph DFS'], 'Trie (Prefix Tree)':['String Manipulation / Parsing'],
    'Dynamic Programming - 1D':['Recursion / Divide and Conquer'],
    'Dynamic Programming - 2D / Grid':['Dynamic Programming - 1D'],
    'Dynamic Programming - Knapsack Style':['Dynamic Programming - 1D'],
    'Backtracking / Subsets / Combinations / Permutations':['Recursion / Divide and Conquer'],
    'Heap / Priority Queue':['Sorting'], 'Intervals (Merge / Insert / Overlap)':['Sorting'],
    'Greedy':['Sorting'], 'Two Heaps':['Heap / Priority Queue'],
    'K-way Merge':['Heap / Priority Queue'], 'Segment Tree':['Binary Search','Prefix Sum'],
    'Binary Indexed Tree (Fenwick Tree)':['Prefix Sum','Bit Manipulation'],
    'Game Theory / Minimax':['Dynamic Programming - 1D'], 'Cyclic Sort':['Sorting']
  };
  function renderGraph() {
    const names = patterns.map(p => p[0]);
    $('dependencyGraph').innerHTML = names.map((name,i) => {
      const req = prerequisites[name] || [];
      const next = names.filter(candidate => (prerequisites[candidate] || []).includes(name));
      return '<button class="lab-node" type="button" data-pattern-node="' + i + '"><strong>' + esc(name) + '</strong><small>Needs: ' + (req.length ? esc(req.join(' · ')) : 'Foundational') + '<br>Unlocks: ' + (next.length ? esc(next.slice(0,2).join(' · ')) : 'Explore related patterns') + '</small></button>';
    }).join('');
    $('dependencyGraph').addEventListener('click', event => {
      const node = event.target.closest('[data-pattern-node]');
      if (!node) return;
      $('dependencyGraph').querySelectorAll('.lab-node').forEach(el => el.classList.remove('active'));
      node.classList.add('active');
      const name = names[Number(node.dataset.patternNode)];
      const req = prerequisites[name] || [];
      node.querySelector('small').textContent = 'Prerequisites: ' + (req.length ? req.join(' · ') : 'No prerequisites listed') + '. Suggested next steps: ' + names.filter(candidate => (prerequisites[candidate] || []).includes(name)).join(' · ');
    });
  }
  function renderCard() {
    const dueCards = cards.map((card,index) => ({card,index,state:cardState[index] || {due:0,step:0}})).filter(item => !item.state.due || item.state.due <= Date.now());
    if (!dueCards.length) {
      const next = Math.min.apply(null, cards.map((card,index) => (cardState[index] || {}).due || Date.now()));
      $('cardQuestion').textContent = 'You are caught up for now.';
      $('cardAnswer').hidden = true;
      $('cardAnswer').textContent = '';
      $('cardCount').textContent = 'All cards reviewed';
      $('cardSchedule').textContent = 'Next review: ' + new Date(next).toLocaleString();
      $('revealCard').disabled = true;
      document.querySelectorAll('[data-card-rating]').forEach(button => button.disabled = true);
      return;
    }
    currentCard = dueCards[0].index;
    $('cardQuestion').textContent = cards[currentCard][0];
    $('cardAnswer').textContent = cards[currentCard][1];
    $('cardAnswer').hidden = true;
    $('cardCount').textContent = 'Card ' + (currentCard + 1) + ' of ' + cards.length;
    $('cardSchedule').textContent = 'Rate your recall after revealing the answer. Due cards appear first.';
    $('revealCard').disabled = false;
    document.querySelectorAll('[data-card-rating]').forEach(button => button.disabled = true);
  }
  function rateCard(rating) {
    const previous = cardState[currentCard] || {step:0};
    const steps = rating === 'again' ? 0 : rating === 'good' ? Math.min(6,(previous.step || 0)+1) : Math.min(6,(previous.step || 0)+2);
    const intervals = [1,2,4,7,14,30,60];
    const due = Date.now() + intervals[steps] * 86400000;
    cardState[currentCard] = {step:steps,due:due,rating:rating,reviewedAt:Date.now()};
    localStorage.setItem(CARD_KEY,JSON.stringify(cardState));
    renderCard();
    initLinksAndStats();
  }
  function initFlashcards() {
    $('revealCard').addEventListener('click', () => {
      $('cardAnswer').hidden = false;
      document.querySelectorAll('[data-card-rating]').forEach(button => button.disabled = false);
    });
    document.querySelectorAll('[data-card-rating]').forEach(button => button.addEventListener('click', () => rateCard(button.dataset.cardRating)));
    renderCard();
  }
  function loadStarter() {
    const id = $('runnerProblem').value;
    $('codeEditor').value = challengeMap[id].starter;
    $('testResults').textContent = 'Starter loaded for ' + challengeMap[id].title + '. Complete solve(input), then run tests.';
  }
  function runTests() {
    const id = $('runnerProblem').value;
    const challenge = challengeMap[id];
    const requestId = ++runnerRequest;
    const frame = $('codeSandbox');
    if (runnerTimer) clearTimeout(runnerTimer);
    const csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; img-src 'none'; style-src 'none'";
    const source = '<!doctype html><meta http-equiv="Content-Security-Policy" content="' + csp + '"><script>window.addEventListener("message",async function(event){if(event.source!==parent)return;var data=event.data;if(!data||data.type!=="execute")return;var logs=[];var fakeConsole={log:function(){logs.push(Array.from(arguments).join(" "));},error:function(){logs.push(Array.from(arguments).join(" "));}};try{var fn=new Function("input","console",data.code+";if(typeof solve!==\"function\")throw new Error(\"Define solve(input) first.\");return solve(input);");var result=await fn(data.input,fakeConsole);parent.postMessage({type:"result",id:data.id,result:result,logs:logs},"*");}catch(error){parent.postMessage({type:"result",id:data.id,error:String(error),logs:logs},"*");}});<\/script>';
    frame.srcdoc = source;
    frame.hidden = true;
    frame.onload = () => {
      const outcomes = [];
      let index = 0;
      const next = () => {
        if (index >= challenge.tests.length) {
          const passed = outcomes.filter(item => item.pass).length;
          $('testResults').innerHTML = outcomes.map((item,i) => '<div class="' + (item.pass ? 'pass' : 'fail') + '">' + (item.pass ? 'PASS' : 'FAIL') + ' · Test ' + (i+1) + ': ' + esc(item.message) + '</div>').join('') + '<strong>' + passed + '/' + outcomes.length + ' tests passed</strong>';
          if (assessment && assessment.active) assessmentPassed[id] = passed === outcomes.length;
          return;
        }
        const test = challenge.tests[index];
        const thisIndex = index++;
        const listener = event => {
          if (event.source !== frame.contentWindow || !event.data || event.data.type !== 'result' || event.data.id !== requestId + '-' + thisIndex) return;
          window.removeEventListener('message',listener);
          const response = event.data;
          const actual = JSON.stringify(response.result);
          const expected = JSON.stringify(test[1]);
          outcomes.push({pass:!response.error && actual===expected,message:response.error || ('expected ' + expected + ', received ' + actual)});
          next();
        };
        window.addEventListener('message',listener);
        frame.contentWindow.postMessage({type:'execute',id:requestId+'-'+thisIndex,code:$('codeEditor').value,input:test[0]},'*');
      };
      next();
    };
    runnerTimer = setTimeout(() => {
      $('testResults').textContent = 'Execution timed out after 2 seconds. The sandbox was reset; check for an infinite loop.';
      frame.srcdoc = '<!doctype html><p>Sandbox reset.</p>';
    },2000);
    const clearWhenDone = () => {
      if ($('testResults').textContent.includes('tests passed')) clearTimeout(runnerTimer);
    };
    const observer = new MutationObserver(clearWhenDone);
    observer.observe($('testResults'),{childList:true,subtree:true,characterData:true});
    setTimeout(() => observer.disconnect(),2500);
  }
  function initRunner() {
    $('loadStarter').addEventListener('click',loadStarter);
    $('runnerProblem').addEventListener('change',loadStarter);
    $('runTests').addEventListener('click',runTests);
    loadStarter();
  }
  function renderAnalytics() {
    const total = catalogue.length || 820;
    const solved = done.size;
    const completion = solved / total;
    const patternProgress = patterns.filter(p => catalogue.some(problem => problem.pattern === p[0] && done.has(problem.id))).length / patterns.length;
    const rated = Object.keys(mastery).filter(id => catalogue.some(problem => problem.id === id));
    const masteryScore = rated.length ? rated.filter(id => mastery[id] === 'Mastered').length / rated.length : 0;
    const hard = catalogue.filter(problem => problem.difficulty === 'Hard');
    const difficultyExposure = hard.length ? hard.filter(problem => done.has(problem.id)).length / hard.length : 0;
    const readiness = Math.round(completion * 45 + patternProgress * 20 + masteryScore * 20 + difficultyExposure * 15);
    const history = safeRead(activityKey,{});
    const recentDays = Object.keys(history).filter(key => (Date.now()-Date.parse(key+'T00:00:00')) < 14*86400000);
    const recentSolved = recentDays.reduce((sum,key) => sum + (Array.isArray(history[key]) ? history[key].length : 0),0);
    const weeklyPace = recentSolved / 2;
    const remaining = Math.max(0,total-solved);
    const weeks = weeklyPace > 0 ? Math.ceil(remaining/weeklyPace) : null;
    $('labReadiness').textContent = readiness + '/100';
    $('analyticsPanel').innerHTML = [
      ['Catalogue completion',Math.round(completion*100)+'%',solved+' of '+total+' problems'],
      ['Pattern breadth',Math.round(patternProgress*100)+'%',patterns.filter(p => catalogue.some(problem => problem.pattern===p[0] && done.has(problem.id))).length+' of '+patterns.length+' patterns started'],
      ['Recorded mastery',Math.round(masteryScore*100)+'%',rated.length+' problems rated'],
      ['Hard exposure',Math.round(difficultyExposure*100)+'%',hard.filter(problem=>done.has(problem.id)).length+' of '+hard.length+' Hard problems'],
      ['Recent pace',weeklyPace.toFixed(1)+' / week',recentSolved+' problems across the last 14 days'],
      ['Estimated remaining time',weeks===null?'Not enough activity data':weeks+' weeks','Linear estimate at your recent pace; not a forecast']
    ].map(item=>'<article><span>'+item[0]+'</span><strong>'+item[1]+'</strong><small>'+item[2]+'</small></article>').join('');
    $('labSolved').textContent = solved;
  }
  function initAssessment() {
    const tasks = Object.keys(challengeMap);
    $('assessmentTasks').innerHTML = tasks.map(id => '<article class="lab-task"><strong>'+challengeMap[id].title+'</strong><small>Implement solve(input), then select this task in the runner and run its tests.</small></article>').join('');
    let remaining = assessment && assessment.active ? Math.max(0,Math.ceil((assessment.endsAt-Date.now())/1000)) : 900;
    const paint = () => {
      const minutes=Math.floor(remaining/60),seconds=remaining%60;
      $('assessmentClock').textContent=String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0');
      if (remaining<=0 && assessment && assessment.active) finishAssessment(true);
    };
    const tick = () => { if (!assessment || !assessment.active) return; remaining=Math.max(0,Math.ceil((assessment.endsAt-Date.now())/1000)); paint(); };
    function start() {
      assessment={active:true,startedAt:Date.now(),endsAt:Date.now()+900000};
      assessmentPassed={};
      localStorage.setItem(ASSESSMENT_KEY,JSON.stringify(assessment));
      $('assessmentStatus').textContent='In progress';
      $('startAssessment').disabled=true;
      $('finishAssessment').disabled=false;
      if (assessmentTimer) clearInterval(assessmentTimer);
      assessmentTimer=setInterval(tick,500);
      tick();
    }
    window.finishAssessment = finishAssessment;
    function finishAssessment(auto) {
      if (!assessment || !assessment.active) return;
      assessment.active=false;
      assessment.finishedAt=Date.now();
      assessment.passed=Object.keys(assessmentPassed).filter(key=>assessmentPassed[key]).length;
      assessment.total=tasks.length;
      localStorage.setItem(ASSESSMENT_KEY,JSON.stringify(assessment));
      if (assessmentTimer) clearInterval(assessmentTimer);
      $('assessmentStatus').textContent=auto?'Time expired':'Submitted';
      $('startAssessment').disabled=false;
      $('finishAssessment').disabled=true;
      $('assessmentResults').textContent='Assessment saved locally: '+assessment.passed+' / '+assessment.total+' tasks passed. Scores are based on visible example tests only.';
    }
    $('startAssessment').addEventListener('click',start);
    $('finishAssessment').addEventListener('click',()=>finishAssessment(false));
    if (assessment && assessment.active && assessment.endsAt>Date.now()) {
      $('assessmentStatus').textContent='Resumed';
      $('startAssessment').disabled=true;
      $('finishAssessment').disabled=false;
      assessmentTimer=setInterval(tick,500);
      tick();
    } else {
      $('assessmentStatus').textContent=assessment && assessment.finishedAt?'Last score: '+(assessment.passed||0)+'/'+(assessment.total||tasks.length):'Not started';
      if (assessment && assessment.finishedAt) $('assessmentResults').textContent='Previous assessment: '+(assessment.passed||0)+' / '+(assessment.total||tasks.length)+' tasks passed.';
    }
  }
  function init() {
    initLinksAndStats();initHints();renderWeakness();renderGraph();initFlashcards();initRunner();initAssessment();renderAnalytics();
    $('refreshWeakness').addEventListener('click',renderWeakness);
    $('refreshAnalytics').addEventListener('click',renderAnalytics);
    window.addEventListener('storage',event=>{if([doneKey,masteryKey,activityKey].includes(event.key)){renderWeakness();renderAnalytics();initLinksAndStats();}});
  }
  init();
})();