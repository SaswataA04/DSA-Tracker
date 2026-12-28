/* Problem list, filters, mastery and problem interactions. Keep this as a classic script: shared state is intentionally global across ordered files. */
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
  const list = problems.filter(problem =>
    catalogueView === 'structure'
      ? (!selectedStructure || problem.dataStructures.includes(selectedStructure))
      : (!selectedPattern || problem.pattern === selectedPattern)
  );
  const selectedLabel = catalogueView === 'structure' ? selectedStructure : selectedPattern;
  $('problemTitle').textContent = selectedLabel || 'Start with the essentials';
  $('problemSubtitle').textContent = selectedLabel
    ? (catalogueView === 'structure' ? 'Problems involving this data structure. A problem may appear in multiple structure groups.' : 'Practice problems mapped to this pattern.')
    : (catalogueView === 'structure' ? 'The full data-structure-wise catalogue. Select a structure to narrow the list.' : 'The full pattern-wise catalogue. Select a pattern to narrow the list.');
  $('problemCount').textContent = `${list.length} problems`;
  const bulkButton = $('bulkCompleteBtn');
  const allGroupProblemsDone = list.length > 0 && list.every(problem => completed.has(problem.id));
  bulkButton.hidden = !selectedLabel || list.length === 0;
  bulkButton.textContent = allGroupProblemsDone ? 'Mark all as undone' : 'Mark all as done';
  bulkButton.setAttribute('aria-label', `${allGroupProblemsDone ? 'Mark all' : 'Mark all'} ${allGroupProblemsDone ? 'as undone' : 'as done'} in ${selectedLabel || 'this group'}`);
  $('problemBody').innerHTML = list.map(problem => `
    <tr>
      <td><input class="check" type="checkbox" ${completed.has(problem.id) ? 'checked' : ''} aria-label="Mark ${problem.name} complete" onchange="toggleProblem('${problem.id}')"></td>
      <td><a class="pname problem-title-link" href="${problem.url}" target="_blank" rel="noreferrer" style="${completed.has(problem.id) ? 'text-decoration:line-through;color:#778091' : ''}">${problem.name} ↗</a><span class="sub">Open problem on LeetCode · use Notes to save your approach</span></td>
      <td><span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span></td>
      <td>${problem.pattern}</td>
      <td>${problem.dataStructures.join(', ')}</td>
      <td><a class="ext" aria-label="Solve ${problem.name} on LeetCode" href="${problem.url}" target="_blank" rel="noreferrer">Solve ↗</a></td>
      <td>${completed.has(problem.id) ? (revisionSchedule[problem.id] ? '<span class="revision-added">In queue</span>' : `<button class="revision-add" aria-label="Add ${problem.name} to revision queue" type="button" onclick="addToRevision('${problem.id}')">+ Add</button>`) : '<span class="revision-muted">Complete first</span>'}</td>
      <td><button class="journal-edit" aria-label="${problemNotes[problem.id] ? 'Edit' : 'Add'} notes for ${problem.name}" type="button" onclick="openProblemNotes('${problem.id}')">${problemNotes[problem.id] ? 'Edit note' : '+ Notes'}</button></td>
      <td><button class="saved-toggle ${savedProblems.includes(problem.id) ? 'is-saved' : ''}" aria-label="${savedProblems.includes(problem.id) ? 'Remove' : 'Add'} ${problem.name} ${savedProblems.includes(problem.id) ? 'from' : 'to'} saved problems" type="button" onclick="toggleSavedProblem('${problem.id}')">${savedProblems.includes(problem.id) ? '★ Saved' : '☆ Save'}</button></td>
      <td><select class="mastery-select mastery-${(masteryRatings[problem.id] || 'none').toLowerCase()}" aria-label="Mastery for ${problem.name}" onchange="setProblemMastery('${problem.id}', this.value)"><option value="none" ${!masteryRatings[problem.id] ? 'selected' : ''}>Rate…</option><option value="Learning" ${masteryRatings[problem.id] === 'Learning' ? 'selected' : ''}>Learning</option><option value="Comfortable" ${masteryRatings[problem.id] === 'Comfortable' ? 'selected' : ''}>Comfortable</option><option value="Mastered" ${masteryRatings[problem.id] === 'Mastered' ? 'selected' : ''}>Mastered</option></select></td>
    </tr>`).join('') || '<tr><td colspan="10" class="empty">No problems found.</td></tr>';
}

function scrollToProblemResults() {
  const target = $('problemsSection');
  if (!target || !problems.length) return;

  // Wait until the filtered table has painted, then position its heading clearly.
  window.requestAnimationFrame(() => {
    const rect = target.getBoundingClientRect();
    const breathingRoom = Math.max(18, Math.min(48, window.innerHeight * 0.045));
    const top = Math.max(0, window.scrollY + rect.top - breathingRoom);
    const reducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.scrollTo({
      top,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  });
}

function selectPattern(index) {
  selectedPattern = selectedPattern === patterns[index][0] ? '' : patterns[index][0];
  renderPatterns();
  renderProblems();
  scrollToProblemResults();
}

function toggleAllVisibleProblems() {
  const list = problems.filter(problem =>
    catalogueView === 'structure'
      ? (!selectedStructure || problem.dataStructures.includes(selectedStructure))
      : (!selectedPattern || problem.pattern === selectedPattern)
  );
  if (!list.length) return;

  const markAsDone = !list.every(problem => completed.has(problem.id));
  for (const problem of list) {
    const wasCompleted = completed.has(problem.id);
    if (markAsDone && !wasCompleted) {
      completed.add(problem.id);
      recordProblemActivity(problem.id, true);
    } else if (!markAsDone && wasCompleted) {
      completed.delete(problem.id);
      recordProblemActivity(problem.id, false);
    }
  }

  save();
  renderPatterns();
  renderProblems();
  renderDailyReview();
  renderActivityHeatmap();
  renderSavedProblems();
  renderDailyChallenge();
  if (window.renderLearningCockpit) window.renderLearningCockpit();
  $('toast').textContent = markAsDone
    ? `Marked ${list.length} problems as done`
    : `Marked ${list.length} problems as undone`;
  $('toast').classList.add('show');
  setTimeout(() => $('toast').classList.remove('show'), 1300);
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
  if (window.renderLearningCockpit) window.renderLearningCockpit();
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
$('levelFilter').addEventListener('change', renderPatterns);
$('progressFilter').addEventListener('change', renderPatterns);
$('tabs').addEventListener('click', event => {
  const button = event.target.closest('button[data-tab]');
  if (!button) return;
  activeTab = button.dataset.tab;
  document.querySelectorAll('.tab').forEach(tab => {
    const selected = tab === button;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-pressed', String(selected));
  });
  renderPatterns();
});
$('bulkCompleteBtn').onclick = toggleAllVisibleProblems;
$('showProblemsBtn').onclick = scrollToProblemResults;
$('continueBtn').onclick = () => {
  const nextProblem = problems.find(problem => !completed.has(problem.id));
  if (nextProblem) {
    selectedPattern = nextProblem.pattern;
    renderPatterns();
    renderProblems();
    scrollToProblemResults();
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
    window.dispatchEvent(new Event('dsa:reset-progress'));
  }
};
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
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
