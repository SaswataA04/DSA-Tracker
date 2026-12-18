/* Persistent state, storage helpers and shared utilities. Keep this as a classic script: shared state is intentionally global across ordered files. */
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