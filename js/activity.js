/* Activity heatmap, daily review, weekly goals and revision queue. Keep this as a classic script: shared state is intentionally global across ordered files. */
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
  const currentIndex = Math.max(0, intervals.indexOf(Number(item.interval)));
  let index = currentIndex;
  if (rating === 'again') index = 0;
  else if (rating === 'hard') index = Math.max(0, currentIndex - 1);
  else if (rating === 'good') index = Math.min(intervals.length - 1, currentIndex + 1);
  else index = Math.min(intervals.length - 1, currentIndex + 2);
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
  if (window.renderLearningCockpit) window.renderLearningCockpit();
}

function renderRevisionQueue() {
  const entries = Object.entries(revisionSchedule)
    .map(([id, data]) => ({ id, data, problem: problems.find(problem => problem.id === id) }))
    .filter(item => item.problem && item.data && /^\d{4}-\d{2}-\d{2}$/.test(item.data.due || ''));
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


/* Guided revision session: a temporary, focused pass through the current due queue. */
let activeRevisionSession = null;

function startRevisionSession() {
  const today = localDateKey();
  const ids = Object.entries(revisionSchedule)
    .filter(([id, item]) => problems.some(problem => problem.id === id) && item && typeof item.due === 'string' && item.due.length === 10 && item.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
  const panel = $('revisionSessionPanel');
  if (!ids.length) {
    panel.hidden = false;
    panel.innerHTML = '<div class="revision-empty">You have no problems due right now. Add a completed problem to your queue or come back when a review is due.</div>';
    return;
  }
  activeRevisionSession = { ids, index: 0, reviewed: 0, skipped: 0 };
  $('revisionList').hidden = true;
  renderRevisionSession();
}

function renderRevisionSession() {
  const panel = $('revisionSessionPanel');
  panel.hidden = false;
  if (!activeRevisionSession) return;
  const session = activeRevisionSession;
  if (session.index >= session.ids.length) {
    panel.innerHTML = `
      <div class="revision-session-complete">
        <span class="eyebrow">SESSION COMPLETE</span>
        <h3>Review pass finished.</h3>
        <p>You reviewed <strong>${session.reviewed}</strong> problem${session.reviewed === 1 ? '' : 's'} and skipped <strong>${session.skipped}</strong> of ${session.ids.length} due items.</p>
        <button class="btn primary" type="button" onclick="endRevisionSession()">Back to revision queue</button>
      </div>`;
    return;
  }
  const id = session.ids[session.index];
  const problem = problems.find(item => item.id === id);
  const data = revisionSchedule[id];
  if (!problem || !data) {
    session.index++;
    renderRevisionSession();
    return;
  }
  const position = session.index + 1;
  const percent = Math.round((session.index / session.ids.length) * 100);
  panel.innerHTML = `
    <div class="revision-session-top"><span class="eyebrow">GUIDED REVIEW · ${position} OF ${session.ids.length}</span><span>${percent}% queued</span></div>
    <div class="revision-session-track"><span style="width:${percent}%"></span></div>
    <article class="revision-session-problem">
      <div class="revision-session-meta"><span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span><span>${problem.pattern}</span><span>${data.reviews || 0} prior reviews</span></div>
      <h3>${problem.name}</h3>
      <p>Try to recall the key insight and approach before opening the problem. Then rate how confidently you could solve it again.</p>
      <a class="btn" href="${problem.url}" target="_blank" rel="noreferrer">Open problem ↗</a>
    </article>
    <div class="revision-session-rating"><strong>How well did you remember it?</strong><div class="revision-actions">
      <button type="button" onclick="rateRevisionSessionProblem('again')">Again</button>
      <button type="button" onclick="rateRevisionSessionProblem('hard')">Hard</button>
      <button type="button" onclick="rateRevisionSessionProblem('good')">Good</button>
      <button type="button" onclick="rateRevisionSessionProblem('easy')">Easy</button>
      <button type="button" onclick="skipRevisionSessionProblem()">Skip</button>
    </div></div>`;
}

function rateRevisionSessionProblem(rating) {
  if (!activeRevisionSession || activeRevisionSession.index >= activeRevisionSession.ids.length) return;
  const id = activeRevisionSession.ids[activeRevisionSession.index];
  reviewRevision(id, rating);
  activeRevisionSession.reviewed++;
  activeRevisionSession.index++;
  renderRevisionSession();
}

function skipRevisionSessionProblem() {
  if (!activeRevisionSession) return;
  activeRevisionSession.skipped++;
  activeRevisionSession.index++;
  renderRevisionSession();
}

function endRevisionSession() {
  activeRevisionSession = null;
  $('revisionSessionPanel').hidden = true;
  $('revisionList').hidden = false;
  renderRevisionQueue();
}
