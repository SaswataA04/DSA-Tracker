/* Dashboard analytics, daily challenge, saved problems and mastery. Keep this as a classic script: shared state is intentionally global across ordered files. */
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
  $('weeklyTrend').setAttribute('aria-label', `Weekly problem completions: ${weekly.map(item => `${item.label}: ${item.count}`).join('; ')}.`);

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
  $('monthlyTrend').setAttribute('aria-label', `Monthly problem completions: ${monthly.map(item => `${item.label}: ${item.count}`).join('; ')}.`);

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
            <input type="checkbox" aria-label="Mark ${problem.name} as reviewed today" ${isReviewed ? 'checked' : ''} onchange="toggleDailyReview('${problem.id}')">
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
  const level = $('levelFilter').value;
  const progress = $('progressFilter').value;
  if (catalogueView === 'structure') {
    const list = dataStructureGroups.map(([name, description], index) => {
      const qs = problems.filter(problem => problem.dataStructures.includes(name));
      const done = qs.filter(problem => completed.has(problem.id)).length;
      return { name, description, index, qs, done };
    }).filter(({ qs, done }) =>
      qs.length &&
      (level === 'all' || qs.some(problem => {
        const pattern = patterns.find(item => item[0] === problem.pattern);
        return pattern && pattern[2] === level;
      })) &&
      (activeTab === 'all' || (activeTab === 'done' && done === qs.length) ||
        (['Beginner','Intermediate','Advanced'].includes(activeTab) && qs.some(problem => patterns.find(item => item[0] === problem.pattern)?.[2] === activeTab))) &&
      (progress === 'all' || (progress === 'todo' && done === 0) ||
        (progress === 'started' && done > 0 && done < qs.length) ||
        (progress === 'done' && done === qs.length))
    );
    $('patternCount').textContent = `${list.length} data structures`;
    $('patternGrid').innerHTML = list.map(({name,description,index,qs,done}) => {
      const visible = qs.filter(problem => level === 'all' || patterns.find(item => item[0] === problem.pattern)?.[2] === level);
      const visibleDone = visible.filter(problem => completed.has(problem.id)).length;
      return `
      <button class="pattern ${selectedStructure === name ? 'selected' : ''}" data-structure="${name}" aria-pressed="${selectedStructure === name}" onclick="selectStructure(${index})">
        <div class="pattern-top"><div style="display:flex;gap:10px;min-width:0"><div class="pattern-number">${String(index + 1).padStart(2, '0')}</div><div><h3>${name}</h3><div class="desc">${description}</div></div></div><span class="tag">Data structure</span></div>
        <div class="pattern-bottom"><span>${visibleDone}/${visible.length} solved</span><span>${visible.length ? Math.round(visibleDone / visible.length * 100) : 0}%</span></div>
        <div class="mini-progress"><span style="width:${visible.length ? visibleDone / visible.length * 100 : 0}%"></span></div>
      </button>`;
    }).join('') || '<div class="empty">No data structures match your filters.</div>';
    return;
  }
  const list = patterns.map((pattern, index) => ({
    p: pattern, i: index,
    qs: problems.filter(problem => problem.pattern === pattern[0]),
    done: problems.filter(problem => problem.pattern === pattern[0] && completed.has(problem.id)).length
  })).filter(({ p, qs, done }) =>
    (level === 'all' || p[2] === level) &&
    (activeTab === 'all' || activeTab === p[2] || (activeTab === 'done' && qs.length > 0 && done === qs.length)) &&
    (progress === 'all' || (progress === 'todo' && done === 0) ||
      (progress === 'started' && done > 0 && done < qs.length) ||
      (progress === 'done' && qs.length > 0 && done === qs.length))
  );
  $('patternCount').textContent = `${list.length} patterns`;
  $('patternGrid').innerHTML = list.map(({ p, i, qs, done }) => `
    <button class="pattern ${selectedPattern === p[0] ? 'selected' : ''}" data-pattern="${p[0].replaceAll('&amp;', '&')}" aria-pressed="${selectedPattern === p[0]}" onclick="selectPattern(${i})">
      <div class="pattern-top"><div style="display:flex;gap:10px;min-width:0"><div class="pattern-number">${String(i + 1).padStart(2, '0')}</div><div><h3>${p[0]}</h3><div class="desc">${p[1]}</div></div></div><span class="tag">${p[2]}</span></div>
      <div class="pattern-bottom"><span>${qs.length ? `${done}/${qs.length} solved` : 'Curated pattern'}</span><span>${qs.length ? Math.round(done / qs.length * 100) : 0}%</span></div>
      <div class="mini-progress"><span style="width:${qs.length ? done / qs.length * 100 : 0}%"></span></div>
    </button>`).join('') || '<div class="empty">No patterns match your filters.</div>';
}

function setCatalogueView(view) {
  catalogueView = view === 'structure' ? 'structure' : 'pattern';
  selectedPattern = '';
  selectedStructure = '';
  $('cataloguePatternView').classList.toggle('is-active', catalogueView === 'pattern');
  $('catalogueStructureView').classList.toggle('is-active', catalogueView === 'structure');
  $('cataloguePatternView').setAttribute('aria-pressed', String(catalogueView === 'pattern'));
  $('catalogueStructureView').setAttribute('aria-pressed', String(catalogueView === 'structure'));
  $('tabs').setAttribute('aria-label', catalogueView === 'pattern' ? 'Pattern category filters' : 'Data structure filters');
  $('tabs').querySelector('[data-tab="all"]').textContent = catalogueView === 'pattern' ? 'All patterns' : 'All structures';
  renderPatterns();
  renderProblems();
}

$('cataloguePatternView').addEventListener('click', () => setCatalogueView('pattern'));
$('catalogueStructureView').addEventListener('click', () => setCatalogueView('structure'));

function selectStructure(index) {
  const name = dataStructureGroups[index]?.[0];
  if (!name) return;
  selectedStructure = selectedStructure === name ? '' : name;
  renderPatterns();
  renderProblems();
  scrollToProblemResults();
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
      <div class="saved-item-actions"><button type="button" aria-label="${completed.has(problem.id) ? 'Undo solved status for' : 'Mark'} ${problem.name} ${completed.has(problem.id) ? '' : 'as solved'}" onclick="toggleProblem('${problem.id}')">${completed.has(problem.id) ? 'Solved ✓' : 'Mark done'}</button><button type="button" class="saved-remove" onclick="toggleSavedProblem('${problem.id}')" aria-label="Remove ${problem.name} from saved problems">Remove</button></div>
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
  if (window.renderLearningCockpit) window.renderLearningCockpit();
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
    <div class="daily-challenge-actions"><a class="btn primary" href="${challenge.url}" target="_blank" rel="noreferrer">Solve on LeetCode ↗</a><button class="btn ${done ? '' : 'primary'}" type="button" aria-label="${done ? 'Undo solved status for' : 'Mark'} ${challenge.name} ${done ? '' : 'as solved'}" onclick="toggleProblem('${challenge.id}')">${done ? '✓ Completed · Undo' : 'Mark as solved'}</button></div>`;
  const history = Object.entries(dailyChallenges).filter(([date]) => date !== today).sort(([a], [b]) => b.localeCompare(a)).slice(0, 6);
  $('dailyChallengeHistory').innerHTML = history.length ? history.map(([date, id]) => {
    const problem = problems.find(item => item.id === id);
    return problem ? `<div class="daily-history-item"><span><strong>${new Date(date + 'T12:00:00').toLocaleDateString(undefined, {weekday:'short',month:'short',day:'numeric'})}</strong><small>${problem.name} · ${problem.difficulty}</small></span><span class="daily-history-status">${completed.has(id) ? 'Completed' : 'Not completed'}</span></div>` : '';
  }).join('') : '<div class="daily-history-empty">Your previous daily challenges will appear here.</div>';
}


/* Skill gap analyzer: derived entirely from the existing catalogue and local progress. */
