/* Progress backup and restore. Keep this as a classic script: shared state is intentionally global across ordered files. */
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
  dailyChallenges: DAILY_CHALLENGES_KEY,
  studyPlan: 'dsa-tracker-study-plan-v1',
  flashcardReviews: 'dsa-tracker-flashcards-v1',
  interviewRubric: 'dsa-tracker-interview-rubric-v1',
  companyTracks: 'dsa-tracker-company-tracks-v1',
  contestLog: 'dsa-tracker-contest-log-v1',
  snippetVault: 'dsa-tracker-snippet-vault-v1',
  competitiveRounds: 'dsa-tracker-competitive-training-v1',
  competitiveRubric: 'dsa-tracker-competitive-rubric-v1'
};

function createProgressBackup() {
  const data = {};
  for (const [name, key] of Object.entries(BACKUP_KEYS)) {
    const raw = localStorage.getItem(key);
    if (name === 'weeklyGoal') data[name] = raw;
    else {
      try { data[name] = raw === null ? (name === 'completed' || name === 'focusSessions' || name === 'practiceHistory' || name === 'studyPlan' || name === 'contestLog' || name === 'snippetVault' || name === 'competitiveRounds' ? [] : {}) : JSON.parse(raw); }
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
  if (data.studyPlan !== undefined && (!Array.isArray(data.studyPlan) || data.studyPlan.some(task =>
    !task || typeof task !== 'object' || typeof task.id !== 'string' ||
    typeof task.title !== 'string' || !task.title.trim() || task.title.length > 100 ||
    !/^\d{4}-\d{2}-\d{2}$/.test(task.date || '') ||
    (task.pattern && !patterns.some(pattern => pattern[0] === task.pattern)) ||
    typeof task.done !== 'boolean'
  ))) throw new Error('The backup contains an invalid study plan.');
  if (data.flashcardReviews !== undefined && (!data.flashcardReviews || typeof data.flashcardReviews !== 'object' || Array.isArray(data.flashcardReviews) ||
      Object.entries(data.flashcardReviews).some(([id, item]) => !/^pattern-(?:[0-9]|[1-3][0-9]|40)$/.test(id) ||
        !item || typeof item !== 'object' || !['again', 'hard', 'good', 'easy'].includes(item.rating) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(item.nextReview || '')))) throw new Error('The backup contains invalid flashcard review data.');
  if (data.interviewRubric !== undefined && (!data.interviewRubric || typeof data.interviewRubric !== 'object' || Array.isArray(data.interviewRubric) ||
      Object.values(data.interviewRubric).some(scores => !scores || typeof scores !== 'object' || Array.isArray(scores) ||
        Object.entries(scores).some(([key, score]) => !['approach', 'correctness', 'complexity', 'communication'].includes(key) || !Number.isInteger(score) || score < 1 || score > 5)))) throw new Error('The backup contains invalid interview self-assessments.');

  if (data.companyTracks !== undefined) {
    const tracks = ['Amazon','Google','Microsoft','Meta','Atlassian'];
    if (!data.companyTracks || typeof data.companyTracks !== 'object' || Array.isArray(data.companyTracks)) {
      throw new Error('The backup contains invalid company preparation progress.');
    }
    for (const [company, indices] of Object.entries(data.companyTracks)) {
      if (!tracks.includes(company) || !Array.isArray(indices) ||
          indices.some(index => !Number.isInteger(index) || index < 0 || index > 7)) {
        throw new Error('The backup contains invalid company preparation progress.');
      }
    }
  }
  if (data.contestLog !== undefined) {
    if (!Array.isArray(data.contestLog)) throw new Error('The backup contains invalid contest history.');
    for (const item of data.contestLog) {
      const invalid = !item || typeof item !== 'object' || typeof item.id !== 'string' ||
        !['LeetCode','Codeforces','CodeChef','AtCoder','Other'].includes(item.platform) ||
        typeof item.name !== 'string' || !item.name.trim() || item.name.length > 80 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(item.date || '') ||
        !Number.isInteger(item.solved) || item.solved < 0 || item.solved > 20 ||
        (item.before !== null && (!Number.isInteger(item.before) || item.before < 0 || item.before > 100000)) ||
        (item.after !== null && (!Number.isInteger(item.after) || item.after < 0 || item.after > 100000)) ||
        (item.notes !== undefined && (typeof item.notes !== 'string' || item.notes.length > 600));
      if (invalid) throw new Error('The backup contains invalid contest history.');
    }
  }
  if (data.snippetVault !== undefined) {
    if (!Array.isArray(data.snippetVault) || data.snippetVault.length > 500) {
      throw new Error('The backup contains an invalid code template vault.');
    }
    for (const item of data.snippetVault) {
      const invalid = !item || typeof item !== 'object' || typeof item.id !== 'string' ||
        typeof item.title !== 'string' || !item.title.trim() || item.title.length > 70 ||
        !['C++','Java','Python','JavaScript','Other'].includes(item.language) ||
        typeof item.tags !== 'string' || item.tags.length > 100 ||
        typeof item.code !== 'string' || !item.code.trim() || item.code.length > 12000;
      if (invalid) throw new Error('The backup contains an invalid code template vault.');
    }
  }

  if (data.competitiveRounds !== undefined) {
    if (!Array.isArray(data.competitiveRounds) || data.competitiveRounds.length > 1000) {
      throw new Error('The backup contains invalid competitive training rounds.');
    }
    for (const round of data.competitiveRounds) {
      const invalidRound = !round || typeof round !== 'object' || typeof round.id !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(round.date || '') ||
        !Number.isInteger(round.duration) || round.duration < 1 || round.duration > 180 ||
        !Array.isArray(round.questions) || round.questions.length < 1 || round.questions.length > 10 ||
        !Number.isInteger(round.solved) || round.solved < 0 || round.solved > round.questions.length ||
        !Number.isInteger(round.points) || round.points < 0 || round.points > round.questions.length * 100 ||
        !Number.isInteger(round.delta) || round.delta < -32 || round.delta > 32 ||
        round.questions.some(q => !q || typeof q.name !== 'string' || !q.name.trim() || q.name.length > 180 ||
          typeof q.pattern !== 'string' || !patterns.some(p => p[0] === q.pattern) ||
          !['Easy','Medium','Hard'].includes(q.difficulty) || !['solved','unsolved','skipped','pending'].includes(q.result));
      if (invalidRound) throw new Error('The backup contains invalid competitive training rounds.');
    }
  }
  if (data.competitiveRubric !== undefined && (!data.competitiveRubric || typeof data.competitiveRubric !== 'object' || Array.isArray(data.competitiveRubric) ||
      Object.entries(data.competitiveRubric).some(([key, value]) => !['problemSolving','communication','testing','complexity'].includes(key) || !Number.isInteger(value) || value < 1 || value > 5))) throw new Error('The backup contains an invalid competitive readiness rubric.');
  if (data.weeklyGoal !== null && data.weeklyGoal !== undefined &&
      (!/^\d+$/.test(String(data.weeklyGoal)) || Number(data.weeklyGoal) < 1 || Number(data.weeklyGoal) > 200)) throw new Error('The backup contains an invalid weekly goal.');
  return {
    completed: data.completed.length, activityDays: Object.keys(data.activityHistory).length,
    revisionItems: Object.keys(data.revisionSchedule).length, journalNotes: Object.keys(data.problemNotes).length,
    focusSessions: data.focusSessions.length, practicePicks: (data.practiceHistory || []).length, savedProblems: (data.savedProblems || []).length, plannedTasks: (data.studyPlan || []).length, contests: (data.contestLog || []).length, codeTemplates: (data.snippetVault || []).length, competitiveRounds: (data.competitiveRounds || []).length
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
    <p>${summary.completed} completed problems · ${summary.activityDays} activity days · ${summary.revisionItems} revision items · ${summary.journalNotes} journal notes · ${summary.focusSessions} focus sessions · ${summary.plannedTasks || 0} planned tasks</p>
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
      } else localStorage.setItem(key, JSON.stringify(data[name] === undefined && (name === 'practiceHistory' || name === 'savedProblems' || name === 'studyPlan') ? [] : data[name] === undefined && (name === 'masteryRatings' || name === 'dailyChallenges' || name === 'flashcardReviews' || name === 'interviewRubric' || name === 'companyTracks' || name === 'competitiveRubric') ? {} : (name === 'contestLog' || name === 'snippetVault' || name === 'competitiveRounds') ? [] : data[name]));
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
