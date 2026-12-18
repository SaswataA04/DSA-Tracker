/* Practice mode and problem journal. Keep this as a classic script: shared state is intentionally global across ordered files. */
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

