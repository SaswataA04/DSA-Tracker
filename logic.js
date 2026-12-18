const patterns=[
["Hash Map / Hash Set", "Fast lookups, frequency counting, and uniqueness.", "Beginner"],
["Sliding Window", "Maintain a moving range while scanning arrays and strings.", "Beginner"],
["Two Pointers", "Use two indices to compare, partition, or converge.", "Beginner"],
["Binary Search", "Narrow a sorted search space efficiently.", "Beginner"],
["Prefix Sum", "Use cumulative totals for fast range calculations.", "Beginner"],
["String Manipulation / Parsing", "Parse, transform, and reason about strings.", "Intermediate"],
["String Matching / Pattern Search", "Find matching sequences and string patterns.", "Intermediate"],
["Stack", "Use last-in, first-out processing.", "Beginner"],
["Monotonic Stack / Queue (Specific Variants)", "Maintain a monotonic sequence for range queries.", "Intermediate"],
["Queue / Deque", "Process items in order or from either end.", "Beginner"],
["Tree DFS (Preorder / Inorder / Postorder)", "Explore tree branches using depth-first traversal.", "Intermediate"],
["Tree BFS (Level Order)", "Explore tree nodes level by level.", "Intermediate"],
["Dynamic Programming - 1D", "Reuse solutions to overlapping subproblems.", "Intermediate"],
["Recursion / Divide and Conquer", "Break problems into smaller subproblems.", "Intermediate"],
["Backtracking / Subsets / Combinations / Permutations", "Explore choices and backtrack when needed.", "Intermediate"],
["Graph DFS", "Explore graph components and paths deeply.", "Advanced"],
["Graph BFS", "Explore graph layers and shortest unweighted paths.", "Advanced"],
["Matrix / Grid Traversal", "Traverse and reason about two-dimensional grids.", "Intermediate"],
["Heap / Priority Queue", "Repeatedly retrieve the highest- or lowest-priority item.", "Intermediate"],
["Intervals (Merge / Insert / Overlap)", "Sort, merge, and reason about overlapping ranges.", "Intermediate"],
["Greedy", "Choose locally optimal steps when justified.", "Intermediate"],
["Dynamic Programming - 2D / Grid", "Build solutions across two dimensions.", "Advanced"],
["Sorting", "Order values to simplify later operations.", "Beginner"],
["Fast & Slow Pointers (Linked List)", "Use pointer speeds to detect cycles or midpoints.", "Intermediate"],
["Linked List Reversal / Manipulation", "Rewire nodes and manipulate linked lists.", "Intermediate"],
["Binary Search Tree (BST)", "Use ordered tree properties.", "Intermediate"],
["Bit Manipulation", "Use binary representations and bitwise operations.", "Intermediate"],
["Dynamic Programming - Knapsack Style", "Choose combinations under constraints.", "Advanced"],
["Design Problems", "Design data structures with required operations.", "Intermediate"],
["Topological Sort", "Order nodes subject to directed dependencies.", "Advanced"],
["Union-Find (Disjoint Set)", "Track connected components as they merge.", "Advanced"],
["Trie (Prefix Tree)", "Store words using shared prefixes.", "Intermediate"],
["Cyclic Sort", "Place values into their correct indexed positions.", "Intermediate"],
["Math / Number Theory", "Use arithmetic, divisibility, and number properties.", "Intermediate"],
["Sliding Window Maximum / Minimum (Specific Variants)", "Maintain max/min values in moving windows.", "Advanced"],
["Simulation / Array Rearrangement", "Simulate operations and rearrange arrays.", "Intermediate"],
["Two Heaps", "Combine heaps to manage ordered partitions.", "Advanced"],
["K-way Merge", "Merge multiple sorted sequences efficiently.", "Advanced"],
["Game Theory / Minimax", "Reason about optimal moves in competitive games.", "Advanced"],
["Segment Tree", "Support dynamic range queries and updates.", "Advanced"],
["Binary Indexed Tree (Fenwick Tree)", "Maintain prefix aggregates with updates.", "Advanced"]];
const problems=[];
// Parse the catalogue embedded in index.html. No fetch, CDN, or external data file is used.
(function loadEmbeddedCatalogue(){
  const catalog = document.getElementById('catalogData').textContent.trim().split(/\r?\n/);
  let currentNum = 0;
  const positions = new Map();
  const specialSlugs = {
    'Sum of Scores of Built Strings — substitute: Eventual Safe States variant: Longest Cycle in a Graph': 'longest-cycle-in-a-graph',
    'Minimax Game — substitute: Min and Max': 'find-the-most-competitive-subsequence'
  };
  const slugFor = title => {
    if (specialSlugs[title]) return specialSlugs[title];
    const substituteParts = title.split(/—\s*substitute:\s*/i);
    let sourceTitle = substituteParts.length > 1 ? substituteParts[substituteParts.length - 1] : title;
    sourceTitle = sourceTitle.replace(/\(([^)]*)\)/g, '$1').replace(/[’']/g, '');
    return sourceTitle.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  for (const line of catalog) {
    if (!line.trim()) continue;
    if (line.startsWith('@@')) {
      currentNum = Number(line.slice(2).split('|', 1)[0]);
      positions.set(currentNum, 0);
      continue;
    }
    const split = line.lastIndexOf('|');
    const name = line.slice(0, split).trim();
    const difficulty = line.slice(split + 1).trim();
    const pos = positions.get(currentNum) + 1;
    positions.set(currentNum, pos);
    problems.push({
      id: `p${currentNum}-${pos}`,
      name,
      difficulty,
      pattern: patterns[currentNum - 1][0],
      url: `https://leetcode.com/problems/${slugFor(name)}/`
    });
  }
  if (problems.length !== 820 || patterns.length !== 41 || [...positions.values()].some(n => n !== 20)) {
    throw new Error('Embedded catalogue integrity check failed.');
  }
})();
const DONE_KEY = 'dsa-clone-done';
const REVIEW_KEY = 'dsa-clone-daily-review';
const ACTIVITY_KEY = 'dsa-tracker-activity-v1';
const WEEKLY_GOAL_KEY = 'dsa-tracker-weekly-goal-v1';
const REVISION_KEY = 'dsa-tracker-revision-v1';
const NOTES_KEY = 'dsa-tracker-problem-notes-v1';
const FOCUS_SESSIONS_KEY = 'dsa-tracker-focus-sessions-v1';
const PRACTICE_HISTORY_KEY = 'dsa-tracker-practice-history-v1';
const SAVED_PROBLEMS_KEY = 'dsa-tracker-saved-problems-v1';
const MASTERY_KEY = 'dsa-tracker-mastery-v1';
const DAILY_CHALLENGES_KEY = 'dsa-tracker-daily-challenges-v1';
const $ = id => document.getElementById(id);

function readJSON(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return parsed ?? fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage.`, error);
    return fallback;
  }
}

let completed = new Set(readJSON(DONE_KEY, []));
let dailyReviewHistory = readJSON(REVIEW_KEY, {});
let activityHistory = readJSON(ACTIVITY_KEY, {});
if (!activityHistory || typeof activityHistory !== 'object' || Array.isArray(activityHistory)) activityHistory = {};
let activityMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
if (!dailyReviewHistory || typeof dailyReviewHistory !== 'object' || Array.isArray(dailyReviewHistory)) {
  dailyReviewHistory = {};
}
let selectedPattern = '';
let activeTab = 'all';
let revisionSchedule = readJSON(REVISION_KEY, {});
let problemNotes = readJSON(NOTES_KEY, {});
if (!problemNotes || typeof problemNotes !== 'object' || Array.isArray(problemNotes)) problemNotes = {};
let activeNotesProblemId = null;
let dailyChallenges = readJSON(DAILY_CHALLENGES_KEY, {});
if (!dailyChallenges || typeof dailyChallenges !== 'object' || Array.isArray(dailyChallenges)) dailyChallenges = {};
let masteryRatings = readJSON(MASTERY_KEY, {});
if (!masteryRatings || typeof masteryRatings !== 'object' || Array.isArray(masteryRatings)) masteryRatings = {};
let savedProblems = readJSON(SAVED_PROBLEMS_KEY, []);
if (!Array.isArray(savedProblems)) savedProblems = [];
let practiceHistory = readJSON(PRACTICE_HISTORY_KEY, []);
if (!Array.isArray(practiceHistory)) practiceHistory = [];
let currentPracticeProblemId = null;
let focusSessions = readJSON(FOCUS_SESSIONS_KEY, []);
if (!Array.isArray(focusSessions)) focusSessions = [];
let focusMode = 'focus';
let focusDurationMinutes = 25;
let breakDurationMinutes = 5;
let focusRemainingSeconds = focusDurationMinutes * 60;
let focusElapsedSeconds = 0;
let focusLastStartedAt = null;
let focusTimerStatus = 'idle';
let focusInterval = null;
if (!revisionSchedule || typeof revisionSchedule !== 'object' || Array.isArray(revisionSchedule)) revisionSchedule = {};

function save() {
  localStorage.setItem(DONE_KEY, JSON.stringify([...completed]));
  renderStats();
  renderAnalytics();
  renderSkillGapAnalyzer();
  renderWeeklyGoal();
  renderRevisionQueue();
  renderProblemJournal();
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function prettyDate(date = new Date()) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  }).format(date);
}

function storeActivityHistory() { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activityHistory)); }
function activityIdsFor(dateKey) { const ids = activityHistory[dateKey]; return Array.isArray(ids) ? ids : []; }
function recordProblemActivity(id, isCompleted) {
  if (!isCompleted) {
    for (const key of Object.keys(activityHistory)) {
      const ids = activityIdsFor(key).filter(existingId => existingId !== id);
      if (ids.length) activityHistory[key] = ids;
      else delete activityHistory[key];
    }
  } else {
    const key = localDateKey();
    const ids = new Set(activityIdsFor(key));
    ids.add(id);
    activityHistory[key] = [...ids];
  }
  storeActivityHistory();
}
function dateFromKey(key) { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d); }
function dayDifference(a,b) {
  return Math.round((Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/86400000);
}
function getActivityStreaks() {
  const days = Object.keys(activityHistory).filter(k=>activityIdsFor(k).length).sort().map(dateFromKey);
  if (!days.length) return {current:0,longest:0};
  let longest=1,run=1;
  for(let i=1;i<days.length;i++){run=dayDifference(days[i-1],days[i])===1?run+1:1;longest=Math.max(longest,run);}
  const today=new Date();today.setHours(0,0,0,0);
  let current=0;
  if(dayDifference(days[days.length-1],today)<=1){
    current=1;
    for(let i=days.length-1;i>0;i--){if(dayDifference(days[i-1],days[i])!==1)break;current++;}
  }
  return {current,longest};
}
function renderActivityHeatmap() {
  const end=new Date();end.setHours(0,0,0,0);
  const rangeStart=new Date(end);rangeStart.setDate(rangeStart.getDate()-364);
  const start=new Date(rangeStart);start.setDate(start.getDate()-((start.getDay()+6)%7));
  $('activityMonthLabel').textContent=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'}).format(activityMonth);
  $('activityNext').disabled=activityMonth.getFullYear()===end.getFullYear()&&activityMonth.getMonth()===end.getMonth();
  const prefix=`${activityMonth.getFullYear()}-${String(activityMonth.getMonth()+1).padStart(2,'0')}-`;
  const monthEntries=Object.entries(activityHistory).filter(([k])=>k.startsWith(prefix));
  $('monthSolved').textContent=monthEntries.reduce((s,[k])=>s+activityIdsFor(k).length,0).toLocaleString();
  $('monthActiveDays').textContent=monthEntries.filter(([k])=>activityIdsFor(k).length).length;
  const streaks=getActivityStreaks();
  $('currentStreak').textContent=`${streaks.current} ${streaks.current===1?'day':'days'}`;
  $('longestStreak').textContent=`${streaks.longest} ${streaks.longest===1?'day':'days'}`;
  const weeks=Math.ceil((dayDifference(start,end)+1)/7),monthLabels=[],cells=[];
  let prevMonth=-1,total=0;
  for(let w=0;w<weeks;w++){
    const ws=new Date(start);ws.setDate(start.getDate()+w*7);
    if(ws.getMonth()!==prevMonth){monthLabels.push({week:w,label:new Intl.DateTimeFormat(undefined,{month:'short'}).format(ws)});prevMonth=ws.getMonth();}
    for(let d=0;d<7;d++){
      const date=new Date(ws);date.setDate(ws.getDate()+d);
      const key=localDateKey(date),count=activityIdsFor(key).length;
      if(date>=rangeStart&&date<=end)total+=count;
      const level=count===0?0:count===1?1:count<=3?2:count<=5?3:4;
      const future=date>end;
      cells.push(`<button type="button" class="heat-cell heat-level-${level}" data-date="${key}" title="${count} problem${count===1?'':'s'} on ${prettyDate(date)}" aria-label="${count} problem${count===1?'':'s'} on ${prettyDate(date)}" ${future?'disabled aria-hidden="true"':''}></button>`);
    }
  }
  const labels=monthLabels.map(x=>`<span style="grid-column:${x.week+2}">${x.label}</span>`).join('');
  $('activityHeatmap').innerHTML=`<div class="heat-months" style="grid-template-columns:31px repeat(${weeks},12px)"><span></span>${labels}</div><div class="heat-grid-wrap"><div class="heat-weekdays"><span>Mon</span><span></span><span>Wed</span><span></span><span>Fri</span><span></span><span>Sun</span></div><div class="heat-grid" style="grid-template-columns:repeat(${weeks},12px)">${cells.join('')}</div></div>`;
  $('activityTotal').textContent=`${total.toLocaleString()} problems completed in the last year`;
  $('heatmapRange').textContent=`Last 365 days · ${prettyDate(rangeStart)} – ${prettyDate(end)}`;
}

function storeDailyReviewHistory() {
  // Keep the current entry and a useful amount of history, without letting storage grow forever.
  const keys = Object.keys(dailyReviewHistory).sort();
  for (const oldKey of keys.slice(0, Math.max(0, keys.length - 90))) {
    delete dailyReviewHistory[oldKey];
  }
  localStorage.setItem(REVIEW_KEY, JSON.stringify(dailyReviewHistory));
}

function shuffleInPlace(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function previousReviewBefore(todayKey) {
  const previousKey = Object.keys(dailyReviewHistory)
    .filter(key => key < todayKey && Array.isArray(dailyReviewHistory[key]?.ids))
    .sort()
    .pop();
  return previousKey ? dailyReviewHistory[previousKey] : null;
}

function samePair(first, second) {
  if (!Array.isArray(first) || !Array.isArray(second) || first.length !== 2 || second.length !== 2) return false;
  return first.includes(second[0]) && first.includes(second[1]) && second.includes(first[0]) && second.includes(first[1]);
}

function ensureTodayReview() {
  const todayKey = localDateKey();
  if (dailyReviewHistory[todayKey]) return dailyReviewHistory[todayKey];

  // Only generate the day's picks from questions the user has already marked as practiced.
  const practicedIds = problems.filter(problem => completed.has(problem.id)).map(problem => problem.id);
  if (practicedIds.length === 0) return null;

  const shuffled = shuffleInPlace([...practicedIds]);
  const ids = shuffled.slice(0, 2);
  const previous = previousReviewBefore(todayKey);

  // Avoid repeating the exact pair from the last generated review day whenever the pool allows it.
  if (ids.length === 2 && practicedIds.length > 2 && previous && samePair(ids, previous.ids)) {
    const alternatives = practicedIds.filter(id => !ids.includes(id) && !previous.ids.includes(id));
    if (alternatives.length) ids[1] = alternatives[Math.floor(Math.random() * alternatives.length)];
  }

  dailyReviewHistory[todayKey] = { ids, reviewed: [], createdAt: new Date().toISOString() };
  storeDailyReviewHistory();
  return dailyReviewHistory[todayKey];
}


function getWeeklyGoal() {
  const value = Number(localStorage.getItem(WEEKLY_GOAL_KEY));
  return Number.isInteger(value) && value >= 1 && value <= 200 ? value : 10;
}

function getWeekStart(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  return start;
}

function renderWeeklyGoal() {
  const goal = getWeeklyGoal();
  const today = new Date();
  const start = getWeekStart(today);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const todayKey = localDateKey(today);
  const endOfWeek = localDateKey(end);
  const weekCount = Object.keys(activityHistory)
    .filter(key => key >= localDateKey(start) && key <= todayKey)
    .reduce((sum, key) => sum + activityIdsFor(key).length, 0);
  const remaining = Math.max(0, goal - weekCount);
  const percent = Math.min(100, Math.round(weekCount / goal * 100));
  const daysLeft = Math.max(1, 7 - Math.floor((today - start) / 86400000));
  const dailyPace = remaining === 0 ? 0 : Math.ceil(remaining / daysLeft);

  $('weeklyGoalInput').value = goal;
  $('goalWeekLabel').textContent = `${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(start)} – ${new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(end)}`;
  $('goalProgressLabel').textContent = `${weekCount} of ${goal} problems completed`;
  $('goalPercent').textContent = `${percent}%`;
  $('goalProgressBar').style.width = `${percent}%`;
  $('goalCompleted').textContent = weekCount.toLocaleString();
  $('goalRemaining').textContent = remaining.toLocaleString();
  $('goalDailyPace').textContent = remaining === 0 ? '✓' : dailyPace.toLocaleString();
  $('goalFeedback').textContent = remaining === 0
    ? 'Weekly goal reached. Brilliant consistency—keep the rhythm going.'
    : weekCount === 0
      ? 'Your week is a blank page. Start with one problem today.'
      : `${remaining} more to go. Aim for about ${dailyPace} a day to reach your target.`;
}

function saveRevisionSchedule() {
  localStorage.setItem(REVISION_KEY, JSON.stringify(revisionSchedule));
}

function addToRevision(id) {
  const problem = problems.find(item => item.id === id);
  if (!problem || !completed.has(id)) return;
  if (!revisionSchedule[id]) {
    revisionSchedule[id] = { due: localDateKey(), interval: 0, reviews: 0, added: localDateKey() };
    saveRevisionSchedule();
  }
  renderRevisionQueue();
  renderProblems();
  $('toast').textContent = 'Added to your revision queue';
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1300);
}

function reviewRevision(id, rating) {
  const item = revisionSchedule[id];
  if (!item || !['again', 'hard', 'good', 'easy'].includes(rating)) return;
  const today = new Date();
  const intervals = [1, 3, 7, 14, 30, 60];
  let index = Math.max(0, intervals.indexOf(Number(item.interval)));
  if (rating === 'again') index = 0;
  else if (rating === 'hard') index = Math.max(0, Math.min(intervals.length - 1, index + (item.reviews === 0 ? 0 : 0)));
  else if (rating === 'good') index = Math.min(intervals.length - 1, index + 1);
  else index = Math.min(intervals.length - 1, index + 2);
  const days = intervals[index];
  const due = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  due.setDate(due.getDate() + days);
  item.interval = days;
  item.due = localDateKey(due);
  item.reviews = (Number(item.reviews) || 0) + 1;
  item.lastReviewed = localDateKey(today);
  item.lastRating = rating;
  saveRevisionSchedule();
  renderRevisionQueue();
}

function renderRevisionQueue() {
  const entries = Object.entries(revisionSchedule)
    .map(([id, data]) => ({ id, data, problem: problems.find(problem => problem.id === id) }))
    .filter(item => item.problem && item.data && /^\\d{4}-\\d{2}-\\d{2}$/.test(item.data.due || ''));
  const today = localDateKey();
  const due = entries.filter(item => item.data.due <= today).sort((a,b) => a.data.due.localeCompare(b.data.due));
  const upcoming = entries.filter(item => item.data.due > today).sort((a,b) => a.data.due.localeCompare(b.data.due));
  $('revisionSummary').textContent = `${due.length} due · ${entries.length} scheduled`;
  $('revisionDueCount').textContent = due.length ? `${due.length} problem${due.length === 1 ? '' : 's'} ready to review` : 'Nothing due right now';
  $('revisionNextHint').textContent = upcoming.length
    ? `${upcoming.length} scheduled for later · next: ${upcoming[0].data.due}`
    : entries.length ? 'You are all caught up. Add another completed problem whenever you are ready.' : 'Mark a problem as done, then add it to revision from the problem list.';
  const visible = due.slice(0, 8);
  $('revisionList').innerHTML = visible.length ? visible.map(({id,data,problem}) => `
    <article class="revision-item">
      <div class="revision-item-main"><a href="${problem.url}" target="_blank" rel="noreferrer">${problem.name} ↗</a><small>${problem.difficulty} · ${problem.pattern} · ${data.reviews || 0} review${data.reviews === 1 ? '' : 's'} · due ${data.due}</small></div>
      <div class="revision-actions"><button type="button" onclick="reviewRevision('${id}','again')" title="Review again in 1 day">Again</button><button type="button" onclick="reviewRevision('${id}','hard')" title="Schedule a short interval">Hard</button><button type="button" onclick="reviewRevision('${id}','good')">Good</button><button type="button" onclick="reviewRevision('${id}','easy')">Easy</button></div>
    </article>`).join('') + (due.length > visible.length ? `<p class="revision-more">Showing 8 of ${due.length} due problems. Review these to reveal the next set.</p>` : '') : '<div class="revision-empty">Your queue is clear. Add a completed problem below to build your revision habit.</div>';
}

function savePracticeHistory() {
  practiceHistory = practiceHistory.slice(-50);
  localStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify(practiceHistory));
}

function initializePracticeMode() {
  $('practicePattern').innerHTML = '<option value="all">Any pattern</option>' +
    patterns.map(pattern => `<option value="${pattern[0]}">${pattern[0]}</option>`).join('');
  $('pickProblemBtn').addEventListener('click', pickPracticeProblem);
  $('practiceDifficulty').addEventListener('change', renderPracticeMode);
  $('practicePattern').addEventListener('change', renderPracticeMode);
  $('clearPracticeHistoryBtn').addEventListener('click', () => {
    practiceHistory = [];
    savePracticeHistory();
    renderPracticeMode();
    $('practiceHistoryHint').textContent = 'Pick history cleared. Previously seen problems can appear again.';
  });
  renderPracticeMode();
}

function renderPracticeMode() {
  const difficulty = $('practiceDifficulty').value;
  const pattern = $('practicePattern').value;
  const pool = problems.filter(problem => !completed.has(problem.id) &&
    (difficulty === 'all' || problem.difficulty === difficulty) &&
    (pattern === 'all' || problem.pattern === pattern));
  $('practicePoolCount').textContent = `${pool.length} available`;
  $('pickProblemBtn').disabled = pool.length === 0;
  if (!pool.length) {
    $('practiceResult').innerHTML = '<div class="practice-placeholder"><strong>No unsolved problems in this selection.</strong><span>Change the filters or mark a problem as incomplete if you want to practise it again.</span></div>';
    currentPracticeProblemId = null;
    return;
  }
  if (currentPracticeProblemId) {
    const current = pool.find(problem => problem.id === currentPracticeProblemId);
    if (current) return;
  }
  $('practiceResult').innerHTML = '<div class="practice-placeholder"><strong>Your next problem is waiting.</strong><span>Press “Pick my next problem” to get a fresh challenge from this pool.</span></div>';
  currentPracticeProblemId = null;
}

function pickPracticeProblem() {
  const difficulty = $('practiceDifficulty').value;
  const pattern = $('practicePattern').value;
  const pool = problems.filter(problem => !completed.has(problem.id) &&
    (difficulty === 'all' || problem.difficulty === difficulty) &&
    (pattern === 'all' || problem.pattern === pattern));
  $('practicePoolCount').textContent = `${pool.length} available`;
  if (!pool.length) { renderPracticeMode(); return; }
  const recent = new Set(practiceHistory);
  const fresh = pool.filter(problem => !recent.has(problem.id));
  const candidates = fresh.length ? fresh : pool;
  const picked = candidates[Math.floor(Math.random() * candidates.length)];
  currentPracticeProblemId = picked.id;
  practiceHistory.push(picked.id);
  savePracticeHistory();
  $('practiceResult').innerHTML = `<article class="practice-problem">
    <div class="practice-problem-top"><span class="difficulty ${picked.difficulty.toLowerCase()}">${picked.difficulty}</span><span class="practice-picked-label">${fresh.length ? 'Fresh pick' : 'Pool refreshed'}</span></div>
    <h3>${picked.name}</h3><p>${picked.pattern}</p>
    <div class="practice-problem-actions"><a class="btn primary" href="${picked.url}" target="_blank" rel="noreferrer">Solve on LeetCode ↗</a><button class="btn" type="button" onclick="markPracticeSolved('${picked.id}')">Mark as solved ✓</button></div>
  </article>`;
  $('practiceHistoryHint').textContent = `${fresh.length} not-recently-picked problem${fresh.length === 1 ? '' : 's'} remain in this selection.`;
}

function markPracticeSolved(id) {
  if (!problems.some(problem => problem.id === id) || completed.has(id)) return;
  toggleProblem(id);
  currentPracticeProblemId = null;
  renderPracticeMode();
  $('practiceHistoryHint').textContent = 'Nice work. Your next pick will come from the remaining unsolved problems.';
}

function saveProblemNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(problemNotes));
}

function renderProblemJournal() {
  const entries = Object.entries(problemNotes).filter(([id, note]) =>
    problems.some(problem => problem.id === id) && note && [note.approach, note.complexity, note.mistakes].some(value => String(value || '').trim())
  );
  $('journalCount').textContent = `${entries.length} note${entries.length === 1 ? '' : 's'} saved`;
  if (!entries.length) {
    $('journalSummary').textContent = 'Open any problem’s Notes button to record what you learned. Your notes stay on this device.';
    return;
  }
  const latest = entries.map(([id, note]) => ({ problem: problems.find(problem => problem.id === id), note }))
    .sort((a, b) => String(b.note.updatedAt || '').localeCompare(String(a.note.updatedAt || '')))
    .slice(0, 3);
  $('journalSummary').innerHTML = `<div class="journal-latest-label">RECENTLY UPDATED</div>${latest.map(({problem,note}) => `<button class="journal-recent" type="button" onclick="openProblemNotes('${problem.id}')"><span><strong>${problem.name}</strong><small>${problem.pattern} · ${new Date(note.updatedAt).toLocaleDateString()}</small></span><span>Open ↗</span></button>`).join('')}`;
}

function openProblemNotes(id) {
  const problem = problems.find(item => item.id === id);
  if (!problem) return;
  activeNotesProblemId = id;
  const note = problemNotes[id] || {};
  $('notesDialogTitle').textContent = problem.name;
  $('notesProblemMeta').textContent = `${problem.difficulty} · ${problem.pattern}`;
  $('notesApproach').value = note.approach || '';
  $('notesComplexity').value = note.complexity || '';
  $('notesMistakes').value = note.mistakes || '';
  $('notesSavedHint').textContent = note.updatedAt ? `Last saved ${new Date(note.updatedAt).toLocaleString()}` : 'Saved locally on this device.';
  $('problemNotesDialog').showModal();
}

function closeProblemNotes() {
  $('problemNotesDialog').close();
  activeNotesProblemId = null;
}

function deleteProblemNotes() {
  if (!activeNotesProblemId) return;
  delete problemNotes[activeNotesProblemId];
  saveProblemNotes();
  renderProblemJournal();
  renderProblems();
  closeProblemNotes();
}


function formatFocusTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return minutes >= 60
    ? `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`
    : `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(Math.max(0, totalSeconds) / 60);
  const seconds = Math.max(0, totalSeconds) % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function saveFocusSessions() {
  focusSessions = focusSessions.slice(0, 100);
  localStorage.setItem(FOCUS_SESSIONS_KEY, JSON.stringify(focusSessions));
}

function renderFocusHistory() {
  const totalSeconds = focusSessions.reduce((sum, session) => sum + (Number(session.durationSeconds) || 0), 0);
  const todayKey = localDateKey();
  const todaySeconds = focusSessions
    .filter(session => session.date && localDateKey(new Date(session.date)) === todayKey)
    .reduce((sum, session) => sum + (Number(session.durationSeconds) || 0), 0);
  $('focusTotalTime').textContent = formatFocusTime(totalSeconds);
  $('focusSessionCount').textContent = focusSessions.length.toLocaleString();
  $('focusTodayTime').textContent = formatFocusTime(todaySeconds);
  $('focusLogCount').textContent = focusSessions.length ? `${focusSessions.length} saved` : 'No sessions yet';
  const recent = focusSessions.slice(0, 5);
  $('focusSessionList').innerHTML = recent.length ? recent.map(session => {
    const linkedProblem = problems.find(problem => problem.id === session.problemId);
    const date = session.date ? new Date(session.date).toLocaleString() : 'Date unavailable';
    return `<div class="focus-session-row"><div><strong>${formatFocusTime(session.durationSeconds)} focus</strong><small>${linkedProblem ? linkedProblem.name : 'Independent study'} · ${date}</small></div><span>✓ Logged</span></div>`;
  }).join('') : '<div class="focus-empty">Your completed focus sessions will appear here.</div>';
}

function renderFocusTimer() {
  const durationSeconds = (focusMode === 'focus' ? focusDurationMinutes : breakDurationMinutes) * 60;
  const elapsed = focusTimerStatus === 'running' && focusLastStartedAt !== null
    ? focusElapsedSeconds + Math.floor((Date.now() - focusLastStartedAt) / 1000)
    : focusElapsedSeconds;
  const remaining = Math.max(0, durationSeconds - elapsed);
  if (focusTimerStatus === 'running') focusRemainingSeconds = remaining;
  $('focusClock').textContent = formatClock(focusRemainingSeconds);
  $('focusProgressBar').style.width = `${Math.min(100, elapsed / Math.max(1, durationSeconds) * 100)}%`;
  $('focusModeButton').classList.toggle('active', focusMode === 'focus');
  $('breakModeButton').classList.toggle('active', focusMode === 'break');
  $('focusStartBtn').textContent = focusTimerStatus === 'paused' ? 'Resume' : focusMode === 'focus' ? 'Start focus' : 'Start break';
  $('focusStartBtn').disabled = focusTimerStatus === 'running' || focusTimerStatus === 'complete';
  $('focusPauseBtn').disabled = focusTimerStatus !== 'running';
  $('focusFinishBtn').disabled = focusMode !== 'focus' || focusElapsedSeconds < 1 && focusTimerStatus !== 'running';
  $('focusStatus').textContent = focusTimerStatus === 'running' ? (focusMode === 'focus' ? 'In a focus block' : 'Taking a break')
    : focusTimerStatus === 'paused' ? 'Paused'
    : focusTimerStatus === 'complete' ? 'Block completed'
    : 'Ready when you are';
}

function stopFocusInterval() {
  if (focusInterval !== null) clearInterval(focusInterval);
  focusInterval = null;
}

function setFocusMode(mode) {
  if (focusTimerStatus === 'running') return;
  stopFocusInterval();
  focusMode = mode;
  focusElapsedSeconds = 0;
  focusLastStartedAt = null;
  focusTimerStatus = 'idle';
  focusRemainingSeconds = (mode === 'focus' ? focusDurationMinutes : breakDurationMinutes) * 60;
  $('focusFeedback').textContent = mode === 'focus' ? 'Ready for a focused block.' : 'Take a breather. You have earned it.';
  renderFocusTimer();
}

function startFocusTimer() {
  if (focusTimerStatus === 'running' || focusTimerStatus === 'complete') return;
  if (focusTimerStatus === 'idle') focusElapsedSeconds = 0;
  focusTimerStatus = 'running';
  focusLastStartedAt = Date.now();
  $('focusFeedback').textContent = focusMode === 'focus' ? 'Stay with one problem. You have got this.' : 'Step away from the screen for a moment.';
  stopFocusInterval();
  focusInterval = setInterval(() => {
    const duration = (focusMode === 'focus' ? focusDurationMinutes : breakDurationMinutes) * 60;
    const elapsed = focusElapsedSeconds + Math.floor((Date.now() - focusLastStartedAt) / 1000);
    focusRemainingSeconds = Math.max(0, duration - elapsed);
    $('focusClock').textContent = formatClock(focusRemainingSeconds);
    $('focusProgressBar').style.width = `${Math.min(100, elapsed / Math.max(1, duration) * 100)}%`;
    if (focusRemainingSeconds <= 0) {
      focusElapsedSeconds = duration;
      focusLastStartedAt = null;
      focusTimerStatus = 'complete';
      stopFocusInterval();
      if (focusMode === 'focus') saveCompletedFocusSession(duration);
      $('focusFeedback').textContent = focusMode === 'focus' ? 'Focus block complete. Nice work — take a short break.' : 'Break complete. Ready for another focus block?';
      renderFocusTimer();
    }
  }, 250);
  renderFocusTimer();
}

function pauseFocusTimer() {
  if (focusTimerStatus !== 'running' || focusLastStartedAt === null) return;
  focusElapsedSeconds += Math.floor((Date.now() - focusLastStartedAt) / 1000);
  focusLastStartedAt = null;
  focusTimerStatus = 'paused';
  focusRemainingSeconds = Math.max(0, (focusMode === 'focus' ? focusDurationMinutes : breakDurationMinutes) * 60 - focusElapsedSeconds);
  stopFocusInterval();
  $('focusFeedback').textContent = 'Paused. Resume whenever you are ready.';
  renderFocusTimer();
}

function saveCompletedFocusSession(durationSeconds) {
  if (durationSeconds < 1) return;
  focusSessions.unshift({
    date: new Date().toISOString(),
    durationSeconds: Math.floor(durationSeconds),
    problemId: $('focusProblemSelect').value || null
  });
  saveFocusSessions();
  renderFocusHistory();
}

function finishFocusTimer() {
  if (focusMode !== 'focus' || focusTimerStatus === 'complete') return;
  if (focusTimerStatus === 'running' && focusLastStartedAt !== null) {
    focusElapsedSeconds += Math.floor((Date.now() - focusLastStartedAt) / 1000);
  }
  stopFocusInterval();
  focusLastStartedAt = null;
  if (focusElapsedSeconds > 0) {
    saveCompletedFocusSession(focusElapsedSeconds);
    $('focusFeedback').textContent = `${formatFocusTime(focusElapsedSeconds)} saved to your focus log.`;
  } else {
    $('focusFeedback').textContent = 'No focus time to save yet.';
  }
  focusTimerStatus = 'complete';
  focusRemainingSeconds = Math.max(0, focusDurationMinutes * 60 - focusElapsedSeconds);
  renderFocusTimer();
}

function resetFocusTimer() {
  stopFocusInterval();
  focusLastStartedAt = null;
  focusElapsedSeconds = 0;
  focusTimerStatus = 'idle';
  focusRemainingSeconds = (focusMode === 'focus' ? focusDurationMinutes : breakDurationMinutes) * 60;
  $('focusFeedback').textContent = 'Timer reset. Start whenever you are ready.';
  renderFocusTimer();
}

function initializeFocusSessions() {
  $('focusProblemSelect').innerHTML = '<option value="">No linked problem</option>' +
    problems.map(problem => `<option value="${problem.id}">${problem.name} · ${problem.pattern}</option>`).join('');
  $('focusModeButton').addEventListener('click', () => setFocusMode('focus'));
  $('breakModeButton').addEventListener('click', () => setFocusMode('break'));
  $('focusStartBtn').addEventListener('click', startFocusTimer);
  $('focusPauseBtn').addEventListener('click', pauseFocusTimer);
  $('focusFinishBtn').addEventListener('click', finishFocusTimer);
  $('focusResetBtn').addEventListener('click', resetFocusTimer);
  $('focusDurationInput').addEventListener('change', () => {
    const value = Number($('focusDurationInput').value);
    if (!Number.isInteger(value) || value < 5 || value > 90 || value % 5 !== 0) {
      $('focusDurationInput').value = focusDurationMinutes;
      $('focusFeedback').textContent = 'Focus duration must be 5–90 minutes, in 5-minute steps.';
      return;
    }
    focusDurationMinutes = value;
    if (focusMode === 'focus') setFocusMode('focus');
  });
  $('breakDurationInput').addEventListener('change', () => {
    const value = Number($('breakDurationInput').value);
    if (!Number.isInteger(value) || value < 1 || value > 30) {
      $('breakDurationInput').value = breakDurationMinutes;
      $('focusFeedback').textContent = 'Break duration must be between 1 and 30 minutes.';
      return;
    }
    breakDurationMinutes = value;
    if (focusMode === 'break') setFocusMode('break');
  });
  renderFocusHistory();
  renderFocusTimer();
}


const BACKUP_FORMAT = 'dsa-tracker-backup';
const BACKUP_VERSION = 1;
const BACKUP_KEYS = {
  completed: DONE_KEY,
  dailyReviewHistory: REVIEW_KEY,
  activityHistory: ACTIVITY_KEY,
  weeklyGoal: WEEKLY_GOAL_KEY,
  revisionSchedule: REVISION_KEY,
  problemNotes: NOTES_KEY,
  focusSessions: FOCUS_SESSIONS_KEY,
  practiceHistory: PRACTICE_HISTORY_KEY,
  savedProblems: SAVED_PROBLEMS_KEY,
  masteryRatings: MASTERY_KEY,
  dailyChallenges: DAILY_CHALLENGES_KEY
};

function createProgressBackup() {
  const data = {};
  for (const [name, key] of Object.entries(BACKUP_KEYS)) {
    const raw = localStorage.getItem(key);
    if (name === 'weeklyGoal') data[name] = raw;
    else {
      try { data[name] = raw === null ? (name === 'completed' || name === 'focusSessions' || name === 'practiceHistory' ? [] : {}) : JSON.parse(raw); }
      catch { throw new Error(`Stored data for ${name} is not valid JSON. Export cannot continue safely.`); }
    }
  }
  return { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: new Date().toISOString(),
    catalogue: { problems: problems.length, patterns: patterns.length }, data };
}

function validateProgressBackup(backup) {
  if (!backup || typeof backup !== 'object' || Array.isArray(backup) ||
      backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION ||
      !backup.data || typeof backup.data !== 'object' || Array.isArray(backup.data)) {
    throw new Error('This file is not a supported DSA Tracker backup.');
  }
  const data = backup.data;
  const knownIds = new Set(problems.map(problem => problem.id));
  const isKnownId = id => typeof id === 'string' && knownIds.has(id);
  if (!Array.isArray(data.completed) || !data.completed.every(isKnownId)) throw new Error('The backup contains an invalid completed-problems list.');
  if (data.practiceHistory !== undefined && (!Array.isArray(data.practiceHistory) || !data.practiceHistory.every(isKnownId))) throw new Error('The backup contains invalid practice history.');
  if (data.savedProblems !== undefined && (!Array.isArray(data.savedProblems) || !data.savedProblems.every(isKnownId))) throw new Error('The backup contains an invalid saved-problems list.');
  if (data.masteryRatings !== undefined && (!data.masteryRatings || typeof data.masteryRatings !== 'object' || Array.isArray(data.masteryRatings) || Object.entries(data.masteryRatings).some(([id, rating]) => !isKnownId(id) || !['Learning', 'Comfortable', 'Mastered'].includes(rating)))) throw new Error('The backup contains invalid mastery ratings.');
  if (data.dailyChallenges !== undefined && (!data.dailyChallenges || typeof data.dailyChallenges !== 'object' || Array.isArray(data.dailyChallenges) || Object.entries(data.dailyChallenges).some(([date, id]) => !/^\d{4}-\d{2}-\d{2}$/.test(date) || !isKnownId(id)))) throw new Error('The backup contains invalid daily challenges.');
  for (const name of ['dailyReviewHistory', 'activityHistory', 'revisionSchedule', 'problemNotes']) {
    if (!data[name] || typeof data[name] !== 'object' || Array.isArray(data[name])) throw new Error(`The backup contains invalid ${name} data.`);
  }
  for (const [date, ids] of Object.entries(data.activityHistory)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Array.isArray(ids) || !ids.every(isKnownId)) throw new Error('The backup contains invalid activity history.');
  }
  for (const [date, entry] of Object.entries(data.dailyReviewHistory)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !entry || typeof entry !== 'object' ||
        !Array.isArray(entry.ids) || !entry.ids.every(isKnownId) ||
        !Array.isArray(entry.reviewed || []) || !(entry.reviewed || []).every(isKnownId)) throw new Error('The backup contains invalid daily review history.');
  }
  for (const id of Object.keys(data.revisionSchedule)) if (!isKnownId(id)) throw new Error('The backup contains an unknown problem in the revision queue.');
  for (const id of Object.keys(data.problemNotes)) if (!isKnownId(id)) throw new Error('The backup contains notes for an unknown problem.');
  if (!Array.isArray(data.focusSessions) || !data.focusSessions.every(session =>
    session && typeof session === 'object' && Number.isFinite(session.durationSeconds) && session.durationSeconds > 0 &&
    (!session.problemId || isKnownId(session.problemId)) && typeof session.date === 'string' && !Number.isNaN(Date.parse(session.date))
  )) throw new Error('The backup contains invalid focus session data.');
  if (data.weeklyGoal !== null && data.weeklyGoal !== undefined &&
      (!/^\d+$/.test(String(data.weeklyGoal)) || Number(data.weeklyGoal) < 1 || Number(data.weeklyGoal) > 200)) throw new Error('The backup contains an invalid weekly goal.');
  return {
    completed: data.completed.length, activityDays: Object.keys(data.activityHistory).length,
    revisionItems: Object.keys(data.revisionSchedule).length, journalNotes: Object.keys(data.problemNotes).length,
    focusSessions: data.focusSessions.length, practicePicks: (data.practiceHistory || []).length, savedProblems: (data.savedProblems || []).length
  };
}

function downloadProgressBackup() {
  try {
    const blob = new Blob([JSON.stringify(createProgressBackup(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dsa-tracker-backup-${localDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    $('backupFeedback').textContent = 'Backup downloaded successfully.';
  } catch (error) { $('backupFeedback').textContent = error.message; }
}

let pendingProgressBackup = null;

function showBackupPreview(summary, fileName) {
  $('backupPreview').hidden = false;
  $('backupPreview').innerHTML = `
    <div><strong>Backup ready to restore</strong><span>${fileName}</span></div>
    <p>${summary.completed} completed problems · ${summary.activityDays} activity days · ${summary.revisionItems} revision items · ${summary.journalNotes} journal notes · ${summary.focusSessions} focus sessions</p>
    <button class="btn primary" id="restoreBackupBtn" type="button">Restore this backup</button>`;
  $('restoreBackupBtn').addEventListener('click', restoreSelectedBackup);
}

function restoreSelectedBackup() {
  if (!pendingProgressBackup) return;
  if (!confirm('Restore this backup? It will replace the progress currently saved in this browser. Export your current progress first if you may need it.')) return;
  try {
    const data = pendingProgressBackup.data;
    for (const [name, key] of Object.entries(BACKUP_KEYS)) {
      if (name === 'weeklyGoal') {
        if (data[name] === null || data[name] === undefined) localStorage.removeItem(key);
        else localStorage.setItem(key, String(data[name]));
      } else localStorage.setItem(key, JSON.stringify(data[name] === undefined && (name === 'practiceHistory' || name === 'savedProblems') ? [] : data[name] === undefined && (name === 'masteryRatings' || name === 'dailyChallenges') ? {} : data[name]));
    }
    $('backupFeedback').textContent = 'Backup restored. Reloading your tracker…';
    pendingProgressBackup = null;
    window.location.reload();
  } catch (error) { $('backupFeedback').textContent = `Could not restore backup: ${error.message}`; }
}

function initializeProgressBackup() {
  $('exportBackupBtn').addEventListener('click', downloadProgressBackup);
  $('chooseBackupBtn').addEventListener('click', () => $('backupFileInput').click());
  $('backupFileInput').addEventListener('change', async event => {
    const file = event.target.files && event.target.files[0];
    pendingProgressBackup = null;
    $('backupPreview').hidden = true;
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $('backupFeedback').textContent = 'Backup file is too large. Choose a file under 5 MB.';
      event.target.value = '';
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      const summary = validateProgressBackup(parsed);
      pendingProgressBackup = parsed;
      showBackupPreview(summary, file.name);
      $('backupFeedback').textContent = 'Backup validated. Review the summary before restoring.';
    } catch (error) { $('backupFeedback').textContent = error.message || 'Could not read this backup file.'; }
    event.target.value = '';
  });
}

function renderStats() {
  $('solvedStat').innerHTML = `${completed.size} <span style="font-size:14px;color:#788194;font-weight:500">/ ${problems.length}</span>`;
  $('overallBar').style.width = Math.min(100, completed.size / Math.max(1, problems.length) * 100) + '%';

  const donePatterns = patterns.filter(pattern => {
    const patternProblems = problems.filter(problem => problem.pattern === pattern[0]);
    return patternProblems.length > 0 && patternProblems.every(problem => completed.has(problem.id));
  });

  $('patternStat').innerHTML = `${donePatterns.length} <span style="font-size:14px;color:#788194;font-weight:500">/ 41</span>`;
  $('patternBar').style.width = donePatterns.length / 41 * 100 + '%';
}


function renderAnalytics() {
  const solved = problems.filter(problem => completed.has(problem.id)).length;
  const remaining = Math.max(0, problems.length - solved);
  const completionRate = Math.round(solved / Math.max(1, problems.length) * 100);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let activeDays = 0;
  let recentSolved = 0;
  for (let offset = 0; offset < 30; offset++) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    const count = activityIdsFor(localDateKey(date)).length;
    if (count > 0) activeDays++;
    recentSolved += count;
  }

  $('analyticsCompletion').textContent = `${completionRate}%`;
  $('analyticsSolved').textContent = `${solved.toLocaleString()} of ${problems.length.toLocaleString()} problems solved`;
  $('analyticsRemaining').textContent = remaining.toLocaleString();
  $('analyticsConsistency').textContent = `${Math.round(activeDays / 30 * 100)}%`;
  $('analyticsActiveDays').textContent = `${activeDays} of the last 30 days active`;
  $('analyticsRecentSolved').textContent = recentSolved.toLocaleString();

  const difficultyOrder = ['Easy', 'Medium', 'Hard'];
  $('difficultyBreakdown').innerHTML = difficultyOrder.map(level => {
    const total = problems.filter(problem => problem.difficulty === level).length;
    const done = problems.filter(problem => problem.difficulty === level && completed.has(problem.id)).length;
    const percent = total ? done / total * 100 : 0;
    return `<div class="difficulty-row">
      <div class="difficulty-label"><span class="${level.toLowerCase()}">${level}</span><strong>${done}<small> / ${total}</small></strong></div>
      <div class="difficulty-track"><span class="difficulty-fill ${level.toLowerCase()}-fill" style="width:${percent}%"></span></div>
      <small class="difficulty-percent">${Math.round(percent)}%</small>
    </div>`;
  }).join('');

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekly = [];
  for (let index = 7; index >= 0; index--) {
    const start = new Date(weekStart);
    start.setDate(weekStart.getDate() - index * 7);
    let count = 0;
    for (let day = 0; day < 7; day++) {
      const date = new Date(start);
      date.setDate(start.getDate() + day);
      if (date <= today) count += activityIdsFor(localDateKey(date)).length;
    }
    weekly.push({ label: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(start), count });
  }
  const weeklyMax = Math.max(1, ...weekly.map(item => item.count));
  $('weeklyTrend').innerHTML = weekly.map(item => `<div class="trend-column" title="${item.count} completed from week of ${item.label}">
    <strong>${item.count}</strong><div class="trend-track"><span style="height:${Math.max(3, item.count / weeklyMax * 100)}%"></span></div><small>${item.label}</small>
  </div>`).join('');

  const monthly = [];
  for (let index = 5; index >= 0; index--) {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1);
    const prefix = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-`;
    const count = Object.keys(activityHistory).filter(key => key.startsWith(prefix))
      .reduce((sum, key) => sum + activityIdsFor(key).length, 0);
    monthly.push({ label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date), count });
  }
  const monthlyMax = Math.max(1, ...monthly.map(item => item.count));
  $('monthlyTrend').innerHTML = monthly.map(item => `<div class="trend-column" title="${item.count} completed in ${item.label}">
    <strong>${item.count}</strong><div class="trend-track"><span style="height:${Math.max(3, item.count / monthlyMax * 100)}%"></span></div><small>${item.label}</small>
  </div>`).join('');

  const rankedPatterns = patterns.map(pattern => {
    const list = problems.filter(problem => problem.pattern === pattern[0]);
    const done = list.filter(problem => completed.has(problem.id)).length;
    return { name: pattern[0], done, total: list.length, percent: list.length ? done / list.length * 100 : 0 };
  }).filter(item => item.done > 0)
    .sort((a, b) => b.percent - a.percent || b.done - a.done || a.name.localeCompare(b.name))
    .slice(0, 6);
  $('patternAnalytics').innerHTML = rankedPatterns.length ? rankedPatterns.map(item => `<div class="pattern-analytics-row">
    <div class="pattern-analytics-top"><span title="${item.name}">${item.name}</span><strong>${item.done}/${item.total}</strong></div>
    <div class="pattern-analytics-track"><span style="width:${item.percent}%"></span></div>
  </div>`).join('') : '<div class="analytics-empty">Mark your first problem as done to see pattern progress here.</div>';
}

function renderDailyReview() {
  const today = new Date();
  const todayKey = localDateKey(today);
  const practicedCount = problems.filter(problem => completed.has(problem.id)).length;
  const entry = ensureTodayReview();
  $('reviewTitle').textContent = entry && entry.ids.length === 1 ? 'Revisit your first practiced problem' : 'Revisit two practiced problems';
  $('reviewDate').textContent = `${prettyDate(today)} · Same picks all day`;
  $('reviewPoolCount').textContent = `${practicedCount} practiced`;

  if (!entry || !entry.ids.length) {
    $('dailyReviewList').innerHTML = `
      <div class="review-empty">
        <div class="review-empty-icon">↻</div>
        <div><strong>Your review pool is ready when you are</strong>
          <span>Mark a problem as practiced using its Done checkbox below. Your daily picks will come only from that pool.</span>
        </div>
      </div>`;
    return;
  }

  const reviewProblems = entry.ids.map(id => problems.find(problem => problem.id === id)).filter(Boolean);
  const reviewedIds = new Set(Array.isArray(entry.reviewed) ? entry.reviewed : []);
  const reviewedCount = reviewProblems.filter(problem => reviewedIds.has(problem.id)).length;
  const label = reviewedCount === reviewProblems.length ? 'Both reviews complete' : `${reviewedCount}/${reviewProblems.length} reviewed today`;

  $('dailyReviewList').innerHTML = reviewProblems.map((problem, index) => {
    const isReviewed = reviewedIds.has(problem.id);
    return `
      <article class="review-item ${isReviewed ? 'is-reviewed' : ''}">
        <div class="review-number">0${index + 1}</div>
        <div class="review-item-main">
          <a class="review-problem" href="${problem.url}" target="_blank" rel="noreferrer">${problem.name} ↗</a>
          <div class="review-meta">${problem.difficulty} · ${problem.pattern}</div>
          <label class="review-mark">
            <input type="checkbox" ${isReviewed ? 'checked' : ''} onchange="toggleDailyReview('${problem.id}')">
            Reviewed today
          </label>
        </div>
      </article>`;
  }).join('');

  // Keep the date in the header stable and expose today's review completion without another card.
  $('reviewDate').textContent = `${prettyDate(today)} · ${label}`;
}

function toggleDailyReview(id) {
  const todayKey = localDateKey();
  const entry = ensureTodayReview();
  if (!entry || !entry.ids.includes(id)) return;
  const reviewed = new Set(Array.isArray(entry.reviewed) ? entry.reviewed : []);
  if (reviewed.has(id)) reviewed.delete(id);
  else reviewed.add(id);
  entry.reviewed = [...reviewed];
  dailyReviewHistory[todayKey] = entry;
  storeDailyReviewHistory();
  renderDailyReview();
}

function renderPatterns() {
  const query = $('searchInput').value.toLowerCase();
  const level = $('levelFilter').value;
  const progress = $('progressFilter').value;
  const list = patterns.map((pattern, index) => ({
    p: pattern,
    i: index,
    qs: problems.filter(problem => problem.pattern === pattern[0]),
    done: problems.filter(problem => problem.pattern === pattern[0] && completed.has(problem.id)).length
  })).filter(({ p, qs, done }) =>
    (!query || p[0].toLowerCase().includes(query) || p[1].toLowerCase().includes(query) || qs.some(problem => problem.name.toLowerCase().includes(query))) &&
    (level === 'all' || p[2] === level) &&
    (activeTab === 'all' || activeTab === p[2] || (activeTab === 'done' && qs.length > 0 && done === qs.length)) &&
    (progress === 'all' ||
      (progress === 'todo' && done === 0) ||
      (progress === 'started' && done > 0 && done < qs.length) ||
      (progress === 'done' && qs.length > 0 && done === qs.length))
  );

  $('patternCount').textContent = `${list.length} patterns`;
  $('patternGrid').innerHTML = list.map(({ p, i, qs, done }) => `
    <button class="pattern ${selectedPattern === p[0] ? 'selected' : ''}" data-pattern="${p[0].replaceAll('&amp;', '&')}" onclick="selectPattern(${i})">
      <div class="pattern-top">
        <div style="display:flex;gap:10px;min-width:0">
          <div class="pattern-number">${String(i + 1).padStart(2, '0')}</div>
          <div><h3>${p[0]}</h3><div class="desc">${p[1]}</div></div>
        </div>
        <span class="tag">${p[2]}</span>
      </div>
      <div class="pattern-bottom"><span>${qs.length ? `${done}/${qs.length} solved` : 'Curated pattern'}</span><span>${qs.length ? Math.round(done / qs.length * 100) : 0}%</span></div>
      <div class="mini-progress"><span style="width:${qs.length ? done / qs.length * 100 : 0}%"></span></div>
    </button>`).join('') || '<div class="empty">No patterns match your filters.</div>';
}

function saveSavedProblems() {
  localStorage.setItem(SAVED_PROBLEMS_KEY, JSON.stringify(savedProblems));
}

function toggleSavedProblem(id) {
  if (!problems.some(problem => problem.id === id)) return;
  const saved = new Set(savedProblems);
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  savedProblems = [...saved];
  saveSavedProblems();
  renderSavedProblems();
  renderProblems();
}

function renderSavedProblems() {
  const savedSet = new Set(savedProblems);
  const entries = problems.filter(problem => savedSet.has(problem.id));
  $('savedCount').textContent = `${entries.length} saved`;
  $('savedProblemList').innerHTML = entries.length ? entries.map(problem => `
    <article class="saved-item">
      <div class="saved-item-main"><a href="${problem.url}" target="_blank" rel="noreferrer">${problem.name} ↗</a><small>${problem.difficulty} · ${problem.pattern}</small></div>
      <div class="saved-item-actions"><button type="button" onclick="toggleProblem('${problem.id}')">${completed.has(problem.id) ? 'Solved ✓' : 'Mark done'}</button><button type="button" class="saved-remove" onclick="toggleSavedProblem('${problem.id}')" aria-label="Remove ${problem.name} from saved problems">Remove</button></div>
    </article>`).join('') : '<div class="saved-empty">No saved problems yet. Use the bookmark button in the problem table to build your shortlist.</div>';
}

const MASTERY_LEVELS = ['Learning', 'Comfortable', 'Mastered'];

function setProblemMastery(id, level) {
  if (!problems.some(problem => problem.id === id)) return;
  if (level === 'none') delete masteryRatings[id];
  else if (MASTERY_LEVELS.includes(level)) masteryRatings[id] = level;
  else return;
  localStorage.setItem(MASTERY_KEY, JSON.stringify(masteryRatings));
  renderMasteryTracker();
  renderSkillGapAnalyzer();
}

function dailyChallengeForToday() {
  const today = localDateKey();
  if (dailyChallenges[today] && problems.some(problem => problem.id === dailyChallenges[today])) return problems.find(problem => problem.id === dailyChallenges[today]);
  const todayDate = new Date();
  const weekday = todayDate.getDay();
  const difficultyCycle = ['Easy', 'Easy', 'Medium', 'Medium', 'Hard', 'Medium', 'Easy'];
  const preferred = difficultyCycle[weekday];
  let candidates = problems.filter(problem => !completed.has(problem.id) && problem.difficulty === preferred);
  if (!candidates.length) candidates = problems.filter(problem => !completed.has(problem.id));
  if (!candidates.length) candidates = problems;
  let hash = 0;
  for (const char of today) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const chosen = candidates[hash % candidates.length];
  dailyChallenges[today] = chosen.id;
  localStorage.setItem(DAILY_CHALLENGES_KEY, JSON.stringify(dailyChallenges));
  return chosen;
}

function renderDailyChallenge() {
  const today = localDateKey();
  const challenge = dailyChallengeForToday();
  const done = completed.has(challenge.id);
  $('dailyChallengeDate').textContent = prettyDate();
  $('dailyChallengeCard').innerHTML = `
    <div class="daily-challenge-copy"><span class="daily-challenge-kicker">${done ? 'TODAY’S CHALLENGE COMPLETED' : 'YOUR CHALLENGE FOR TODAY'}</span><h3>${challenge.name}</h3><div class="daily-challenge-tags"><span class="difficulty ${challenge.difficulty.toLowerCase()}">${challenge.difficulty}</span><span>${challenge.pattern}</span></div><p>${done ? 'You have completed today’s challenge. Great work — come back tomorrow for a new one.' : 'Give this one a focused attempt. Your daily pick will remain available throughout the day.'}</p></div>
    <div class="daily-challenge-actions"><a class="btn primary" href="${challenge.url}" target="_blank" rel="noreferrer">Solve on LeetCode ↗</a><button class="btn ${done ? '' : 'primary'}" type="button" onclick="toggleProblem('${challenge.id}')">${done ? '✓ Completed · Undo' : 'Mark as solved'}</button></div>`;
  const history = Object.entries(dailyChallenges).filter(([date]) => date !== today).sort(([a], [b]) => b.localeCompare(a)).slice(0, 6);
  $('dailyChallengeHistory').innerHTML = history.length ? history.map(([date, id]) => {
    const problem = problems.find(item => item.id === id);
    return problem ? `<div class="daily-history-item"><span><strong>${new Date(date + 'T12:00:00').toLocaleDateString(undefined, {weekday:'short',month:'short',day:'numeric'})}</strong><small>${problem.name} · ${problem.difficulty}</small></span><span class="daily-history-status">${completed.has(id) ? 'Completed' : 'Not completed'}</span></div>` : '';
  }).join('') : '<div class="daily-history-empty">Your previous daily challenges will appear here.</div>';
}


/* Skill gap analyzer: derived entirely from the existing catalogue and local progress. */

const PATTERN_PLAYBOOK = [
{cues:"Repeated lookups, counting frequencies, detecting duplicates, or pairing values by a complement.",idea:"Store the information you have already seen so each new item can be checked in constant average time. Choose a set for membership and a map when you need counts or associated values.",steps:["Identify the key you need to look up (value, complement, or frequency).","Scan once and query the map before or after inserting, depending on whether reuse is allowed.","Update the stored count or index and handle duplicate values deliberately."],time:"Usually O(n) average time; O(n) extra space.",pitfalls:"Checking after insertion can match an element with itself. For index problems, store the index rather than only a boolean. Hash operations are average-case, not guaranteed worst-case O(1).",code:"unordered_map<int,int> freq;\nfor (int x : nums) ++freq[x];\n// membership: unordered_set<int> seen;"},
{cues:"A contiguous subarray or substring, a range that expands and shrinks, or a longest/shortest window under a condition.",idea:"Maintain a window [left, right] and update its state incrementally. Expand with right; while the constraint is broken, move left and remove outgoing contributions.",steps:["Confirm the answer concerns a contiguous range.","Define exactly what the window state tracks (sum, counts, distinct values).","Expand right, repair validity by moving left, then update the answer at the correct moment."],time:"Often O(n) time because each pointer moves at most n times; O(k) state.",pitfalls:"Do not shrink before adding the right element. A sliding window is not automatically valid for negative numbers when the condition depends on a monotonic sum.",code:"int left = 0;\nfor (int right = 0; right < n; ++right) {\n    add(nums[right]);\n    while (!valid()) remove(nums[left++]);\n    answer = max(answer, right - left + 1);\n}"},
{cues:"Sorted arrays, pairs/triplets, palindrome checks, partitioning, or moving inward from both ends.",idea:"Use two indices whose movement eliminates impossible candidates. The key is a monotonic reason why one pointer can safely move.",steps:["Sort first if original order is not required, or use the existing sorted order.","Choose pointer positions (ends, same direction, or read/write).","Evaluate the current pair and move the pointer that cannot lead to a better/valid answer.","Skip duplicates when unique combinations are required."],time:"Typically O(n) after sorting; O(n log n) if sorting is needed.",pitfalls:"Moving both pointers without proof can skip answers. Sorting changes original indices and order; preserve indices if required.",code:"int l = 0, r = n - 1;\nwhile (l < r) {\n    int sum = a[l] + a[r];\n    if (sum == target) { /* record */ ++l; --r; }\n    else if (sum < target) ++l;\n    else --r;\n}"},
{cues:"Sorted data, a monotonic predicate, first/last valid position, minimum feasible capacity, or maximum feasible answer.",idea:"Binary search works when the search space is ordered and a decision changes monotonically from false to true (or vice versa). Search the boundary, not just a matching value.",steps:["Define the search interval and a predicate with a monotonic truth pattern.","Choose a closed or half-open interval and keep its invariant consistent.","Use mid = lo + (hi - lo) / 2; discard the half that cannot contain the boundary.","Prove termination and test one-element and all-true/all-false cases."],time:"O(log n) predicate evaluations; total is O(log n × predicate cost).",pitfalls:"Off-by-one errors, infinite loops with lo = mid, and searching an answer space without proving monotonic feasibility.",code:"int lo = 0, hi = n; // first true in [lo, hi]\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (feasible(mid)) hi = mid;\n    else lo = mid + 1;\n}"},
{cues:"Many range-sum queries, subarray sums, cumulative counts, or converting a range into a difference of prefixes.",idea:"Let prefix[i] represent the aggregate before or through index i. A range aggregate is the difference between two prefix states.",steps:["Define prefix[0] = 0 to make empty prefixes natural.","Build prefix[i + 1] = prefix[i] + a[i].","Answer [l, r] as prefix[r + 1] - prefix[l].","For subarray-sum counts, combine prefix sums with a frequency map."],time:"O(n) preprocessing and O(1) per sum query; O(n) space.",pitfalls:"Mixing inclusive and exclusive prefix definitions. Use long long when cumulative values can overflow int.",code:"vector<long long> pref(n + 1);\nfor (int i = 0; i < n; ++i)\n    pref[i + 1] = pref[i] + a[i];\nlong long sumLR = pref[r + 1] - pref[l];"},
{cues:"Tokenization, parsing nested or formatted input, character transformations, or validating string structure.",idea:"Treat a string as a sequence with explicit parsing state. Separate scanning, token recognition, conversion, and validation.",steps:["Write down the grammar or allowed character rules.","Scan with an index and consume exactly the characters belonging to one token.","Track state such as sign, digit sequence, delimiter, or nesting depth.","Validate bounds and malformed input before converting or indexing."],time:"Usually O(n) time and O(1) to O(n) auxiliary space.",pitfalls:"Empty strings, whitespace, signs, overflow during numeric conversion, and reading beyond the final character.",code:"int i = 0;\nwhile (i < (int)s.size()) {\n    while (i < (int)s.size() && isspace((unsigned char)s[i])) ++i;\n    int start = i;\n    while (i < (int)s.size() && isdigit((unsigned char)s[i])) ++i;\n    // process s.substr(start, i - start)\n}"},
{cues:"Find a pattern inside text, repeated prefix/suffix structure, substring matching, or many searches against one string.",idea:"Avoid restarting a full comparison at every position. Preprocess the pattern's self-overlap so mismatches reuse previous work.",steps:["Choose a matching strategy: KMP for one pattern, rolling hash for hash-based matching, or Z-function for prefix matches.","For KMP, build the longest proper prefix that is also a suffix (LPS) array.","On mismatch, fall back using LPS instead of resetting the pattern index.","Account for hash collisions if using rolling hash."],time:"KMP is O(n + m) time and O(m) space.",pitfalls:"Incorrect LPS fallback, off-by-one match positions, and treating a hash match as proof without verification.",code:"vector<int> lps(m);\nfor (int i = 1, len = 0; i < m; ) {\n    if (p[i] == p[len]) lps[i++] = ++len;\n    else if (len) len = lps[len - 1];\n    else lps[i++] = 0;\n}"},
{cues:"Nested structures, matching brackets, undo behavior, expression evaluation, or nearest previous unresolved item.",idea:"A stack stores candidates whose answer is not known yet. The most recently added unresolved item is the next one that can be resolved.",steps:["Decide what each stack entry represents (value, index, or opening bracket).","Push when an item becomes unresolved.","Pop when the current item resolves the top candidate.","At the end, interpret leftovers as unmatched or unresolved."],time:"Usually O(n) time and O(n) space; each item is pushed and popped at most once.",pitfalls:"Store indices when distance or position matters. Check emptiness before top/pop. For brackets, validate matching types, not just counts.",code:"stack<int> st;\nfor (int i = 0; i < n; ++i) {\n    while (!st.empty() && resolves(st.top(), i)) st.pop();\n    st.push(i);\n}"},
{cues:"Next greater/smaller element, spans, histogram rectangles, or a range where a previous candidate becomes obsolete.",idea:"Keep a stack monotonic (increasing or decreasing). When the current value breaks the order, pop candidates whose answer has just been found.",steps:["Decide whether the stack should be increasing or decreasing for the requested relation.","Store indices if widths or distances are needed.","Pop while the current element resolves the top index.","Use sentinel passes or explicit cleanup for unresolved elements."],time:"O(n) time and O(n) space; each index enters and leaves once.",pitfalls:"Strict versus non-strict comparisons change duplicate handling. For histogram width, use the new stack top as the previous smaller boundary.",code:"stack<int> st;\nfor (int i = 0; i < n; ++i) {\n    while (!st.empty() && a[st.top()] > a[i]) {\n        int idx = st.top(); st.pop();\n        // next smaller boundary is i\n    }\n    st.push(i);\n}"},
{cues:"First-in-first-out processing, level-order traversal, scheduling, or needing access to both ends.",idea:"A queue processes in arrival order; a deque also supports efficient insertion/removal at both ends. Pick the structure that matches the operations.",steps:["Identify the order in which items must be processed.","Push newly discovered work at the back; pop from the front for FIFO.","Use deque when both ends matter or when maintaining a sliding candidate set.","Track visited/enqueued state to avoid duplicate work in graph traversals."],time:"Queue/deque operations are O(1); processing n items is usually O(n).",pitfalls:"Using vector erase(begin()) creates O(n) shifts. Mark graph nodes visited when enqueued to avoid repeated queue entries.",code:"queue<int> q;\nq.push(start);\nwhile (!q.empty()) {\n    int u = q.front(); q.pop();\n    for (int v : adj[u]) if (!seen[v]) {\n        seen[v] = true; q.push(v);\n    }\n}"},
{cues:"Tree problems asking for subtree values, root-to-leaf paths, height, validation, or processing children before/after a node.",idea:"DFS follows one branch deeply before returning. The traversal order determines when the current node is processed relative to its children.",steps:["Define what the recursive function returns or updates globally.","Handle the null node as the base case.","Recurse into left/right children in the required order.","Combine child results and current node without losing state."],time:"O(n) time; O(h) recursion stack, where h is tree height.",pitfalls:"Confusing preorder/inorder/postorder, forgetting null bases, and recursion depth on a highly skewed tree.",code:"void dfs(TreeNode* node) {\n    if (!node) return;\n    // preorder work\n    dfs(node->left);\n    // inorder work\n    dfs(node->right);\n    // postorder work\n}"},
{cues:"Tree levels, minimum depth, nearest node by distance, or processing nodes breadth-first.",idea:"A queue naturally separates levels. Capture the queue size at the start of each iteration to process exactly one level.",steps:["Push the root if it exists.","At each iteration, store q.size() as the current level width.","Process exactly that many nodes, adding their children.","Update level-based answers after or during the level."],time:"O(n) time and O(w) queue space, where w is maximum tree width.",pitfalls:"Looping until the queue is empty inside the level loop accidentally merges levels. Handle an empty root.",code:"queue<TreeNode*> q;\nif (root) q.push(root);\nwhile (!q.empty()) {\n    int width = q.size();\n    while (width--) {\n        auto node = q.front(); q.pop();\n        if (node->left) q.push(node->left);\n        if (node->right) q.push(node->right);\n    }\n}"},
{cues:"A decision at position i depends on earlier positions, and the state can be summarized by a small set of previous answers.",idea:"Define dp[i] as the answer for a prefix/state ending at i. Derive a recurrence from the final choice, then establish base cases and iteration order.",steps:["Write a precise meaning for dp[i] before writing code.","Ask what the last action/choice could have been.","Express dp[i] using smaller states and initialize base cases.","Choose iteration order so dependencies are already computed; reduce space only after correctness."],time:"Often O(n) time and O(n) space; may be O(1) space for fixed-width dependencies.",pitfalls:"Vague state definitions, missing base cases, and updating compressed DP in the wrong direction.",code:"vector<int> dp(n + 1);\ndp[0] = base;\nfor (int i = 1; i <= n; ++i) {\n    dp[i] = transition(dp, i);\n}"},
{cues:"The problem naturally splits into smaller instances, recursive structure, or a merge step over independent halves.",idea:"Solve smaller subproblems, then combine their results. Recursion defines the decomposition; divide-and-conquer often adds a structured merge.",steps:["Define the subproblem and its input range.","Write the smallest base case.","Split into strictly smaller subproblems.","Combine their answers and verify each element is handled once or as intended."],time:"Depends on recurrence; merge sort is O(n log n) time and O(n) auxiliary space.",pitfalls:"A recursive call that does not shrink the input, overlapping work that should be memoized, and incorrect merge boundaries.",code:"Result solve(int l, int r) {\n    if (l == r) return baseCase(l);\n    int mid = l + (r - l) / 2;\n    auto left = solve(l, mid);\n    auto right = solve(mid + 1, r);\n    return combine(left, right);\n}"},
{cues:"Generate all subsets, combinations, permutations, valid sequences, or search choices with constraints.",idea:"Build a partial solution, explore one choice, then undo it. Prune as soon as a partial state cannot lead to a valid solution.",steps:["Define the decision at each recursion level.","Track the partial answer and used/remaining choices.","Choose, recurse, and undo (backtrack).","Prune branches early when constraints are already violated."],time:"Often exponential (e.g. O(2^n) subsets or O(n!) permutations); recursion space O(n) plus output.",pitfalls:"Forgetting to undo state, duplicate outputs from repeated values, and pruning with a condition that is not logically safe.",code:"void backtrack(int start) {\n    ans.push_back(path);\n    for (int i = start; i < n; ++i) {\n        path.push_back(a[i]);\n        backtrack(i + 1);\n        path.pop_back();\n    }\n}"},
{cues:"Connected components, path existence, cycle detection, or exploring every reachable neighbor in a graph.",idea:"DFS explores as far as possible along each branch. Mark nodes visited before descending to prevent cycles from recursing forever.",steps:["Represent the graph with adjacency lists when sparse.","Mark the start visited immediately.","Recurse/iterate through unvisited neighbors.","For directed cycle detection, distinguish unvisited, active, and finished states."],time:"O(V + E) time and O(V) visited/stack space.",pitfalls:"Marking visited too late, assuming the graph is connected, and confusing directed-cycle logic with undirected parent checks.",code:"void dfs(int u) {\n    seen[u] = true;\n    for (int v : adj[u])\n        if (!seen[v]) dfs(v);\n}"},
{cues:"Shortest path in an unweighted graph, minimum number of moves, nearest source, or spreading layer by layer.",idea:"BFS visits vertices in nondecreasing distance from the source. The first discovery gives a shortest unweighted distance.",steps:["Initialize distance to -1 (unvisited), set source distance to 0.","Push source into a queue.","For each edge to an unvisited neighbor, assign dist[v] = dist[u] + 1 and enqueue.","For multiple sources, enqueue all sources at distance 0."],time:"O(V + E) time and O(V) space.",pitfalls:"BFS does not guarantee shortest weighted paths. Mark distance when enqueuing, not when dequeuing.",code:"queue<int> q;\ndist[src] = 0; q.push(src);\nwhile (!q.empty()) {\n    int u = q.front(); q.pop();\n    for (int v : adj[u]) if (dist[v] == -1) {\n        dist[v] = dist[u] + 1; q.push(v);\n    }\n}"},
{cues:"Rows and columns, islands, flood fill, shortest grid movement, or local neighbor rules.",idea:"Treat each cell as a graph vertex and legal moves as edges. Use a direction array to avoid repeating neighbor logic.",steps:["Check grid dimensions and define valid coordinates.","Choose DFS/BFS based on whether you need reachability or shortest unweighted distance.","Mark cells when discovered.","Respect obstacles, boundaries, and whether diagonal movement is allowed."],time:"O(R × C) time and space in the worst case.",pitfalls:"Swapping row/column bounds, revisiting cells, and mutating the grid when the original must be preserved.",code:"int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};\nfor (int k = 0; k < 4; ++k) {\n    int nr = r + dr[k], nc = c + dc[k];\n    if (nr >= 0 && nr < R && nc >= 0 && nc < C) { /* visit */ }\n}"},
{cues:"Repeatedly need the smallest/largest item, top K elements, merging priorities, or scheduling by priority.",idea:"A heap exposes one extreme efficiently while keeping the rest partially ordered. Use a min-heap or max-heap according to the next item needed.",steps:["Identify whether the next operation needs min or max.","Push candidates as they become eligible.","Pop the top when it is finalized or consumed.","For top K, keep a heap of size K when that is cheaper."],time:"Push/pop O(log n), top O(1); building a heap O(n).",pitfalls:"A heap is not fully sorted; only the top is guaranteed. Store tie-breakers explicitly when deterministic ordering matters.",code:"priority_queue<int> maxHeap;\npriority_queue<int, vector<int>, greater<int>> minHeap;\nminHeap.push(x);\nint smallest = minHeap.top(); minHeap.pop();"},
{cues:"Time ranges, meeting schedules, overlapping segments, merging bookings, or inserting a new range.",idea:"Sort intervals by start time, then maintain the current merged interval. Overlap is decided by comparing the next start to the current end.",steps:["Sort by start (and optionally end).","Initialize the current interval from the first range.","If next.start <= current.end, extend the end; otherwise emit current and start a new one.","For insertion, merge the new interval against sorted existing ranges."],time:"O(n log n) time for sorting and O(n) output space.",pitfalls:"Whether touching endpoints count as overlap depends on the statement. Preserve open/closed endpoint semantics.",code:"sort(v.begin(), v.end());\nvector<pair<int,int>> merged;\nfor (auto [l, r] : v) {\n    if (merged.empty() || l > merged.back().second) merged.push_back({l,r});\n    else merged.back().second = max(merged.back().second, r);\n}"},
{cues:"The problem asks for an optimal result and a locally best choice appears possible; choices often become irreversible after sorting.",idea:"Make a locally optimal choice only after proving an exchange argument or invariant showing it cannot hurt a global optimum.",steps:["Identify the greedy choice and what remains after taking it.","State the invariant that makes the choice safe.","Prove by exchange argument, stays-ahead argument, or cut property.","Implement the choice order and test counterexamples."],time:"Often O(n log n) due to sorting; sometimes O(n).",pitfalls:"Greedy intuition is not proof. A locally best immediate value can block a better future combination.",code:"sort(items.begin(), items.end(), comparator);\nfor (const auto& item : items) {\n    if (safeToTake(item)) take(item);\n}"},
{cues:"Grid paths, two changing dimensions, strings compared by prefixes, or choices indexed by two parameters.",idea:"Define dp[i][j] for a pair of prefixes/coordinates. Each cell combines a small number of predecessor states.",steps:["Write what dp[i][j] means in one sentence.","Draw a tiny table and derive transitions from neighboring states.","Initialize first row/column or blocked cells carefully.","Iterate in dependency order; optimize to one row only if dependencies permit."],time:"Often O(nm) time and O(nm) space; can sometimes reduce to O(min(n,m)).",pitfalls:"Incorrect row/column initialization and overwriting a previous-row value during space optimization.",code:"vector<vector<int>> dp(n + 1, vector<int>(m + 1));\nfor (int i = 1; i <= n; ++i)\n  for (int j = 1; j <= m; ++j)\n    dp[i][j] = transition(dp, i, j);"},
{cues:"Ordering values first simplifies searching, duplicate grouping, interval merging, or selection.",idea:"Sorting creates order that can expose adjacency, monotonicity, or a greedy order. Choose the comparator to match the proof.",steps:["Determine whether stable order or original indices matter.","Choose ascending/descending and a tie-breaker.","Sort once, then apply a linear scan, two pointers, or greedy pass.","For custom comparators, ensure strict weak ordering."],time:"Typically O(n log n) time; sorting space depends on implementation.",pitfalls:"A comparator using <= is invalid; sorting may destroy original positions; equal keys may need tie-breaking.",code:"sort(a.begin(), a.end());\nsort(items.begin(), items.end(), [](const auto& x, const auto& y) {\n    return x.first < y.first;\n});"},
{cues:"Linked list cycle detection, finding the middle, cycle entry, or two pointers moving at different speeds.",idea:"Move slow by one node and fast by two. Their relative speed reveals a cycle; if no cycle, fast reaches the end.",steps:["Handle empty and one-node lists.","Advance fast only when fast and fast->next exist.","For midpoint, decide whether even-length lists need the first or second middle.","For cycle entry, reset one pointer to head after the meeting and move both one step."],time:"O(n) time and O(1) extra space.",pitfalls:"Dereferencing fast->next without checking fast. The exact loop condition determines which middle is returned.",code:"ListNode *slow = head, *fast = head;\nwhile (fast && fast->next) {\n    slow = slow->next;\n    fast = fast->next->next;\n}"},
{cues:"Reverse a list, remove nodes, merge lists, reorder nodes, or manipulate next pointers in-place.",idea:"Keep explicit references to the previous, current, and next nodes so pointer rewiring never loses the rest of the list.",steps:["Draw the pointer links before changing them.","Save next = curr->next before overwriting curr->next.","Rewire one link, then advance prev and curr.","Use a dummy node for operations that may change the head."],time:"Usually O(n) time and O(1) extra space for in-place operations.",pitfalls:"Losing the remaining list, mishandling head/tail, and forgetting to terminate the new tail with nullptr.",code:"ListNode *prev = nullptr, *curr = head;\nwhile (curr) {\n    ListNode *next = curr->next;\n    curr->next = prev;\n    prev = curr; curr = next;\n}\nhead = prev;"},
{cues:"Need ordered predecessor/successor, range validation, kth smallest, or search/insert/delete in a binary search tree.",idea:"BST ordering lets each comparison discard one entire subtree. Inorder traversal visits values in sorted order.",steps:["Use the invariant left values < node < right values (adjust for duplicates).","Compare target and descend only one side.","For deletion, handle 0, 1, or 2 children separately.","Use bounds (low, high) to validate the whole tree."],time:"O(h) per operation; O(log n) if balanced, O(n) if skewed.",pitfalls:"Assuming a BST is balanced, and validating only parent-child pairs rather than ancestor bounds.",code:"bool search(TreeNode* root, int x) {\n    while (root) {\n        if (root->val == x) return true;\n        root = x < root->val ? root->left : root->right;\n    }\n    return false;\n}"},
{cues:"Parity, powers of two, subsets encoded as masks, XOR cancellation, or constraints on individual bits.",idea:"Reason directly about binary representation. Bitwise operations can encode sets or isolate properties compactly.",steps:["Write the binary meaning of the operation (AND, OR, XOR, shifts).","Use x & 1 for the lowest bit and x & (x - 1) to clear the lowest set bit.","Use XOR for toggling/cancellation where its algebraic properties apply.","Check signed shifts and integer width."],time:"Usually O(1) per fixed-width operation; iterating set bits is O(number of set bits).",pitfalls:"Negative signed shifts, overflow at the top bit, and assuming XOR solves duplicates when frequency conditions differ.",code:"bool odd = (x & 1);\nbool powerOfTwo = x > 0 && (x & (x - 1)) == 0;\nfor (int mask = x; mask; mask &= mask - 1) { /* process set bit */ }"},
{cues:"Choose items under a capacity/budget, each item may be used once or multiple times, maximize value or count ways.",idea:"DP state tracks the best value or number of ways for a capacity. Loop direction distinguishes 0/1 from unbounded selection.",steps:["Define dp[c] for a capacity c.","For each item, decide whether it can be used once or repeatedly.","For 0/1 knapsack, iterate capacity downward; for unbounded, iterate upward.","Choose max/value or sum/count transition based on the question."],time:"O(nW) time and O(W) space for 1D capacity DP.",pitfalls:"Wrong loop direction changes the problem. Capacity DP may be too large; check constraints for alternate approaches.",code:"vector<int> dp(W + 1);\nfor (auto [weight, value] : items)\n  for (int c = W; c >= weight; --c)\n    dp[c] = max(dp[c], dp[c - weight] + value);"},
{cues:"Implement a custom data structure with operations such as insert/delete/getRandom, min stack, or LRU cache.",idea:"Translate the required operations into data-structure primitives. Combine structures when one structure cannot meet all time bounds.",steps:["List each operation and its required complexity.","Choose a primary structure for ordering or lookup.","Add auxiliary maps/lists/heaps to bridge missing operations.","Define invariants that every operation must preserve."],time:"Depends on design; common target is O(1) average lookup/update using hash maps.",pitfalls:"Optimizing only one operation, stale indices after vector deletion, and forgetting to update every auxiliary structure.",code:"class CustomStructure {\n    unordered_map<int, int> index;\n    vector<int> values;\npublic:\n    bool insert(int x) { /* maintain both structures */ return true; }\n};"},
{cues:"Prerequisite relationships, course scheduling, dependency resolution, or ordering a directed acyclic graph.",idea:"A topological ordering places every directed edge u→v with u before v. Kahn's algorithm repeatedly removes zero-indegree nodes.",steps:["Build directed adjacency lists and indegree counts.","Enqueue all nodes with indegree zero.","Pop a node, append it, and decrement its neighbors' indegrees.","If fewer than V nodes are emitted, the graph contains a directed cycle."],time:"O(V + E) time and O(V + E) space.",pitfalls:"Edges must point from prerequisite to dependent. A partial order is not necessarily unique.",code:"queue<int> q;\nfor (int i = 0; i < n; ++i) if (!indeg[i]) q.push(i);\nwhile (!q.empty()) {\n    int u = q.front(); q.pop(); order.push_back(u);\n    for (int v : adj[u]) if (--indeg[v] == 0) q.push(v);\n}"},
{cues:"Dynamic connectivity, grouping components, redundant edges, or repeatedly merging sets.",idea:"Disjoint Set Union maintains component representatives. Path compression and union by size/rank make operations nearly constant amortized time.",steps:["Initialize each node as its own parent and size 1.","Find the representative with path compression.","Union two representatives by size/rank.","If representatives already match, the nodes were already connected."],time:"Amortized O(α(n)) per operation; O(n) space.",pitfalls:"Updating sizes when roots are already equal, and using DSU for problems requiring actual shortest paths or deletions.",code:"int find(int x) {\n    return parent[x] == x ? x : parent[x] = find(parent[x]);\n}\nvoid unite(int a, int b) {\n    a = find(a); b = find(b); if (a == b) return;\n    if (sz[a] < sz[b]) swap(a, b);\n    parent[b] = a; sz[a] += sz[b];\n}"},
{cues:"Prefix search, dictionary words, autocomplete, or many queries asking whether words share a prefix.",idea:"A trie shares common prefixes in a tree of characters. Each edge represents one character and terminal markers represent complete words.",steps:["Choose a child representation: fixed alphabet array or hash map.","Insert by creating missing nodes one character at a time.","Search by following each character; check terminal only for full-word existence.","For prefix queries, reaching the node is sufficient."],time:"O(L) per operation for word length L; space proportional to total stored characters.",pitfalls:"Confusing prefix existence with full-word existence, alphabet indexing errors, and high memory cost of fixed child arrays.",code:"struct TrieNode {\n    TrieNode* child[26]{}; bool end = false;\n};\n// index = ch - 'a'; create child when null"},
{cues:"Array contains values in a known range such as 1..n, with missing/duplicate/cyclic placement questions.",idea:"Place each value at its designated index by swapping it into position. Once an index is correct, advance; otherwise repeat the swap.",steps:["Confirm values map to valid indices (often value x belongs at x-1).","At index i, compare a[i] with its target position.","Swap misplaced values into place without advancing until settled.","Scan afterward to identify missing or duplicate values."],time:"O(n) time because each successful swap places at least one value; O(1) extra space.",pitfalls:"Out-of-range values, duplicates causing infinite swaps, and assuming the input range without validating it.",code:"for (int i = 0; i < n; ) {\n    int correct = a[i] - 1;\n    if (a[i] >= 1 && a[i] <= n && a[i] != a[correct])\n        swap(a[i], a[correct]);\n    else ++i;\n}"},
{cues:"Divisibility, primes, GCD/LCM, modular arithmetic, factors, or integer constraints.",idea:"Use mathematical structure to reduce brute force: Euclid for GCD, square-root bounds for factors, sieves for many primes, and modular identities for large values.",steps:["Identify the number property that constrains valid answers.","Choose the smallest sufficient tool (GCD, sieve, factorization, modular exponentiation).","Use integer-safe arithmetic and apply modulo at each safe step.","Check zero, negative values, and large products."],time:"Varies: Euclid O(log min(a,b)); sieve O(n log log n); fast power O(log exp).",pitfalls:"Multiplication overflow before modulo, floating-point square roots for large integers, and modulo with negative values.",code:"long long modPow(long long a, long long e, long long mod) {\n    long long r = 1;\n    for (a %= mod; e; e >>= 1, a = a * a % mod)\n        if (e & 1) r = r * a % mod;\n    return r;\n}"},
{cues:"Maximum/minimum in every fixed-size window, sliding range extrema, or needing to expire old candidates efficiently.",idea:"A monotonic deque stores candidate indices in the order of their values. Remove expired indices from the front and dominated values from the back.",steps:["Store indices, not just values, so expiration is precise.","Remove indices outside the current window from the front.","Pop dominated values from the back before pushing the current index.","Read the front as the current maximum/minimum once the first full window forms."],time:"O(n) time and O(k) space; each index enters and leaves once.",pitfalls:"Using <= versus < affects duplicate retention. Expire indices before reading the front.",code:"deque<int> dq;\nfor (int i = 0; i < n; ++i) {\n    while (!dq.empty() && dq.front() <= i - k) dq.pop_front();\n    while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();\n    dq.push_back(i);\n}"},
{cues:"Follow a sequence of instructions, apply local transformations, or reproduce a process exactly as described.",idea:"Model the problem as a state machine: define the current state, apply one operation, and maintain invariants after every step.",steps:["Translate each instruction into a precise state update.","Choose a representation that makes each update simple.","Simulate in the required order and check termination conditions.","Test a tiny hand-worked example against the implementation."],time:"Usually O(number of operations × cost per operation).",pitfalls:"Updating in-place when simultaneous updates are required, and missing order-dependent behavior or boundary operations.",code:"for (const auto& operation : operations) {\n    // read current state\n    // apply exactly one specified transition\n}"},
{cues:"Need a median, balance two halves, or repeatedly query values around the middle of a changing stream.",idea:"Keep a max-heap for the lower half and a min-heap for the upper half. Rebalance sizes so their tops expose the middle values.",steps:["Insert into the lower or upper heap based on the current boundary.","Move heap tops to restore ordering if needed.","Rebalance so sizes differ by at most one.","Compute the median from one or both tops."],time:"O(log n) insertion and O(1) median query; O(n) space.",pitfalls:"Maintaining size balance without maintaining lower.top() <= upper.top(). Define even-count median behavior.",code:"priority_queue<int> lo;\npriority_queue<int, vector<int>, greater<int>> hi;\n// keep lo.size() == hi.size() or lo one larger"},
{cues:"Merge many sorted arrays/lists, smallest next item among k streams, or combining sorted linked lists.",idea:"Keep one current candidate from each source in a min-heap. Pop the global smallest and insert the next item from that same source.",steps:["Push the first element from each non-empty source with its source index.","Pop the smallest candidate and append it to output.","Advance only that candidate's source and push its next item.","Stop when the heap is empty."],time:"O(N log k) time for N total elements and k sources; O(k) heap space.",pitfalls:"Forgetting source indices, mishandling empty lists, and comparing only values when a tie-breaker is needed.",code:"using Item = tuple<int,int,int>; // value, source, index\npriority_queue<Item, vector<Item>, greater<Item>> pq;\n// seed first item from each non-empty source"},
{cues:"Two-player turn-based choices, optimal play, winning/losing states, or one player minimizes the other's best outcome.",idea:"Model the game state and whose turn it is. Minimax assumes both players choose optimally; memoization avoids recomputing states.",steps:["Define a state that fully captures the remaining game.","List legal moves and terminal states.","For the current player, combine child outcomes using max/min or win/loss logic.","Memoize states; use alpha-beta pruning when exploring a game tree."],time:"Often exponential without pruning; memoized complexity is number of states × transitions.",pitfalls:"Forgetting turn alternation, misdefining terminal states, and assuming a greedy move is optimal.",code:"int solve(State s) {\n    if (terminal(s)) return score(s);\n    if (memo.count(s)) return memo[s];\n    int best = isMaxTurn(s) ? INT_MIN : INT_MAX;\n    for (auto next : moves(s)) { /* max/min child value */ }\n    return memo[s] = best;\n}"},
{cues:"Many range queries with point updates, range minimum/sum, or associative operations over subarrays.",idea:"A segment tree stores an aggregate for each interval. Query combines only nodes covering pieces of the requested range; update rebuilds ancestors.",steps:["Choose an associative operation and identity value.","Build a tree over array intervals.","For a query, return identity for disjoint nodes and stored aggregate for fully covered nodes.","For updates, change a leaf and recompute ancestors."],time:"Build O(n); point update and range query O(log n); O(n) space.",pitfalls:"Incorrect interval boundaries, wrong identity for the operation, and assuming every operation supports a simple inverse.",code:"void update(int node, int l, int r, int pos, int val) {\n    if (l == r) { tree[node] = val; return; }\n    int mid = (l + r) / 2;\n    // recurse into one child, then merge children\n}"},
{cues:"Prefix sums with point updates, dynamic frequency counts, inversion counting, or cumulative queries over indices.",idea:"A Fenwick tree stores partial sums over ranges determined by the lowest set bit. It supports compact prefix queries and point updates.",steps:["Use 1-based indexing internally.","For update, add delta and advance i += i & -i.","For prefix sum, accumulate and move i -= i & -i.","A range sum is prefix(r) - prefix(l - 1) when the operation is sum."],time:"O(log n) per update/query and O(n) space.",pitfalls:"Mixing 0-based external and 1-based internal indices, and using it for operations that do not support an inverse when range queries need subtraction.",code:"void add(int i, int delta) {\n    for (; i <= n; i += i & -i) bit[i] += delta;\n}\nint sum(int i) {\n    int s = 0; for (; i > 0; i -= i & -i) s += bit[i];\n    return s;\n}"}
];

const PATTERN_PLAYBOOK_JAVA = ["Map<Integer, Integer> freq = new HashMap<>();\nfor (int x : nums) freq.merge(x, 1, Integer::sum);\nSet<Integer> seen = new HashSet<>();","int left = 0;\nfor (int right = 0; right < nums.length; right++) {\n    add(nums[right]);\n    while (!valid()) remove(nums[left++]);\n    answer = Math.max(answer, right - left + 1);\n}","int left = 0, right = nums.length - 1;\nwhile (left < right) {\n    int sum = nums[left] + nums[right];\n    if (sum == target) { /* record */ left++; right--; }\n    else if (sum < target) left++;\n    else right--;\n}","int lo = 0, hi = n; // first true in [lo, hi]\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (feasible(mid)) hi = mid;\n    else lo = mid + 1;\n}","long[] pref = new long[n + 1];\nfor (int i = 0; i < n; i++) pref[i + 1] = pref[i] + a[i];\nlong sumLR = pref[r + 1] - pref[l];","int i = 0;\nwhile (i < s.length()) {\n    while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++;\n    int start = i;\n    while (i < s.length() && Character.isDigit(s.charAt(i))) i++;\n    // process s.substring(start, i)\n}","int[] lps = new int[m];\nfor (int i = 1, len = 0; i < m;) {\n    if (p.charAt(i) == p.charAt(len)) lps[i++] = ++len;\n    else if (len > 0) len = lps[len - 1];\n    else lps[i++] = 0;\n}","Deque<Integer> stack = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) {\n    while (!stack.isEmpty() && resolves(stack.peek(), i)) stack.pop();\n    stack.push(i);\n}","Deque<Integer> stack = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) {\n    while (!stack.isEmpty() && a[stack.peek()] > a[i]) {\n        int index = stack.pop(); // next smaller boundary is i\n    }\n    stack.push(i);\n}","Queue<Integer> q = new ArrayDeque<>();\nq.offer(start);\nwhile (!q.isEmpty()) {\n    int u = q.poll();\n    for (int v : adj[u]) if (!seen[v]) {\n        seen[v] = true;\n        q.offer(v);\n    }\n}","void dfs(TreeNode node) {\n    if (node == null) return;\n    // preorder work\n    dfs(node.left);\n    // inorder work\n    dfs(node.right);\n    // postorder work\n}","Queue<TreeNode> q = new ArrayDeque<>();\nif (root != null) q.offer(root);\nwhile (!q.isEmpty()) {\n    int width = q.size();\n    while (width-- > 0) {\n        TreeNode node = q.poll();\n        if (node.left != null) q.offer(node.left);\n        if (node.right != null) q.offer(node.right);\n    }\n}","int[] dp = new int[n + 1];\ndp[0] = base;\nfor (int i = 1; i <= n; i++) {\n    dp[i] = transition(dp, i);\n}","Result solve(int left, int right) {\n    if (left == right) return baseCase(left);\n    int mid = left + (right - left) / 2;\n    Result a = solve(left, mid);\n    Result b = solve(mid + 1, right);\n    return combine(a, b);\n}","void backtrack(int start) {\n    ans.add(new ArrayList<>(path));\n    for (int i = start; i < n; i++) {\n        path.add(a[i]);\n        backtrack(i + 1);\n        path.remove(path.size() - 1);\n    }\n}","void dfs(int u) {\n    seen[u] = true;\n    for (int v : adj[u]) if (!seen[v]) dfs(v);\n}","Queue<Integer> q = new ArrayDeque<>();\nint[] dist = new int[n];\nArrays.fill(dist, -1);\ndist[src] = 0;\nq.offer(src);\nwhile (!q.isEmpty()) {\n    int u = q.poll();\n    for (int v : adj[u]) if (dist[v] == -1) {\n        dist[v] = dist[u] + 1;\n        q.offer(v);\n    }\n}","int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};\nfor (int k = 0; k < 4; k++) {\n    int nr = r + dr[k], nc = c + dc[k];\n    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {\n        // visit valid neighbor\n    }\n}","PriorityQueue<Integer> minHeap = new PriorityQueue<>();\nPriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());\nminHeap.offer(x);\nint smallest = minHeap.peek();\nminHeap.poll();","intervals.sort(Comparator.comparingInt(a -> a[0]));\nList<int[]> merged = new ArrayList<>();\nfor (int[] current : intervals) {\n    if (merged.isEmpty() || current[0] > merged.get(merged.size()-1)[1])\n        merged.add(current.clone());\n    else merged.get(merged.size()-1)[1] = Math.max(merged.get(merged.size()-1)[1], current[1]);\n}","items.sort(Comparator.comparingInt(Item::key));\nfor (Item item : items) {\n    if (safeToTake(item)) take(item); // justify the greedy choice\n}","int[][] dp = new int[n + 1][m + 1];\nfor (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= m; j++) {\n        dp[i][j] = transition(dp, i, j);\n    }\n}","Arrays.sort(nums);\nArrays.sort(items, Comparator.comparingInt(Item::key));","ListNode slow = head, fast = head;\nwhile (fast != null && fast.next != null) {\n    slow = slow.next;\n    fast = fast.next.next;\n}","ListNode prev = null, curr = head;\nwhile (curr != null) {\n    ListNode next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n}\nhead = prev;","boolean search(TreeNode root, int target) {\n    while (root != null) {\n        if (root.val == target) return true;\n        root = target < root.val ? root.left : root.right;\n    }\n    return false;\n}","boolean odd = (x & 1) != 0;\nboolean powerOfTwo = x > 0 && (x & (x - 1)) == 0;\nfor (int mask = x; mask != 0; mask &= mask - 1) {\n    // process lowest set bit\n}","int[] dp = new int[capacity + 1];\nfor (Item item : items) {\n    for (int c = capacity; c >= item.weight; c--) {\n        dp[c] = Math.max(dp[c], dp[c - item.weight] + item.value);\n    }\n}","class CustomStructure {\n    Map<Integer, Integer> index = new HashMap<>();\n    List<Integer> values = new ArrayList<>();\n    boolean insert(int x) { /* update both structures */ return true; }\n}","Queue<Integer> q = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) if (indegree[i] == 0) q.offer(i);\nwhile (!q.isEmpty()) {\n    int u = q.poll(); order.add(u);\n    for (int v : adj[u]) if (--indegree[v] == 0) q.offer(v);\n}","int find(int x) {\n    if (parent[x] != x) parent[x] = find(parent[x]);\n    return parent[x];\n}\nvoid union(int a, int b) {\n    a = find(a); b = find(b);\n    if (a == b) return;\n    if (size[a] < size[b]) { int t = a; a = b; b = t; }\n    parent[b] = a; size[a] += size[b];\n}","class TrieNode {\n    TrieNode[] child = new TrieNode[26];\n    boolean end;\n}\n// int index = ch - 'a'; create child when null","for (int i = 0; i < n;) {\n    int correct = nums[i] - 1;\n    if (nums[i] >= 1 && nums[i] <= n && nums[i] != nums[correct]) {\n        int t = nums[i]; nums[i] = nums[correct]; nums[correct] = t;\n    } else i++;\n}","long modPow(long a, long exp, long mod) {\n    long result = 1;\n    a %= mod;\n    while (exp > 0) {\n        if ((exp & 1) != 0) result = result * a % mod;\n        a = a * a % mod;\n        exp >>= 1;\n    }\n    return result;\n}","Deque<Integer> dq = new ArrayDeque<>();\nfor (int i = 0; i < n; i++) {\n    while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n    while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();\n    dq.offerLast(i);\n}","for (Operation op : operations) {\n    // inspect current state\n    // apply exactly one specified transition\n}","PriorityQueue<Integer> lower = new PriorityQueue<>(Collections.reverseOrder());\nPriorityQueue<Integer> upper = new PriorityQueue<>();\n// Keep lower.size() == upper.size() or lower one larger.\n// Also maintain lower.peek() <= upper.peek().","PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));\n// Entry: {value, sourceIndex, itemIndex}\n// Seed first item from each non-empty sorted source.","int solve(State state) {\n    if (terminal(state)) return score(state);\n    if (memo.containsKey(state)) return memo.get(state);\n    int best = isMaxTurn(state) ? Integer.MIN_VALUE : Integer.MAX_VALUE;\n    for (State next : moves(state)) {\n        int value = solve(next);\n        best = isMaxTurn(state) ? Math.max(best, value) : Math.min(best, value);\n    }\n    memo.put(state, best);\n    return best;\n}","void update(int node, int left, int right, int pos, int value) {\n    if (left == right) { tree[node] = value; return; }\n    int mid = left + (right - left) / 2;\n    // recurse into one child, then merge child aggregates\n}","void add(int i, int delta) {\n    for (; i <= n; i += i & -i) bit[i] += delta;\n}\nint prefixSum(int i) {\n    int sum = 0;\n    for (; i > 0; i -= i & -i) sum += bit[i];\n    return sum;\n}"];
let playbookCodeLanguage = 'cpp';
function renderPatternPlaybook() {
  const query = $('playbookSearch').value.trim().toLowerCase();
  const level = document.querySelector('[data-playbook-filter].is-active')?.dataset.playbookFilter || 'All';
  const entries = patterns.map((pattern, index) => ({ name: pattern[0], summary: pattern[1], level: pattern[2], data: PATTERN_PLAYBOOK[index], index }));
  const filtered = entries.filter(item => (level === 'All' || item.level === level) && [item.name,item.summary,item.data.cues,item.data.idea].join(' ').toLowerCase().includes(query));
  $('playbookCount').textContent = filtered.length + ' of 41 patterns';
  $('playbookNoResults').hidden = filtered.length > 0;
  $('playbookPatternList').innerHTML = filtered.map(item => '<button type="button" class="playbook-pattern-item ' + (item.index === playbookSelectedIndex ? 'is-selected' : '') + '" data-playbook-index="' + item.index + '"><span class="playbook-pattern-num">' + String(item.index + 1).padStart(2,'0') + '</span><span class="playbook-pattern-copy"><strong>' + item.name + '</strong><small>' + item.level + ' · ' + problems.filter(p => p.pattern === item.name).length + ' sheet problems</small></span><span class="playbook-chevron">›</span></button>').join('');
  if (filtered.length && !filtered.some(item => item.index === playbookSelectedIndex)) playbookSelectedIndex = filtered[0].index;
  if (filtered.length) $('playbookPatternList').querySelector('[data-playbook-index="' + playbookSelectedIndex + '"]')?.classList.add('is-selected');
  renderPatternPlaybookDetail();
}

function renderPatternPlaybookDetail() {
  const pattern = patterns[playbookSelectedIndex];
  const guide = PATTERN_PLAYBOOK[playbookSelectedIndex];
  if (!pattern || !guide) return;
  const related = problems.filter(problem => problem.pattern === pattern[0]);
  const solved = related.filter(problem => completed.has(problem.id)).length;
  $('playbookDetail').innerHTML = '<div class="playbook-detail-top"><div><span class="eyebrow">PATTERN ' + String(playbookSelectedIndex + 1).padStart(2,'0') + ' / 41</span><h2>' + pattern[0] + '</h2><p>' + pattern[1] + '</p></div><span class="playbook-level level-' + pattern[2].toLowerCase() + '">' + pattern[2] + '</span></div>'
    + '<div class="playbook-progress"><div><span>YOUR SHEET PROGRESS</span><strong>' + solved + ' / ' + related.length + ' solved</strong></div><div class="playbook-progress-track"><span style="width:' + (related.length ? solved / related.length * 100 : 0) + '%"></span></div></div>'
    + '<article class="playbook-concept"><span class="playbook-section-label">01 · WHEN TO RECOGNIZE IT</span><p>' + guide.cues + '</p></article>'
    + '<article class="playbook-concept"><span class="playbook-section-label">02 · CORE INTUITION</span><p>' + guide.idea + '</p></article>'
    + '<article class="playbook-concept"><span class="playbook-section-label">03 · BUILD THE APPROACH</span><ol>' + guide.steps.map(step => '<li>' + step + '</li>').join('') + '</ol></article>'
    + '<div class="playbook-two-col"><article class="playbook-info-card"><span class="playbook-section-label">TIME & SPACE</span><p>' + guide.time + '</p></article><article class="playbook-info-card playbook-pitfalls"><span class="playbook-section-label">COMMON TRAPS</span><p>' + guide.pitfalls + '</p></article></div>'
    + '<article class="playbook-code-card"><div class="playbook-code-heading"><span class="playbook-section-label">LANGUAGE STARTER TEMPLATES</span><div class="playbook-code-actions"><div class="playbook-language-tabs" role="group" aria-label="Template language"><button type="button" data-playbook-language="cpp" class="' + (playbookCodeLanguage === 'cpp' ? 'is-active' : '') + '">C++</button><button type="button" data-playbook-language="java" class="' + (playbookCodeLanguage === 'java' ? 'is-active' : '') + '">Java</button></div><button type="button" id="playbookCopyCode">Copy template</button></div></div><pre><code>' + (playbookCodeLanguage === 'java' ? PATTERN_PLAYBOOK_JAVA[playbookSelectedIndex] : guide.code).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') + '</code></pre></article>'
    + '<section class="playbook-related"><div><span class="playbook-section-label">PRACTISE THIS PATTERN</span><p>Problems from this pattern in your existing sheet.</p></div><div class="playbook-related-list">' + related.slice(0,8).map(problem => '<a href="' + problem.url + '" target="_blank" rel="noreferrer"><span>' + problem.name + '</span><small>' + problem.difficulty + (completed.has(problem.id) ? ' · Solved' : '') + ' ↗</small></a>').join('') + '</div></section>';
  $('playbookDetail').querySelectorAll('[data-playbook-language]').forEach(button => button.addEventListener('click', () => {
    playbookCodeLanguage = button.dataset.playbookLanguage;
    renderPatternPlaybookDetail();
  }));
  $('playbookDetail').querySelector('#playbookCopyCode').addEventListener('click', async event => {
    const button = event.currentTarget;
    const template = playbookCodeLanguage === 'java' ? PATTERN_PLAYBOOK_JAVA[playbookSelectedIndex] : guide.code;
    try { await navigator.clipboard.writeText(template); button.textContent = 'Copied!'; }
    catch { button.textContent = 'Copy unavailable'; }
    setTimeout(() => { button.textContent = 'Copy template'; }, 1600);
  });
}

let playbookSelectedIndex = 0;
function openPatternPlaybook(pushRoute = true) {
  $('patternPlaybookPage').hidden = false;
  document.querySelector('.shell').hidden = true;
  document.body.classList.add('playbook-page-open');
  if (pushRoute) { history.pushState({ dsaPatternPlaybook: true }, '', location.pathname + location.search + '#pattern-playbook'); playbookRouteActive = true; }
  renderPatternPlaybook();
  window.scrollTo(0, 0);
}
function leavePatternPlaybook() {
  $('patternPlaybookPage').hidden = true;
  document.querySelector('.shell').hidden = false;
  document.body.classList.remove('playbook-page-open');
  playbookRouteActive = false;
  if (location.hash === '#pattern-playbook') history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo(0, 0);
}
let playbookRouteActive = false;
function initializePatternPlaybook() {
  $('playbookBackBtn').addEventListener('click', () => { if (playbookRouteActive) history.back(); else leavePatternPlaybook(); });
  $('playbookSearch').addEventListener('input', renderPatternPlaybook);
  $('playbookPatternList').addEventListener('click', event => {
    const button = event.target.closest('[data-playbook-index]');
    if (!button) return;
    playbookSelectedIndex = Number(button.dataset.playbookIndex);
    renderPatternPlaybook();
  });
  document.querySelectorAll('[data-playbook-filter]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-playbook-filter]').forEach(item => item.classList.toggle('is-active', item === button));
    renderPatternPlaybook();
  }));
  document.addEventListener('keydown', event => {
    if (event.key === '/' && $('patternPlaybookPage') && !$('patternPlaybookPage').hidden && !['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) { event.preventDefault(); $('playbookSearch').focus(); }
  });
  window.addEventListener('dsa:open-pattern-playbook', () => openPatternPlaybook(true));
  window.addEventListener('popstate', () => {
    if (playbookRouteActive && location.hash !== '#pattern-playbook') leavePatternPlaybook();
    else if (!playbookRouteActive && location.hash === '#pattern-playbook') openPatternPlaybook(false);
  });
  renderPatternPlaybook();
}

function renderSkillGapAnalyzer() {
  if (!$('gapReadinessScore')) return;
  const total = problems.length || 1;
  const solved = problems.filter(problem => completed.has(problem.id)).length;
  const startedPatterns = patterns.filter(pattern => problems.some(problem => problem.pattern === pattern[0] && completed.has(problem.id))).length;
  const ratedProblems = problems.filter(problem => MASTERY_LEVELS.includes(masteryRatings[problem.id]));
  const masteryCoverage = solved ? Math.min(100, ratedProblems.length / solved * 100) : 0;
  const difficultyLevels = ['Easy', 'Medium', 'Hard'];
  const difficultyExposure = difficultyLevels.filter(level => problems.some(problem => problem.difficulty === level && completed.has(problem.id))).length / difficultyLevels.length * 100;
  const completion = solved / total * 100;
  const breadth = startedPatterns / patterns.length * 100;
  const readiness = Math.round(completion * .45 + breadth * .20 + masteryCoverage * .20 + difficultyExposure * .15);

  $('gapReadinessScore').innerHTML = readiness + '<small>/100</small>';
  $('gapReadinessBar').style.width = readiness + '%';
  $('gapReadinessCaption').textContent = solved === 0 ? 'Your baseline starts here.' : readiness < 25 ? 'Build consistency across a few core patterns.' : readiness < 55 ? 'Good momentum. Strengthen your weaker areas.' : readiness < 80 ? 'Solid progress. Work on depth and consistency.' : 'Broad, well-rounded progress. Keep sharpening.';
  $('gapSolvedCount').textContent = solved + ' / ' + problems.length;
  $('gapSolvedCaption').textContent = Math.round(completion) + '% catalogue completion';
  $('gapPatternsStarted').textContent = startedPatterns + ' / ' + patterns.length;
  $('gapPatternsCaption').textContent = startedPatterns === patterns.length ? 'Every pattern has at least one solved problem.' : (patterns.length - startedPatterns) + ' patterns not explored yet.';
  $('gapMasteryCoverage').textContent = Math.round(masteryCoverage) + '%';
  $('gapMasteryCaption').textContent = ratedProblems.length + ' rated · ' + Math.max(0, solved - ratedProblems.length) + ' solved problems still unrated';

  const patternStats = patterns.map(pattern => {
    const list = problems.filter(problem => problem.pattern === pattern[0]);
    const done = list.filter(problem => completed.has(problem.id)).length;
    const rated = list.filter(problem => MASTERY_LEVELS.includes(masteryRatings[problem.id]));
    const learning = list.filter(problem => masteryRatings[problem.id] === 'Learning').length;
    const mastered = list.filter(problem => masteryRatings[problem.id] === 'Mastered').length;
    const percent = list.length ? done / list.length * 100 : 0;
    const gapScore = (1 - done / Math.max(1, list.length)) * .65
      + (learning / Math.max(1, done)) * .25
      + (done === 0 ? .10 : 0);
    return { name: pattern[0], level: pattern[2], list, done, total: list.length, rated: rated.length, learning, mastered, percent, gapScore };
  }).sort((a,b) => b.gapScore - a.gapScore || a.percent - b.percent || a.name.localeCompare(b.name));

  $('gapPatternCount').textContent = patterns.length + ' patterns';
  $('gapPatternList').innerHTML = patternStats.map((item,index) => {
    const label = item.done === 0 ? 'Not started' : item.percent < 25 ? 'High gap' : item.percent < 60 ? 'Build depth' : item.percent < 100 ? 'Keep going' : 'Complete';
    return '<article class="skill-gap-pattern-row">'
      + '<div class="skill-gap-pattern-rank">' + String(index + 1).padStart(2,'0') + '</div>'
      + '<div class="skill-gap-pattern-main"><div class="skill-gap-pattern-title"><strong>' + item.name + '</strong><span>' + item.level + '</span></div>'
      + '<div class="skill-gap-pattern-track"><span style="width:' + item.percent + '%"></span></div>'
      + '<small>' + item.done + ' / ' + item.total + ' solved · ' + item.rated + ' rated · ' + item.learning + ' marked Learning</small></div>'
      + '<div class="skill-gap-pattern-result"><strong>' + Math.round(item.percent) + '%</strong><span class="skill-gap-gap-label ' + (item.done === 0 || item.percent < 25 ? 'is-gap' : item.percent === 100 ? 'is-done' : '') + '">' + label + '</span></div>'
      + '</article>';
  }).join('');

  $('gapDifficultyList').innerHTML = difficultyLevels.map(level => {
    const list = problems.filter(problem => problem.difficulty === level);
    const done = list.filter(problem => completed.has(problem.id)).length;
    const percent = list.length ? done / list.length * 100 : 0;
    return '<div class="skill-gap-difficulty-row"><div><span class="difficulty ' + level.toLowerCase() + '">' + level + '</span><strong>' + done + ' / ' + list.length + '</strong></div>'
      + '<div class="skill-gap-difficulty-track"><span class="' + level.toLowerCase() + '" style="width:' + percent + '%"></span></div><small>' + Math.round(percent) + '%</small></div>';
  }).join('');

  const weakest = patternStats.filter(item => item.done < item.total).slice(0,2);
  const weakestDifficulty = difficultyLevels.map(level => {
    const list = problems.filter(problem => problem.difficulty === level);
    const done = list.filter(problem => completed.has(problem.id)).length;
    return { level, done, total: list.length, percent: list.length ? done / list.length * 100 : 0 };
  }).sort((a,b) => a.percent - b.percent)[0];
  const plan = [];
  if (solved === 0) {
    plan.push(['Start with a foundation','Pick one Beginner pattern and solve two Easy problems. Build a repeatable study habit before chasing volume.']);
  } else if (weakest.length) {
    plan.push(['Close your biggest pattern gap','Spend your next session on ' + weakest[0].name + ' (' + weakest[0].done + '/' + weakest[0].total + ' solved). Start with an unsolved problem, then explain the approach aloud.']);
  }
  if (weakest.length > 1) plan.push(['Build a second area','After your first session, practise ' + weakest[1].name + ' to avoid becoming strong in only one pattern.']);
  if (weakestDifficulty && weakestDifficulty.total && weakestDifficulty.percent < 100) plan.push(['Balance difficulty exposure','Your ' + weakestDifficulty.level + ' completion is ' + Math.round(weakestDifficulty.percent) + '%. Add one problem at this level without sacrificing understanding.']);
  if (solved > 0 && ratedProblems.length < solved) plan.push(['Rate your understanding','After solving, mark each problem Learning, Comfortable, or Mastered. The analyzer can prioritize gaps more accurately when confidence is recorded.']);
  if (!plan.length) plan.push(['Keep your edge','Your catalogue is complete. Revisit Learning ratings and attempt timed mixed-pattern practice.']);
  $('gapStudyPlan').innerHTML = plan.slice(0,4).map((item,index) => '<article class="skill-gap-plan-item"><span>' + String(index + 1).padStart(2,'0') + '</span><div><strong>' + item[0] + '</strong><p>' + item[1] + '</p></div></article>').join('');

  const recommendations = [];
  for (const pattern of patternStats) {
    const candidates = pattern.list.filter(problem => !completed.has(problem.id) && masteryRatings[problem.id] !== 'Mastered')
      .sort((a,b) => difficultyLevels.indexOf(a.difficulty) - difficultyLevels.indexOf(b.difficulty) || a.name.localeCompare(b.name));
    for (const problem of candidates.slice(0,2)) {
      recommendations.push({ ...problem, gap: pattern });
      if (recommendations.length >= 8) break;
    }
    if (recommendations.length >= 8) break;
  }
  $('gapRecommendationCount').textContent = recommendations.length + ' suggestions';
  $('gapRecommendations').innerHTML = recommendations.length ? recommendations.map((problem,index) => '<article class="skill-gap-recommendation">'
    + '<span class="skill-gap-rec-number">' + String(index + 1).padStart(2,'0') + '</span><div class="skill-gap-rec-copy"><strong>' + problem.name + '</strong><small>' + problem.pattern + ' · ' + problem.difficulty + '</small></div>'
    + '<a href="' + problem.url + '" target="_blank" rel="noreferrer">Open problem ↗</a></article>').join('')
    : '<div class="skill-gap-empty">You have completed every problem in the catalogue. Revisit your Learning ratings or try a timed mock interview.</div>';
}

function openSkillGapPage(pushRoute = true) {
  $('skillGapPage').hidden = false;
  document.querySelector('.shell').hidden = true;
  document.body.classList.add('skill-gap-page-open');
  if (pushRoute) {
    history.pushState({ dsaSkillGapPage: true }, '', location.pathname + location.search + '#skill-gap');
    skillGapRouteActive = true;
  }
  renderSkillGapAnalyzer();
  window.scrollTo(0,0);
}
function leaveSkillGapPage() {
  $('skillGapPage').hidden = true;
  document.querySelector('.shell').hidden = false;
  document.body.classList.remove('skill-gap-page-open');
  skillGapRouteActive = false;
  if (location.hash === '#skill-gap') history.replaceState(history.state,'',location.pathname + location.search);
  window.scrollTo(0,0);
}
let skillGapRouteActive = false;

function renderMasteryTracker() {
  const counts = Object.fromEntries(MASTERY_LEVELS.map(level => [level, 0]));
  for (const level of Object.values(masteryRatings)) if (counts[level] !== undefined) counts[level]++;
  const rated = Object.values(counts).reduce((sum, count) => sum + count, 0);
  $('masteryRatedCount').textContent = `${rated} rated`;
  $('masteryOverview').innerHTML = MASTERY_LEVELS.map(level => `
    <article class="mastery-stat mastery-${level.toLowerCase()}"><span>${level}</span><strong>${counts[level]}</strong><small>${level === 'Learning' ? 'Revisit soon' : level === 'Comfortable' ? 'Keep practising' : 'Feeling solid'}</small></article>
  `).join('');
  const filter = $('masteryReviewFilter').value;
  const review = problems.filter(problem => ['Learning', 'Comfortable'].includes(masteryRatings[problem.id]) && (filter === 'all' || masteryRatings[problem.id] === filter));
  $('masteryReviewList').innerHTML = review.length ? review.slice(0, 12).map(problem => `
    <article class="mastery-review-item"><div><a href="${problem.url}" target="_blank" rel="noreferrer">${problem.name} ↗</a><small>${problem.pattern} · ${problem.difficulty}</small></div><span class="mastery-chip mastery-${masteryRatings[problem.id].toLowerCase()}">${masteryRatings[problem.id]}</span></article>
  `).join('') + (review.length > 12 ? `<p class="mastery-more">Showing 12 of ${review.length}. Use the table's mastery selector to update any problem.</p>` : '') : '<div class="mastery-empty">Nothing in this review list. Rate solved problems as Learning or Comfortable when they need another pass.</div>';
}

function renderProblems() {
  const query = $('searchInput').value.toLowerCase();
  const list = problems.filter(problem =>
    (!selectedPattern || problem.pattern === selectedPattern) &&
    (!query || problem.name.toLowerCase().includes(query) || problem.pattern.toLowerCase().includes(query))
  );
  $('problemTitle').textContent = selectedPattern || 'Start with the essentials';
  $('problemSubtitle').textContent = selectedPattern
    ? 'Practice problems mapped to this pattern.'
    : 'The full pattern-wise catalogue. Select a pattern to narrow the list.';
  $('problemCount').textContent = `${list.length} problems`;
  $('problemBody').innerHTML = list.map(problem => `
    <tr>
      <td><input class="check" type="checkbox" ${completed.has(problem.id) ? 'checked' : ''} aria-label="Mark ${problem.name} complete" onchange="toggleProblem('${problem.id}')"></td>
      <td><a class="pname problem-title-link" href="${problem.url}" target="_blank" rel="noreferrer" style="${completed.has(problem.id) ? 'text-decoration:line-through;color:#778091' : ''}">${problem.name} ↗</a><span class="sub">Open problem on LeetCode · use Notes to save your approach</span></td>
      <td><span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span></td>
      <td>${problem.pattern}</td>
      <td><a class="ext" href="${problem.url}" target="_blank" rel="noreferrer">Solve ↗</a></td>
      <td>${completed.has(problem.id) ? (revisionSchedule[problem.id] ? '<span class="revision-added">In queue</span>' : `<button class="revision-add" type="button" onclick="addToRevision('${problem.id}')">+ Add</button>`) : '<span class="revision-muted">Complete first</span>'}</td>
      <td><button class="journal-edit" type="button" onclick="openProblemNotes('${problem.id}')">${problemNotes[problem.id] ? 'Edit note' : '+ Notes'}</button></td>
      <td><button class="saved-toggle ${savedProblems.includes(problem.id) ? 'is-saved' : ''}" type="button" onclick="toggleSavedProblem('${problem.id}')" aria-label="${savedProblems.includes(problem.id) ? 'Remove from' : 'Add to'} saved problems">${savedProblems.includes(problem.id) ? '★ Saved' : '☆ Save'}</button></td>
      <td><select class="mastery-select mastery-${(masteryRatings[problem.id] || 'none').toLowerCase()}" aria-label="Mastery for ${problem.name}" onchange="setProblemMastery('${problem.id}', this.value)"><option value="none" ${!masteryRatings[problem.id] ? 'selected' : ''}>Rate…</option><option value="Learning" ${masteryRatings[problem.id] === 'Learning' ? 'selected' : ''}>Learning</option><option value="Comfortable" ${masteryRatings[problem.id] === 'Comfortable' ? 'selected' : ''}>Comfortable</option><option value="Mastered" ${masteryRatings[problem.id] === 'Mastered' ? 'selected' : ''}>Mastered</option></select></td>
    </tr>`).join('') || '<tr><td colspan="9" class="empty">No problems found.</td></tr>';
}

function selectPattern(index) {
  selectedPattern = selectedPattern === patterns[index][0] ? '' : patterns[index][0];
  renderPatterns();
  renderProblems();
}

function toggleProblem(id) {
  completed.has(id) ? completed.delete(id) : completed.add(id);
  recordProblemActivity(id, completed.has(id));
  save();
  renderPatterns();
  renderProblems();
  renderDailyReview();
  renderActivityHeatmap();
  renderSavedProblems();
  renderDailyChallenge();
  $('toast').textContent = completed.has(id) ? 'Added to your practiced pool' : 'Practice progress updated';
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1300);
}

$('problemNotesForm').addEventListener('submit', event => {
  event.preventDefault();
  if (!activeNotesProblemId) return;
  const note = {
    approach: $('notesApproach').value.trim(),
    complexity: $('notesComplexity').value.trim(),
    mistakes: $('notesMistakes').value.trim(),
    updatedAt: new Date().toISOString()
  };
  if (![note.approach, note.complexity, note.mistakes].some(Boolean)) delete problemNotes[activeNotesProblemId];
  else problemNotes[activeNotesProblemId] = note;
  saveProblemNotes();
  renderProblemJournal();
  renderProblems();
  closeProblemNotes();
  $('toast').textContent = 'Problem notes saved';
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1300);
});
$('problemNotesDialog').addEventListener('click', event => {
  if (event.target === $('problemNotesDialog')) closeProblemNotes();
});
$('searchInput').addEventListener('input', () => { renderPatterns(); renderProblems(); });
$('levelFilter').addEventListener('change', renderPatterns);
$('progressFilter').addEventListener('change', renderPatterns);
$('tabs').addEventListener('click', event => {
  const button = event.target.closest('button[data-tab]');
  if (!button) return;
  activeTab = button.dataset.tab;
  document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab === button));
  renderPatterns();
});
$('showProblemsBtn').onclick = () => $('problemsSection').scrollIntoView({ behavior: 'smooth' });
$('continueBtn').onclick = () => {
  const nextProblem = problems.find(problem => !completed.has(problem.id));
  if (nextProblem) {
    selectedPattern = nextProblem.pattern;
    renderPatterns();
    renderProblems();
    $('problemsSection').scrollIntoView({ behavior: 'smooth' });
  } else {
    $('toast').textContent = 'You completed all loaded problems!';
    $('toast').classList.add('show');
    setTimeout(() => $('toast').classList.remove('show'), 1500);
  }
};
$('resetBtn').onclick = () => {
  if (confirm('Reset all locally saved progress, including daily review history?')) {
    completed.clear();
    dailyReviewHistory = {};
    activityHistory = {};
    localStorage.removeItem(REVIEW_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
    revisionSchedule = {};
    localStorage.removeItem(REVISION_KEY);
    problemNotes = {};
    localStorage.removeItem(NOTES_KEY);
    stopFocusInterval();
    focusSessions = [];
    localStorage.removeItem(FOCUS_SESSIONS_KEY);
    practiceHistory = [];
    localStorage.removeItem(PRACTICE_HISTORY_KEY);
    savedProblems = [];
    localStorage.removeItem(SAVED_PROBLEMS_KEY);
    masteryRatings = {};
    localStorage.removeItem(MASTERY_KEY);
    dailyChallenges = {};
    localStorage.removeItem(DAILY_CHALLENGES_KEY);
    interviewHistory = [];
    localStorage.removeItem(INTERVIEW_HISTORY_KEY);
    if (activeInterview) { if (interviewTimer) clearInterval(interviewTimer); interviewTimer = null; activeInterview = null; }
    localStorage.removeItem(INTERVIEW_ACTIVE_KEY);
    renderDailyChallenge();
    renderMasteryTracker();
    renderSavedProblems();
    renderPracticeMode();
    resetFocusTimer();
    renderFocusHistory();
    save();
    renderPatterns();
    renderProblems();
    renderDailyReview();
    renderActivityHeatmap();
    renderRevisionQueue();
  }
};
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('searchInput').focus();
  }
  if (event.key === 'Escape') {
    $('searchInput').value = '';
    selectedPattern = '';
    renderPatterns();
    renderProblems();
  }
});

$('activityPrev').addEventListener('click',()=>{activityMonth=new Date(activityMonth.getFullYear(),activityMonth.getMonth()-1,1);renderActivityHeatmap();});
$('goalForm').addEventListener('submit', event => {
  event.preventDefault();
  const value = Number($('weeklyGoalInput').value);
  if (!Number.isInteger(value) || value < 1 || value > 200) {
    $('goalFeedback').textContent = 'Enter a whole number between 1 and 200.';
    return;
  }
  localStorage.setItem(WEEKLY_GOAL_KEY, String(value));
  renderWeeklyGoal();
  $('goalFeedback').textContent = 'Your weekly goal has been saved.';
});

$('activityNext').addEventListener('click',()=>{const now=new Date();if(activityMonth.getFullYear()<now.getFullYear()||activityMonth.getMonth()<now.getMonth()){activityMonth=new Date(activityMonth.getFullYear(),activityMonth.getMonth()+1,1);renderActivityHeatmap();}});

/* Mock interview mode: a guarded subpage with locally persisted session history. */
const INTERVIEW_HISTORY_KEY = 'dsa-tracker-interview-history-v1';
const INTERVIEW_ACTIVE_KEY = 'dsa-tracker-interview-active-v1';
let interviewHistory = readJSON(INTERVIEW_HISTORY_KEY, []);
if (!Array.isArray(interviewHistory)) interviewHistory = [];
let activeInterview = null;
let interviewQuestionIndex = 0;
let interviewTimer = null;
let interviewRouteActive = false;
let interviewExitPromptOpen = false;

function saveInterviewHistory() {
  interviewHistory = interviewHistory.slice(0, 50);
  localStorage.setItem(INTERVIEW_HISTORY_KEY, JSON.stringify(interviewHistory));
}

function saveActiveInterview() {
  if (activeInterview) localStorage.setItem(INTERVIEW_ACTIVE_KEY, JSON.stringify(activeInterview));
  else localStorage.removeItem(INTERVIEW_ACTIVE_KEY);
}

function openInterviewPage(pushRoute = true) {
  $('interviewPage').hidden = false;
  document.querySelector('.shell').hidden = true;
  document.body.classList.add('interview-page-open');
  if (pushRoute) {
    history.pushState({ dsaInterviewPage: true }, '', location.pathname + location.search + '#interview');
    interviewRouteActive = true;
  }
  renderInterviewHistory();
  if (activeInterview) showInterviewView('active');
  else if ($('interviewResultsView').hidden === false) showInterviewView('results');
  else showInterviewView('setup');
  window.scrollTo(0, 0);
}

function leaveInterviewPage() {
  $('interviewPage').hidden = true;
  document.querySelector('.shell').hidden = false;
  document.body.classList.remove('interview-page-open');
  interviewRouteActive = false;
  if (location.hash === '#interview') history.replaceState(history.state, '', location.pathname + location.search);
  window.scrollTo(0, 0);
}

function requestInterviewBack() {
  if (activeInterview) {
    showInterviewExitPrompt();
    return;
  }
  if (interviewRouteActive) history.back();
  else leaveInterviewPage();
}

function showInterviewExitPrompt() {
  if (interviewExitPromptOpen) return;
  interviewExitPromptOpen = true;
  $('interviewExitDialog').showModal();
}

function closeInterviewExitPrompt() {
  interviewExitPromptOpen = false;
  $('interviewExitDialog').close();
}

function showInterviewView(view) {
  $('interviewSetupView').hidden = view !== 'setup';
  $('interviewActiveView').hidden = view !== 'active';
  $('interviewResultsView').hidden = view !== 'results';
}

function renderInterviewHistory() {
  $('interviewHistoryCount').textContent = interviewHistory.length + (interviewHistory.length === 1 ? ' session' : ' sessions');
  const recent = interviewHistory.slice(0, 8);
  $('interviewHistoryList').innerHTML = recent.length ? recent.map(session => {
    const date = new Date(session.endedAt).toLocaleString();
    const solved = session.questions.filter(question => question.status === 'solved').length;
    const skipped = session.questions.filter(question => question.status === 'skipped').length;
    return '<article class="interview-history-row"><div><strong>' + new Date(session.startedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) + ' · ' + session.durationMinutes + ' min</strong><small>' + session.difficultyLabel + ' · ' + session.questions.length + ' questions · ' + date + '</small></div><div class="interview-history-result"><strong>' + solved + '/' + session.questions.length + ' solved</strong><small>' + skipped + ' skipped · ' + session.outcome + '</small></div></article>';
  }).join('') : '<div class="interview-history-empty">Your completed mock interviews will appear here.</div>';
}

function renderInterviewQuestion() {
  if (!activeInterview) return;
  const question = activeInterview.questions[interviewQuestionIndex];
  if (!question) return;
  const problem = problems.find(item => item.id === question.problemId);
  if (!problem) return;
  $('interviewSessionMeta').textContent = activeInterview.difficultyLabel + ' · ' + activeInterview.questions.length + ' questions';
  $('interviewQuestionProgress').textContent = (interviewQuestionIndex + 1) + ' / ' + activeInterview.questions.length;
  $('interviewQuestionNumber').textContent = 'QUESTION ' + String(interviewQuestionIndex + 1).padStart(2,'0');
  $('interviewQuestionDifficulty').textContent = problem.difficulty;
  $('interviewQuestionDifficulty').className = 'difficulty ' + problem.difficulty.toLowerCase();
  $('interviewQuestionPattern').textContent = problem.pattern;
  $('interviewQuestionStatus').textContent = question.status === 'pending' ? 'Not reviewed' : question.status === 'solved' ? 'Solved' : 'Skipped';
  $('interviewQuestionStatus').className = 'interview-status ' + question.status;
  $('interviewProblemTitle').textContent = problem.name;
  $('interviewProblemDescription').textContent = 'Work through the problem independently. When you are ready, record whether you solved it or skipped it.';
  $('interviewLeetCodeLink').href = problem.url;
  $('interviewMarkSolvedBtn').textContent = question.status === 'solved' ? '✓ Solved · Undo' : '✓ Mark solved';
  $('interviewMarkSolvedBtn').classList.toggle('is-complete', question.status === 'solved');
  $('interviewSkipBtn').textContent = question.status === 'skipped' ? 'Skipped · Undo' : 'Skip question';
  $('interviewPreviousBtn').disabled = interviewQuestionIndex === 0;
  $('interviewNextBtn').disabled = interviewQuestionIndex === activeInterview.questions.length - 1;
  $('interviewQuestionList').innerHTML = activeInterview.questions.map((entry,index) => {
    const p = problems.find(item => item.id === entry.problemId);
    const label = entry.status === 'solved' ? '✓' : entry.status === 'skipped' ? '–' : String(index + 1).padStart(2,'0');
    return '<button type="button" class="interview-question-nav-item ' + (index === interviewQuestionIndex ? 'active' : '') + '" data-interview-index="' + index + '"><span>' + label + '</span><span><strong>' + (p ? p.name : 'Problem') + '</strong><small>' + (p ? p.difficulty + ' · ' + p.pattern : '') + '</small></span></button>';
  }).join('');
}

function updateInterviewClock() {
  if (!activeInterview) return;
  const remaining = Math.max(0, Math.ceil((activeInterview.endsAt - Date.now()) / 1000));
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  $('interviewClock').textContent = String(minutes).padStart(2,'0') + ':' + String(seconds).padStart(2,'0');
  $('interviewClock').classList.toggle('is-urgent', remaining <= 300);
  $('interviewClockHint').textContent = remaining <= 300 ? 'Five minutes or less. Prioritize your approach.' : 'The clock keeps running between questions.';
  if (remaining <= 0) finishInterview('time up');
}

function startInterviewTimer() {
  if (interviewTimer) clearInterval(interviewTimer);
  updateInterviewClock();
  if (!activeInterview) return;
  interviewTimer = setInterval(updateInterviewClock, 250);
}

function startInterview() {
  const durationMinutes = Number($('interviewDuration').value);
  const difficulty = $('interviewDifficulty').value;
  const questionCount = Number($('interviewQuestionCount').value);
  const pool = difficulty === 'mixed' ? [...problems] : problems.filter(problem => problem.difficulty === difficulty);
  if (!pool.length) return;
  const questions = shuffleInPlace([...pool]).slice(0, Math.min(questionCount, pool.length)).map(problem => ({ problemId: problem.id, status: 'pending' }));
  const difficultyLabel = difficulty === 'mixed' ? 'Mixed difficulty' : difficulty;
  const now = Date.now();
  activeInterview = { id: 'interview-' + now, startedAt: new Date(now).toISOString(), endsAt: now + durationMinutes * 60000, durationMinutes, difficulty, difficultyLabel, questions };
  interviewQuestionIndex = 0;
  saveActiveInterview();
  $('interviewResultsView').hidden = true;
  if (!interviewRouteActive) openInterviewPage(true);
  showInterviewView('active');
  renderInterviewQuestion();
  startInterviewTimer();
}

function finishInterview(outcome = 'completed') {
  if (!activeInterview) return;
  if (interviewTimer) clearInterval(interviewTimer);
  interviewTimer = null;
  const endedAt = new Date().toISOString();
  const session = {
    id: activeInterview.id,
    startedAt: activeInterview.startedAt,
    endedAt,
    durationMinutes: activeInterview.durationMinutes,
    elapsedSeconds: Math.min(activeInterview.durationMinutes * 60, Math.max(0, Math.floor((Date.now() - Date.parse(activeInterview.startedAt)) / 1000))),
    difficulty: activeInterview.difficulty,
    difficultyLabel: activeInterview.difficultyLabel,
    outcome,
    questions: activeInterview.questions.map(question => ({ ...question }))
  };
  interviewHistory.unshift(session);
  saveInterviewHistory();
  activeInterview = null;
  saveActiveInterview();
  const solved = session.questions.filter(question => question.status === 'solved').length;
  const skipped = session.questions.filter(question => question.status === 'skipped').length;
  const pending = session.questions.length - solved - skipped;
  $('interviewResultsTitle').textContent = outcome === 'time up' ? 'Time is up.' : outcome === 'ended' ? 'Interview ended.' : 'Interview complete.';
  $('interviewResultsSubtitle').textContent = 'Your session has been saved locally. Review your results below.';
  $('interviewResultsSummary').innerHTML = '<article><span>Questions solved</span><strong>' + solved + ' / ' + session.questions.length + '</strong></article><article><span>Skipped</span><strong>' + skipped + '</strong></article><article><span>Unreviewed</span><strong>' + pending + '</strong></article><article><span>Time used</span><strong>' + Math.floor(session.elapsedSeconds / 60) + 'm</strong></article>';
  $('interviewResultsQuestions').innerHTML = session.questions.map((question,index) => {
    const p = problems.find(problem => problem.id === question.problemId);
    return '<article class="interview-result-question"><span>' + String(index + 1).padStart(2,'0') + '</span><div><strong>' + (p ? p.name : 'Problem') + '</strong><small>' + (p ? p.difficulty + ' · ' + p.pattern : '') + '</small></div><b class="interview-result-' + question.status + '">' + (question.status === 'pending' ? 'Not reviewed' : question.status === 'solved' ? 'Solved' : 'Skipped') + '</b></article>';
  }).join('');
  renderInterviewHistory();
  showInterviewView('results');
}

function returnFromInterviewResults() {
  if (interviewRouteActive) history.back();
  else leaveInterviewPage();
}

function initializeInterviewMode() {
  $('interviewBackBtn').addEventListener('click', requestInterviewBack);
  $('startInterviewBtn').addEventListener('click', startInterview);
  $('interviewMarkSolvedBtn').addEventListener('click', () => {
    if (!activeInterview) return;
    const question = activeInterview.questions[interviewQuestionIndex];
    question.status = question.status === 'solved' ? 'pending' : 'solved';
    saveActiveInterview();
    renderInterviewQuestion();
  });
  $('interviewSkipBtn').addEventListener('click', () => {
    if (!activeInterview) return;
    const question = activeInterview.questions[interviewQuestionIndex];
    question.status = question.status === 'skipped' ? 'pending' : 'skipped';
    saveActiveInterview();
    renderInterviewQuestion();
  });
  $('interviewPreviousBtn').addEventListener('click', () => { if (interviewQuestionIndex > 0) { interviewQuestionIndex--; renderInterviewQuestion(); } });
  $('interviewNextBtn').addEventListener('click', () => { if (activeInterview && interviewQuestionIndex < activeInterview.questions.length - 1) { interviewQuestionIndex++; renderInterviewQuestion(); } });
  $('interviewQuestionList').addEventListener('click', event => {
    const button = event.target.closest('[data-interview-index]');
    if (button && activeInterview) { interviewQuestionIndex = Number(button.dataset.interviewIndex); renderInterviewQuestion(); }
  });
  $('interviewFinishBtn').addEventListener('click', () => {
    if (!activeInterview) return;
    if (confirm('End this interview and save your results?')) finishInterview('ended');
  });
  $('interviewReturnBtn').addEventListener('click', returnFromInterviewResults);
  $('interviewContinueBtn').addEventListener('click', closeInterviewExitPrompt);
  $('interviewEndAndExitBtn').addEventListener('click', () => {
    closeInterviewExitPrompt();
    finishInterview('ended');
    returnFromInterviewResults();
  });
  $('interviewExitDialog').addEventListener('cancel', event => {
    event.preventDefault();
    closeInterviewExitPrompt();
  });
  window.addEventListener('popstate', () => {
    if (activeInterview) {
      history.pushState({ dsaInterviewPage: true }, '', location.pathname + location.search + '#interview');
      interviewRouteActive = true;
      showInterviewExitPrompt();
    } else if (interviewRouteActive) {
      leaveInterviewPage();
    }
  });
  window.addEventListener('beforeunload', event => {
    if (!activeInterview) return;
    event.preventDefault();
    event.returnValue = '';
  });
  window.addEventListener('dsa:open-interview', () => {
    $('interviewResultsView').hidden = true;
    openInterviewPage(true);
  });
  const savedActive = readJSON(INTERVIEW_ACTIVE_KEY, null);
  if (savedActive && Array.isArray(savedActive.questions) && savedActive.questions.length && Number.isFinite(savedActive.endsAt) && savedActive.endsAt > Date.now() && savedActive.questions.every(question => problems.some(problem => problem.id === question.problemId))) {
    activeInterview = savedActive;
    interviewQuestionIndex = 0;
    openInterviewPage(true);
    showInterviewView('active');
    renderInterviewQuestion();
    startInterviewTimer();
  } else if (savedActive) {
    localStorage.removeItem(INTERVIEW_ACTIVE_KEY);
  }
  renderInterviewHistory();
}

$('skillGapBackBtn').addEventListener('click', () => {
  if (skillGapRouteActive) history.back();
  else leaveSkillGapPage();
});
window.addEventListener('dsa:open-skill-gap', () => openSkillGapPage(true));
window.addEventListener('popstate', () => {
  if (skillGapRouteActive && location.hash !== '#skill-gap') leaveSkillGapPage();
  else if (!skillGapRouteActive && location.hash === '#skill-gap') openSkillGapPage(false);
});
renderSkillGapAnalyzer();

initializePatternPlaybook();
initializeProgressBackup();
initializeFocusSessions();
initializePracticeMode();
initializeInterviewMode();
$('masteryReviewFilter').addEventListener('change', renderMasteryTracker);
renderMasteryTracker();
renderDailyChallenge();
renderSavedProblems();
renderStats();
renderPatterns();
renderProblems();
renderDailyReview();
renderActivityHeatmap();
renderAnalytics();
renderWeeklyGoal();
renderRevisionQueue();
renderProblemJournal();
