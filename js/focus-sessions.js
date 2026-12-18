/* Focus timer and focus-session history. Keep this as a classic script: shared state is intentionally global across ordered files. */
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

