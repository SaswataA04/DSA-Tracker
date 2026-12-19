/* Learning cockpit: offline-first roadmap, recall practice, study planner and insights. */
(function () {
  'use strict';
  const PLAN_KEY = 'dsa-tracker-study-plan-v1';
  const CARD_KEY = 'dsa-tracker-flashcards-v1';
  const RUBRIC_KEY = 'dsa-tracker-interview-rubric-v1';
  let plan = readJSON(PLAN_KEY, []);
  let cardState = readJSON(CARD_KEY, {});
  let rubric = readJSON(RUBRIC_KEY, {});
  if (!Array.isArray(plan)) plan = [];
  if (!cardState || typeof cardState !== 'object' || Array.isArray(cardState)) cardState = {};
  if (!rubric || typeof rubric !== 'object' || Array.isArray(rubric)) rubric = {};

  const roadmap = [
    ['Foundations', 'Hash Map / Hash Set', 'Sliding Window', 'Two Pointers', 'String Manipulation / Parsing'],
    ['Search & ordering', 'Sorting', 'Binary Search', 'Prefix Sum', 'Intervals (Merge / Insert / Overlap)'],
    ['Linear structures', 'Stack', 'Queue / Deque', 'Monotonic Stack / Queue (Specific Variants)', 'Linked List Reversal / Manipulation'],
    ['Trees & recursion', 'Recursion / Divide and Conquer', 'Tree DFS (Preorder / Inorder / Postorder)', 'Tree BFS (Level Order)', 'Binary Search Tree (BST)'],
    ['Graphs', 'Graph DFS', 'Graph BFS', 'Topological Sort', 'Union-Find (Disjoint Set)'],
    ['Advanced patterns', 'Heap / Priority Queue', 'Greedy', 'Backtracking / Subsets / Combinations / Permutations', 'Dynamic Programming - 1D', 'Dynamic Programming - 2D / Grid']
  ];
  const $id = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const savePlan = () => localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  const saveCards = () => localStorage.setItem(CARD_KEY, JSON.stringify(cardState));
  const allPatternNames = patterns.map(item => item[0]);
  const getPatternStats = () => patterns.map((entry, index) => {
    const name = entry[0];
    const group = problems.filter(problem => problem.pattern === name);
    const solved = group.filter(problem => completed.has(problem.id)).length;
    const rated = group.filter(problem => masteryRatings[problem.id]).length;
    const learning = group.filter(problem => masteryRatings[problem.id] === 'Learning').length;
    return { name, level: entry[2], total: group.length, solved, rated, learning, rate: group.length ? solved / group.length : 0, index };
  });
  const showToast = message => {
    const toast = $id('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1400);
  };

  function renderInsights() {
    const stats = getPatternStats();
    const weakest = [...stats].sort((a,b) => (a.rate - b.rate) || (b.learning - a.learning))[0];
    const mostLearning = [...stats].sort((a,b) => b.learning - a.learning)[0];
    const mastered = Object.values(masteryRatings).filter(value => value === 'Mastered').length;
    const dueCount = Object.values(revisionSchedule).filter(item => item && item.due <= localDateKey()).length;
    const focusMinutes = Math.round(focusSessions.reduce((sum, item) => sum + Math.max(0, Number(item.durationSeconds) || 0), 0) / 60);
    const suggestions = [];
    if (weakest) suggestions.push('Start with ' + weakest.name + ': ' + weakest.solved + ' of ' + weakest.total + ' problems completed.');
    if (mostLearning && mostLearning.learning) suggestions.push('Revisit ' + mostLearning.learning + ' Learning-rated problem(s) in ' + mostLearning.name + '.');
    if (dueCount) suggestions.push(dueCount + ' revision item(s) are due. Clear those before adding new problems.');
    if (!dueCount) suggestions.push('Your revision queue is clear. Add completed problems to keep retention active.');
    $id('cockpitInsights').innerHTML = [
      ['Catalogue completion', completed.size + ' / ' + problems.length, Math.round(completed.size / problems.length * 100) + '%'],
      ['Mastered ratings', mastered, 'of ' + Object.keys(masteryRatings).length + ' rated'],
      ['Revision due', dueCount, 'ready to review'],
      ['Focus logged', focusMinutes + ' min', focusSessions.length + ' sessions']
    ].map(item => '<article class="cockpit-metric"><span>' + item[0] + '</span><strong>' + item[1] + '</strong><small>' + item[2] + '</small></article>').join('');
    $id('cockpitRecommendations').innerHTML = suggestions.map(item => '<li>' + esc(item) + '</li>').join('');
  }

  function renderLearningIntelligence() {
    const stats = getPatternStats().map(item => {
      const attempted = item.solved;
      const confidence = item.rated ? item.learning / item.rated : 0;
      const unrated = Math.max(0, attempted - item.rated);
      const gap = 1 - item.rate;
      // Prioritize unfinished work, then weak confidence signals and missing feedback.
      const priority = gap * 0.62 + confidence * 0.25 + (attempted > 0 ? unrated / attempted : 0.12) * 0.13;
      return { ...item, priority };
    });

    const totalSolved = completed.size;
    const easy = problems.filter(problem => problem.difficulty === 'Easy');
    const medium = problems.filter(problem => problem.difficulty === 'Medium');
    const rateFor = list => list.length ? list.filter(problem => completed.has(problem.id)).length / list.length : 0;
    const easyRate = rateFor(easy);
    const mediumRate = rateFor(medium);
    const masteredCount = Object.values(masteryRatings).filter(value => value === 'Mastered').length;

    let targetDifficulty = 'Easy';
    let mode = 'Foundation';
    let reason = 'Start with an Easy problem and build a reliable pattern-recognition habit.';
    if (totalSolved > 0 && easyRate >= 0.55) {
      targetDifficulty = 'Medium';
      mode = 'Build';
      reason = 'Your Easy catalogue coverage is above 55%, so start building depth with Medium problems.';
    }
    if (totalSolved > 0 && easyRate >= 0.8 && mediumRate >= 0.35 && masteredCount >= 3) {
      targetDifficulty = 'Hard';
      mode = 'Stretch';
      reason = 'You have broad Easy coverage, meaningful Medium progress and recorded Mastered ratings. Add a Stretch problem.';
    }

    const ranked = stats.filter(item => item.total > item.solved)
      .sort((a, b) => b.priority - a.priority || a.rate - b.rate || a.index - b.index)
      .slice(0, 3);
    const first = ranked[0];
    let nextProblem = null;
    let selectedDifficulty = targetDifficulty;
    if (first) {
      const candidates = problems.filter(problem => problem.pattern === first.name && !completed.has(problem.id));
      const difficultyOrder = [targetDifficulty, 'Easy', 'Medium', 'Hard'];
      const uniqueOrder = [...new Set(difficultyOrder)];
      for (const difficulty of uniqueOrder) {
        nextProblem = candidates.find(problem => problem.difficulty === difficulty) || null;
        if (nextProblem) { selectedDifficulty = difficulty; break; }
      }
    }

    const summary = $id('intelligenceSummary');
    const recommendations = $id('intelligenceRecommendations');
    const modeBadge = $id('intelligenceMode');
    if (!summary || !recommendations || !modeBadge) return;
    modeBadge.textContent = mode + ' · ' + selectedDifficulty;
    summary.innerHTML = '<strong>' + esc(reason) + '</strong><span>' +
      (first ? 'Highest-priority pattern: ' + esc(first.name) + ' · ' + first.solved + '/' + first.total + ' completed.' : 'Every catalogue problem is complete. Use revision and mock interviews to maintain retention.') +
      '</span>' +
      (nextProblem ? '<a class="intelligence-next-link" href="' + nextProblem.url + '" target="_blank" rel="noreferrer">Your next problem: ' + esc(nextProblem.name) + ' · ' + selectedDifficulty + ' ↗</a>' : '');

    recommendations.innerHTML = ranked.length ? ranked.map((item, index) => {
      const candidates = problems.filter(problem => problem.pattern === item.name && !completed.has(problem.id));
      const candidate = candidates.find(problem => problem.difficulty === targetDifficulty) ||
        candidates.find(problem => problem.difficulty === 'Easy') ||
        candidates.find(problem => problem.difficulty === 'Medium') ||
        candidates.find(problem => problem.difficulty === 'Hard');
      const confidenceLabel = item.rated ? Math.round((item.rated - item.learning) / item.rated * 100) + '% rated beyond Learning' : 'No mastery ratings yet';
      return '<article class="intelligence-card"><div class="intelligence-card-top"><span>PRIORITY 0' + (index + 1) + '</span><strong>' + Math.round(item.priority * 100) + '</strong></div>' +
        '<h4>' + esc(item.name) + '</h4><p>' + item.solved + ' / ' + item.total + ' solved · ' + confidenceLabel + '</p>' +
        '<div class="intelligence-track"><i style="width:' + Math.round(item.rate * 100) + '%"></i></div>' +
        (candidate ? '<a href="' + candidate.url + '" target="_blank" rel="noreferrer">Try ' + esc(candidate.name) + ' · ' + candidate.difficulty + ' ↗</a>' : '<span class="intelligence-complete">Pattern complete</span>') +
        '</article>';
    }).join('') : '<p class="cockpit-empty">No unfinished patterns remain. Keep your revision queue active.</p>';

    if (nextProblem && first) {
      summary.dataset.nextProblemId = nextProblem.id;
      summary.dataset.nextPattern = first.name;
      summary.dataset.nextDifficulty = selectedDifficulty;
    } else {
      delete summary.dataset.nextProblemId;
      delete summary.dataset.nextPattern;
      delete summary.dataset.nextDifficulty;
    }
  }

  function renderRoadmap() {
    const stats = getPatternStats();
    $id('cockpitRoadmap').innerHTML = roadmap.map((stage, index) => {
      const names = stage.slice(1);
      const done = names.filter(name => stats.find(item => item.name === name)?.rate === 1).length;
      return '<article class="cockpit-stage"><div class="cockpit-stage-head"><div><span>STAGE ' + (index + 1) + '</span><h3>' + esc(stage[0]) + '</h3></div><strong>' + done + '/' + names.length + '</strong></div><div class="cockpit-stage-track"><i style="width:' + (done / names.length * 100) + '%"></i></div><div class="cockpit-stage-patterns">' + names.map(name => {
        const item = stats.find(entry => entry.name === name);
        const status = item.rate === 1 ? 'Complete' : item.solved ? 'In progress' : 'Not started';
        return '<button type="button" class="cockpit-roadmap-pattern" data-pattern="' + esc(name) + '"><span>' + esc(name) + '</span><small>' + status + ' · ' + item.solved + '/20</small></button>';
      }).join('') + '</div></article>';
    }).join('');
  }

  function flashcards() {
    return patterns.map((entry, index) => ({
      id: 'pattern-' + index,
      front: 'When should you use ' + entry[0] + '?',
      back: entry[1] + ' A useful check: can you explain the invariant and why each operation is safe?',
      tag: entry[2]
    }));
  }
  let deck = flashcards().sort((a, b) => String(cardState[a.id]?.nextReview || '').localeCompare(String(cardState[b.id]?.nextReview || '')));
  let cardIndex = 0;
  let showingBack = false;
  function renderCard() {
    const card = deck[cardIndex];
    const due = deck.filter(item => !cardState[item.id] || cardState[item.id].nextReview <= localDateKey()).length;
    $id('flashcardCount').textContent = 'Card ' + (cardIndex + 1) + ' of ' + deck.length + ' · ' + due + ' due';
    $id('flashcardFace').textContent = showingBack ? card.back : card.front;
    $id('flashcardFace').classList.toggle('is-answer', showingBack);
    $id('flashcardFlip').textContent = showingBack ? 'Show question' : 'Reveal answer';
    $id('flashcardTag').textContent = card.tag + ' · Pattern recall';
    $id('flashcardPrev').disabled = cardIndex === 0;
    $id('flashcardNext').disabled = cardIndex === deck.length - 1;
    document.querySelectorAll('[data-card-rating]').forEach(button => button.disabled = !showingBack);
  }
  function rateCard(rating) {
    const card = deck[cardIndex];
    const days = { again: 1, hard: 2, good: 5, easy: 14 }[rating];
    const next = new Date();
    next.setDate(next.getDate() + days);
    cardState[card.id] = { rating, nextReview: localDateKey(next), reviewedAt: new Date().toISOString() };
    saveCards();
    if (cardIndex < deck.length - 1) cardIndex++;
    showingBack = false;
    renderCard();
    showToast('Recall rating saved · next review in ' + days + ' day(s)');
  }

  const quizItems = [
    { q:'Which pattern is usually best for repeated membership or frequency lookups?', a:['Hash Map / Hash Set','Two Pointers','DFS','Heap'], correct:0, why:'A hash map or set provides average constant-time lookup.' },
    { q:'What is the key property of binary search?', a:['The input is sorted or the search space is monotonic','The graph is connected','All values are unique','The array must have even length'], correct:0, why:'Binary search repeatedly discards half of an ordered search space.' },
    { q:'Which data structure naturally supports FIFO processing?', a:['Stack','Queue','Heap','Trie'], correct:1, why:'A queue removes the earliest inserted item first.' },
    { q:'What does BFS commonly use to process nodes level by level?', a:['Call stack','Min heap','Queue','Hash map only'], correct:2, why:'A FIFO queue preserves breadth-first order.' },
    { q:'What is the typical time complexity of merge sort?', a:['O(n²)','O(log n)','O(n log n)','O(1)'], correct:2, why:'Merge sort divides the input into logarithmically many levels and merges n values per level.' },
    { q:'Which technique reuses answers to overlapping subproblems?', a:['Dynamic programming','Binary search','Two pointers','Selection sort'], correct:0, why:'Dynamic programming stores subproblem results to avoid repeated work.' },
    { q:'What is the defining operation of a monotonic stack?', a:['Keep elements in sorted stack order','Always pop the oldest item','Randomly sample values','Sort the whole array after every push'], correct:0, why:'The stack maintains a monotonic order to answer next-greater/smaller style queries.' },
    { q:'Which structure is designed for prefix-based word lookup?', a:['Trie','Queue','Union-Find','Deque'], correct:0, why:'A trie stores shared prefixes along paths from its root.' },
    { q:'What does Union-Find efficiently track?', a:['Connected components under merges','Shortest weighted paths','Substring matches','Array inversions'], correct:0, why:'Disjoint-set union tracks component membership with near-constant amortized operations.' },
    { q:'What is the main purpose of a sliding window?', a:['Maintain a moving contiguous range','Traverse a tree in preorder','Find a graph topological order','Balance a binary search tree'], correct:0, why:'A sliding window updates a contiguous range as its boundaries move.' }
  ];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizComplete = false;
  function renderQuiz() {
    quizAnswered = false;
    const item = quizItems[quizIndex];
    $id('quizProgress').textContent = 'Question ' + (quizIndex + 1) + ' / ' + quizItems.length + ' · Score ' + quizScore;
    $id('quizQuestion').textContent = item.q;
    $id('quizOptions').innerHTML = item.a.map((answer, index) => '<button type="button" class="cockpit-quiz-option" data-answer="' + index + '"' + (quizAnswered ? ' disabled' : '') + '>' + String.fromCharCode(65 + index) + '. ' + esc(answer) + '</button>').join('');
    $id('quizFeedback').textContent = '';
    $id('quizNext').hidden = true;
  }
  function answerQuiz(index) {
    if (quizAnswered) return;
    quizAnswered = true;
    const item = quizItems[quizIndex];
    const correct = index === item.correct;
    if (correct) quizScore++;
    document.querySelectorAll('[data-answer]').forEach(button => {
      button.disabled = true;
      const selected = Number(button.dataset.answer);
      if (selected === item.correct) button.classList.add('is-correct');
      else if (selected === index) button.classList.add('is-wrong');
    });
    $id('quizFeedback').textContent = (correct ? 'Correct. ' : 'Not quite. ') + item.why;
    $id('quizNext').hidden = false;
    $id('quizNext').textContent = quizIndex === quizItems.length - 1 ? 'See result' : 'Next question';
  }
  function nextQuiz() {
    if (quizComplete) {
      quizIndex = 0;
      quizScore = 0;
      quizComplete = false;
      $id('quizNext').textContent = 'Next question';
      renderQuiz();
      return;
    }
    if (!quizAnswered) return;
    if (quizIndex === quizItems.length - 1) {
      quizComplete = true;
      $id('quizQuestion').textContent = 'Quiz complete · ' + quizScore + ' / ' + quizItems.length;
      $id('quizOptions').innerHTML = '';
      $id('quizFeedback').textContent = quizScore >= 8 ? 'Strong pattern fundamentals. Keep practising with problems.' : 'Review the explanations, then try again to strengthen recall.';
      $id('quizProgress').textContent = 'Final score · ' + Math.round(quizScore / quizItems.length * 100) + '%';
      $id('quizNext').textContent = 'Restart quiz';
      return;
    }
    quizIndex++;
    renderQuiz();
  }

  function renderPlan() {
    plan.sort((a,b) => a.date.localeCompare(b.date));
    const today = localDateKey();
    const upcoming = plan.filter(item => !item.done && item.date >= today);
    $id('plannerSummary').textContent = plan.filter(item => item.done).length + ' completed · ' + upcoming.length + ' upcoming';
    $id('plannerList').innerHTML = plan.length ? plan.map((item, index) => '<article class="cockpit-plan-item ' + (item.done ? 'is-done' : '') + '"><label><input type="checkbox" data-plan-done="' + index + '"' + (item.done ? ' checked' : '') + '><span><strong>' + esc(item.title) + '</strong><small>' + prettyDate(new Date(item.date + 'T12:00:00')) + (item.pattern ? ' · ' + esc(item.pattern) : '') + '</small></span></label><button type="button" data-plan-delete="' + index + '" aria-label="Delete planned task">×</button></article>').join('') : '<p class="cockpit-empty">Your study plan is empty. Add one small, specific task.</p>';
  }

  function renderRubric() {
    const latest = interviewHistory[0];
    if (!latest) {
      $id('interviewRubric').innerHTML = '<p class="cockpit-empty">Complete a mock interview to rate your approach, correctness, complexity analysis and communication.</p>';
      return;
    }
    const scores = rubric[latest.id] || {};
    const fields = [['approach','Problem breakdown'],['correctness','Correctness'],['complexity','Complexity analysis'],['communication','Explanation']];
    $id('interviewRubric').innerHTML = '<p class="cockpit-rubric-context">Latest session · ' + prettyDate(new Date(latest.endedAt)) + ' · ' + latest.questions.length + ' questions</p>' + fields.map(([key,label]) => '<label class="cockpit-rubric-row"><span>' + label + '</span><select data-rubric="' + key + '"><option value="">Not rated</option>' + [1,2,3,4,5].map(n => '<option value="' + n + '"' + (Number(scores[key]) === n ? ' selected' : '') + '>' + n + ' / 5</option>').join('') + '</select></label>').join('') + '<button class="btn primary" id="saveRubricBtn" type="button">Save self-assessment</button><p id="rubricFeedback" class="cockpit-feedback" aria-live="polite"></p>';
    $id('saveRubricBtn').addEventListener('click', () => {
      const next = {};
      document.querySelectorAll('[data-rubric]').forEach(select => { if (select.value) next[select.dataset.rubric] = Number(select.value); });
      rubric[latest.id] = next;
      localStorage.setItem(RUBRIC_KEY, JSON.stringify(rubric));
      $id('rubricFeedback').textContent = 'Self-assessment saved on this device.';
    });
  }

  function init() {
    const host = $id('learningCockpit');
    if (!host) return;
    renderInsights();
    renderLearningIntelligence();
    renderRoadmap();
    renderCard();
    renderQuiz();
    renderPlan();
    renderRubric();
    $id('cockpitRoadmap').addEventListener('click', event => {
      const button = event.target.closest('[data-pattern]');
      if (!button) return;
      selectedPattern = button.dataset.pattern;
      renderPatterns();
      renderProblems();
      $id('problemsSection').scrollIntoView({ behavior: 'smooth' });
    });
    $id('flashcardFlip').addEventListener('click', () => { showingBack = !showingBack; renderCard(); });
    $id('flashcardPrev').addEventListener('click', () => { cardIndex = Math.max(0, cardIndex - 1); showingBack = false; renderCard(); });
    $id('flashcardNext').addEventListener('click', () => { cardIndex = Math.min(deck.length - 1, cardIndex + 1); showingBack = false; renderCard(); });
    host.querySelectorAll('[data-card-rating]').forEach(button => button.addEventListener('click', () => rateCard(button.dataset.cardRating)));
    $id('quizOptions').addEventListener('click', event => {
      const button = event.target.closest('[data-answer]');
      if (button) answerQuiz(Number(button.dataset.answer));
    });
    $id('quizNext').addEventListener('click', nextQuiz);
    $id('plannerForm').addEventListener('submit', event => {
      event.preventDefault();
      const title = $id('plannerTitle').value.trim();
      const date = $id('plannerDate').value;
      if (!title || !date) return;
      plan.push({ id: Date.now().toString(36), title, date, pattern: $id('plannerPattern').value, done: false });
      savePlan();
      $id('plannerTitle').value = '';
      renderPlan();
    });
    $id('plannerList').addEventListener('change', event => {
      const input = event.target.closest('[data-plan-done]');
      if (!input) return;
      const item = plan[Number(input.dataset.planDone)];
      if (!item) return;
      item.done = input.checked;
      savePlan();
      renderPlan();
    });
    $id('plannerList').addEventListener('click', event => {
      const button = event.target.closest('[data-plan-delete]');
      if (!button) return;
      plan.splice(Number(button.dataset.planDelete), 1);
      savePlan();
      renderPlan();
    });
    const dateInput = $id('plannerDate');
    dateInput.value = localDateKey();
    dateInput.min = localDateKey();
    $id('plannerPattern').innerHTML = '<option value="">General practice</option>' + allPatternNames.map(name => '<option>' + esc(name) + '</option>').join('');
    window.addEventListener('dsa:progress-updated', () => { renderInsights(); renderLearningIntelligence(); renderRoadmap(); });
    window.addEventListener('dsa:interview-finished', renderRubric);
    window.addEventListener('dsa:reset-progress', () => {
      localStorage.removeItem('dsa-tracker-company-tracks-v1');
      localStorage.removeItem('dsa-tracker-contest-log-v1');
      localStorage.removeItem('dsa-tracker-snippet-vault-v1');
      localStorage.removeItem('dsa-tracker-competitive-training-v1');
      localStorage.removeItem('dsa-tracker-competitive-rubric-v1');
      plan = [];
      cardState = {};
      rubric = {};
      localStorage.removeItem(PLAN_KEY);
      localStorage.removeItem(CARD_KEY);
      localStorage.removeItem(RUBRIC_KEY);
      cardIndex = 0;
      showingBack = false;
      renderCard();
      renderPlan();
      renderRubric();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
  if (document.readyState !== 'loading') init();
  window.renderLearningCockpit = () => { renderInsights(); renderLearningIntelligence(); renderRoadmap(); renderPlan(); };
})();