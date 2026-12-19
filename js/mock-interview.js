/* Mock interview workflow and application startup. Keep this as a classic script: shared state is intentionally global across ordered files. */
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
  interviewRouteActive = true;
  if (pushRoute) {
    history.pushState({ dsaInterviewPage: true }, '', location.pathname + location.search + '#interview');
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
  if (view === 'results') $('interviewResultsTitle').focus();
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
  $('interviewMarkSolvedBtn').setAttribute('aria-pressed', String(question.status === 'solved'));
  $('interviewMarkSolvedBtn').classList.toggle('is-complete', question.status === 'solved');
  $('interviewSkipBtn').textContent = question.status === 'skipped' ? 'Skipped · Undo' : 'Skip question';
  $('interviewSkipBtn').setAttribute('aria-pressed', String(question.status === 'skipped'));
  $('interviewPreviousBtn').disabled = interviewQuestionIndex === 0;
  $('interviewNextBtn').disabled = interviewQuestionIndex === activeInterview.questions.length - 1;
  $('interviewQuestionList').innerHTML = activeInterview.questions.map((entry,index) => {
    const p = problems.find(item => item.id === entry.problemId);
    const label = entry.status === 'solved' ? '✓' : entry.status === 'skipped' ? '–' : String(index + 1).padStart(2,'0');
    return '<button type="button" class="interview-question-nav-item ' + (index === interviewQuestionIndex ? 'active' : '') + '" data-interview-index="' + index + '"' + (index === interviewQuestionIndex ? ' aria-current="step"' : '') + ' aria-label="Question ' + (index + 1) + ': ' + (p ? p.name : 'Problem') + ', ' + (entry.status === 'pending' ? 'not reviewed' : entry.status) + '">' + '<span>' + label + '</span><span><strong>' + (p ? p.name : 'Problem') + '</strong><small>' + (p ? p.difficulty + ' · ' + p.pattern : '') + '</small></span></button>';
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
  window.dispatchEvent(new Event('dsa:interview-finished'));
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
    } else if (interviewRouteActive && location.hash !== '#interview') {
      leaveInterviewPage();
    } else if (!interviewRouteActive && location.hash === '#interview') {
      openInterviewPage(false);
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
    openInterviewPage(location.hash !== '#interview');
    showInterviewView('active');
    renderInterviewQuestion();
    startInterviewTimer();
  } else if (savedActive) {
    localStorage.removeItem(INTERVIEW_ACTIVE_KEY);
  }
  if (!activeInterview && location.hash === '#interview') openInterviewPage(false);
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
if (location.hash === '#skill-gap') openSkillGapPage(false);
else renderSkillGapAnalyzer();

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
