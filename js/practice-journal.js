/* Practice mode and problem journal. Keep this as a classic script: shared state is intentionally global across ordered files. */
function savePracticeHistory() {
  practiceHistory = practiceHistory.slice(-50);
  localStorage.setItem(PRACTICE_HISTORY_KEY, JSON.stringify(practiceHistory));
}

function initializePracticeMode() {
  $('practicePattern').innerHTML = '<option value="all">Any pattern</option>' +
    patterns.map(pattern => `<option value="${pattern[0]}">${pattern[0]}</option>`).join('');
  $('journalPatternFilter').innerHTML = '<option value="all">All patterns</option>' +
    patterns.map(pattern => `<option value="${escapeJournalHtml(pattern[0])}">${escapeJournalHtml(pattern[0])}</option>`).join('');
  $('journalSearch').addEventListener('input', renderProblemJournal);
  $('journalPatternFilter').addEventListener('change', renderProblemJournal);
  $('exportJournalBtn').addEventListener('click', exportProblemJournal);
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

function escapeJournalHtml(value) {
  return String(value || '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function journalEntries() {
  return Object.entries(problemNotes).filter(([id, note]) =>
    problems.some(problem => problem.id === id) && note &&
    [note.approach, note.complexity, note.mistakes].some(value => String(value || '').trim())
  ).map(([id, note]) => ({ problem: problems.find(problem => problem.id === id), note }))
    .sort((a, b) => String(b.note.updatedAt || '').localeCompare(String(a.note.updatedAt || '')));
}

function renderProblemJournal() {
  const entries = journalEntries();
  const query = $('journalSearch').value.trim().toLocaleLowerCase();
  const pattern = $('journalPatternFilter').value;
  const filtered = entries.filter(({ problem, note }) => {
    if (pattern !== 'all' && problem.pattern !== pattern) return false;
    if (!query) return true;
    return [problem.name, problem.pattern, note.approach, note.complexity, note.mistakes]
      .some(value => String(value || '').toLocaleLowerCase().includes(query));
  });
  $('journalCount').textContent = `${entries.length} note${entries.length === 1 ? '' : 's'} saved`;
  $('exportJournalBtn').disabled = entries.length === 0;
  if (!entries.length) {
    $('journalSummary').textContent = 'Open any problem’s Notes button to record what you learned. Your notes stay on this device.';
    return;
  }
  if (!filtered.length) {
    $('journalSummary').innerHTML = '<div class="journal-empty">No notes match this search. Try another keyword or pattern.</div>';
    return;
  }
  $('journalSummary').innerHTML = `<div class="journal-latest-label">SHOWING ${filtered.length} OF ${entries.length} SAVED NOTES</div>${filtered.map(({ problem, note }) => {
    const date = note.updatedAt && !Number.isNaN(Date.parse(note.updatedAt))
      ? new Date(note.updatedAt).toLocaleDateString() : 'Date unavailable';
    const preview = [
      note.approach ? '<div><b>Approach</b><p>' + escapeJournalHtml(note.approach).replace(/\n/g, '<br>') + '</p></div>' : '',
      note.complexity ? '<div><b>Complexity</b><p>' + escapeJournalHtml(note.complexity).replace(/\n/g, '<br>') + '</p></div>' : '',
      note.mistakes ? '<div><b>Key learnings</b><p>' + escapeJournalHtml(note.mistakes).replace(/\n/g, '<br>') + '</p></div>' : ''
    ].filter(Boolean).join('');
    return `<article class="journal-entry">
      <div class="journal-entry-head"><div><strong>${escapeJournalHtml(problem.name)}</strong><small>${escapeJournalHtml(problem.pattern)} · ${problem.difficulty} · Updated ${date}</small></div><button class="journal-edit" type="button" onclick="openProblemNotes('${problem.id}')">Edit note ↗</button></div>
      <div class="journal-entry-preview">${preview}</div>
    </article>`;
  }).join('')}`;
}

function exportProblemJournal() {
  const entries = journalEntries();
  if (!entries.length) return;
  const markdown = [
    '# DSA Problem Journal',
    '',
    `Exported: ${new Date().toLocaleString()}`,
    `Saved notes: ${entries.length}`,
    '',
    ...entries.flatMap(({ problem, note }) => [
      `## ${problem.name}`,
      `**Pattern:** ${problem.pattern}  `,
      `**Difficulty:** ${problem.difficulty}  `,
      `**Updated:** ${note.updatedAt || 'Unknown'}`,
      '',
      ...(note.approach ? ['### Approach / intuition', '', note.approach, ''] : []),
      ...(note.complexity ? ['### Time & space complexity', '', note.complexity, ''] : []),
      ...(note.mistakes ? ['### Mistakes / key learnings', '', note.mistakes, ''] : []),
      '---',
      ''
    ])
  ].join('\n');
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `dsa-problem-journal-${localDateKey()}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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

