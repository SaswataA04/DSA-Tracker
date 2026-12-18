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
