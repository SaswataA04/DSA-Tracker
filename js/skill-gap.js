/* Skill-gap analysis and navigation. Keep this as a classic script: shared state is intentionally global across ordered files. */
function renderSkillGapAnalyzer() {
  if (!$('gapReadinessScore')) return;
  const total = problems.length || 1;
  const solved = problems.filter(problem => completed.has(problem.id)).length;
  const startedPatterns = patterns.filter(pattern => problems.some(problem => problem.pattern === pattern[0] && completed.has(problem.id))).length;
  const ratedProblems = problems.filter(problem => MASTERY_LEVELS.includes(masteryRatings[problem.id]));
  const masteryCoverage = solved ? Math.min(100, ratedProblems.length / solved * 100) : 0;
  const difficultyLevels = ['Easy', 'Medium', 'Hard'];
  const difficultyExposure = difficultyLevels.filter(level => problems.some(problem => problem.difficulty === level && completed.has(problem.id))).length / difficultyLevels.length * 100;
  const completion = solved / total * 100;
  const breadth = startedPatterns / patterns.length * 100;
  const readiness = Math.round(completion * .45 + breadth * .20 + masteryCoverage * .20 + difficultyExposure * .15);

  $('gapReadinessScore').innerHTML = readiness + '<small>/100</small>';
  $('gapReadinessBar').style.width = readiness + '%';
  $('gapReadinessCaption').textContent = solved === 0 ? 'Your baseline starts here.' : readiness < 25 ? 'Build consistency across a few core patterns.' : readiness < 55 ? 'Good momentum. Strengthen your weaker areas.' : readiness < 80 ? 'Solid progress. Work on depth and consistency.' : 'Broad, well-rounded progress. Keep sharpening.';
  $('gapSolvedCount').textContent = solved + ' / ' + problems.length;
  $('gapSolvedCaption').textContent = Math.round(completion) + '% catalogue completion';
  $('gapPatternsStarted').textContent = startedPatterns + ' / ' + patterns.length;
  $('gapPatternsCaption').textContent = startedPatterns === patterns.length ? 'Every pattern has at least one solved problem.' : (patterns.length - startedPatterns) + ' patterns not explored yet.';
  $('gapMasteryCoverage').textContent = Math.round(masteryCoverage) + '%';
  $('gapMasteryCaption').textContent = ratedProblems.length + ' rated · ' + Math.max(0, solved - ratedProblems.length) + ' solved problems still unrated';

  const patternStats = patterns.map(pattern => {
    const list = problems.filter(problem => problem.pattern === pattern[0]);
    const done = list.filter(problem => completed.has(problem.id)).length;
    const rated = list.filter(problem => MASTERY_LEVELS.includes(masteryRatings[problem.id]));
    const learning = list.filter(problem => masteryRatings[problem.id] === 'Learning').length;
    const mastered = list.filter(problem => masteryRatings[problem.id] === 'Mastered').length;
    const percent = list.length ? done / list.length * 100 : 0;
    const gapScore = (1 - done / Math.max(1, list.length)) * .65
      + (learning / Math.max(1, done)) * .25
      + (done === 0 ? .10 : 0);
    return { name: pattern[0], level: pattern[2], list, done, total: list.length, rated: rated.length, learning, mastered, percent, gapScore };
  }).sort((a,b) => b.gapScore - a.gapScore || a.percent - b.percent || a.name.localeCompare(b.name));

  $('gapPatternCount').textContent = patterns.length + ' patterns';
  $('gapPatternList').innerHTML = patternStats.map((item,index) => {
    const label = item.done === 0 ? 'Not started' : item.percent < 25 ? 'High gap' : item.percent < 60 ? 'Build depth' : item.percent < 100 ? 'Keep going' : 'Complete';
    return '<article class="skill-gap-pattern-row">'
      + '<div class="skill-gap-pattern-rank">' + String(index + 1).padStart(2,'0') + '</div>'
      + '<div class="skill-gap-pattern-main"><div class="skill-gap-pattern-title"><strong>' + item.name + '</strong><span>' + item.level + '</span></div>'
      + '<div class="skill-gap-pattern-track"><span style="width:' + item.percent + '%"></span></div>'
      + '<small>' + item.done + ' / ' + item.total + ' solved · ' + item.rated + ' rated · ' + item.learning + ' marked Learning</small></div>'
      + '<div class="skill-gap-pattern-result"><strong>' + Math.round(item.percent) + '%</strong><span class="skill-gap-gap-label ' + (item.done === 0 || item.percent < 25 ? 'is-gap' : item.percent === 100 ? 'is-done' : '') + '">' + label + '</span></div>'
      + '</article>';
  }).join('');

  $('gapDifficultyList').innerHTML = difficultyLevels.map(level => {
    const list = problems.filter(problem => problem.difficulty === level);
    const done = list.filter(problem => completed.has(problem.id)).length;
    const percent = list.length ? done / list.length * 100 : 0;
    return '<div class="skill-gap-difficulty-row"><div><span class="difficulty ' + level.toLowerCase() + '">' + level + '</span><strong>' + done + ' / ' + list.length + '</strong></div>'
      + '<div class="skill-gap-difficulty-track"><span class="' + level.toLowerCase() + '" style="width:' + percent + '%"></span></div><small>' + Math.round(percent) + '%</small></div>';
  }).join('');

  const weakest = patternStats.filter(item => item.done < item.total).slice(0,2);
  const weakestDifficulty = difficultyLevels.map(level => {
    const list = problems.filter(problem => problem.difficulty === level);
    const done = list.filter(problem => completed.has(problem.id)).length;
    return { level, done, total: list.length, percent: list.length ? done / list.length * 100 : 0 };
  }).sort((a,b) => a.percent - b.percent)[0];
  const plan = [];
  if (solved === 0) {
    plan.push(['Start with a foundation','Pick one Beginner pattern and solve two Easy problems. Build a repeatable study habit before chasing volume.']);
  } else if (weakest.length) {
    plan.push(['Close your biggest pattern gap','Spend your next session on ' + weakest[0].name + ' (' + weakest[0].done + '/' + weakest[0].total + ' solved). Start with an unsolved problem, then explain the approach aloud.']);
  }
  if (weakest.length > 1) plan.push(['Build a second area','After your first session, practise ' + weakest[1].name + ' to avoid becoming strong in only one pattern.']);
  if (weakestDifficulty && weakestDifficulty.total && weakestDifficulty.percent < 100) plan.push(['Balance difficulty exposure','Your ' + weakestDifficulty.level + ' completion is ' + Math.round(weakestDifficulty.percent) + '%. Add one problem at this level without sacrificing understanding.']);
  if (solved > 0 && ratedProblems.length < solved) plan.push(['Rate your understanding','After solving, mark each problem Learning, Comfortable, or Mastered. The analyzer can prioritize gaps more accurately when confidence is recorded.']);
  if (!plan.length) plan.push(['Keep your edge','Your catalogue is complete. Revisit Learning ratings and attempt timed mixed-pattern practice.']);
  $('gapStudyPlan').innerHTML = plan.slice(0,4).map((item,index) => '<article class="skill-gap-plan-item"><span>' + String(index + 1).padStart(2,'0') + '</span><div><strong>' + item[0] + '</strong><p>' + item[1] + '</p></div></article>').join('');

  const recommendations = [];
  for (const pattern of patternStats) {
    const candidates = pattern.list.filter(problem => !completed.has(problem.id) && masteryRatings[problem.id] !== 'Mastered')
      .sort((a,b) => difficultyLevels.indexOf(a.difficulty) - difficultyLevels.indexOf(b.difficulty) || a.name.localeCompare(b.name));
    for (const problem of candidates.slice(0,2)) {
      recommendations.push({ ...problem, gap: pattern });
      if (recommendations.length >= 8) break;
    }
    if (recommendations.length >= 8) break;
  }
  $('gapRecommendationCount').textContent = recommendations.length + ' suggestions';
  $('gapRecommendations').innerHTML = recommendations.length ? recommendations.map((problem,index) => '<article class="skill-gap-recommendation">'
    + '<span class="skill-gap-rec-number">' + String(index + 1).padStart(2,'0') + '</span><div class="skill-gap-rec-copy"><strong>' + problem.name + '</strong><small>' + problem.pattern + ' · ' + problem.difficulty + '</small></div>'
    + '<a href="' + problem.url + '" target="_blank" rel="noreferrer">Open problem ↗</a></article>').join('')
    : '<div class="skill-gap-empty">You have completed every problem in the catalogue. Revisit your Learning ratings or try a timed mock interview.</div>';
}

function openSkillGapPage(pushRoute = true) {
  $('skillGapPage').hidden = false;
  document.querySelector('.shell').hidden = true;
  document.body.classList.add('skill-gap-page-open');
  if (pushRoute) {
    history.pushState({ dsaSkillGapPage: true }, '', location.pathname + location.search + '#skill-gap');
    skillGapRouteActive = true;
  }
  renderSkillGapAnalyzer();
  window.scrollTo(0,0);
}
function leaveSkillGapPage() {
  $('skillGapPage').hidden = true;
  document.querySelector('.shell').hidden = false;
  document.body.classList.remove('skill-gap-page-open');
  skillGapRouteActive = false;
  if (location.hash === '#skill-gap') history.replaceState(history.state,'',location.pathname + location.search);
  window.scrollTo(0,0);
}
let skillGapRouteActive = false;
