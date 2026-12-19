# DSA Tracker

A browser-based DSA learning tracker with a curated problem catalogue, pattern-based learning tools, progress analytics, practice utilities, and interactive algorithm learning experiences.

## Run locally

No build step or package installation is required.

```powershell
python -m http.server 5500
```

Open http://localhost:5500 in your browser.

## Validate the project

The repository includes a zero-dependency integrity check using Node.js built-ins.

```powershell
node scripts/validate-project.mjs
```

The validator checks local asset references in the main page, the application script dependency order, catalogue structure (41 patterns and 820 problems), and JavaScript syntax across the repository. It does not replace browser-based functional testing.

## Project structure

- `index.html` — main application shell and semantic page markup.
- `data/catalogue-data.js` — offline source data for the 820-problem catalogue.
- `css/` — ordered, feature-focused stylesheets.
- `js/` — ordered, feature-focused application scripts.
- `scripts/validate-project.mjs` — local project integrity checks.
- `complexity-analyzer.*` — standalone complexity analysis tool.
- `algorithm-simulator.*` — standalone algorithm visualization tool.

## Stylesheet architecture

The main page loads stylesheets in this order:

1. `css/base.css` — global tokens, reset, layout, and shared components.
2. `css/activity.css` — activity heatmap.
3. `css/analytics.css` — analytics dashboard.
4. `css/study-tools.css` — weekly goals, revision queue, journal, focus sessions, and backup UI.
5. `css/practice.css` — smart practice and saved-problem UI.
6. `css/mastery-challenge.css` — mastery tracking and daily challenge.
7. `css/tools-drawer.css` — tools drawer and feature dialogs.
8. `css/mock-interview.css` — mock interview experience.
9. `css/skill-gap.css` — skill-gap analyzer page.
10. `css/pattern-playbook.css` — pattern playbook page.

**Keep this order stable.** Some selectors intentionally share cascade context across features. Add new feature styles to the matching file where practical; if a new stylesheet is needed, add its link at the appropriate position in `index.html`.

## JavaScript architecture

The main page loads the catalogue data first, then classic scripts in dependency order. The Tools drawer script runs after the page markup and before the application modules. They share global state and function declarations, so preserve the script order unless the app is deliberately migrated to modules.

- `js/catalogue.js` — pattern metadata and catalogue parsing.
- `js/state.js` — persistent state and shared utilities.
- `js/activity.js` — activity, goals, revision queue, and guided review sessions.
- `js/practice-journal.js` — practice mode, searchable problem journal, and Markdown note export.
- `js/focus-sessions.js` — focus timer and history.
- `js/progress-backup.js` — progress backup and restore.
- `js/dashboard.js` — analytics, challenge, saved problems, and mastery.
- `js/pattern-playbook.js` — pattern playbook.
- `js/skill-gap.js` — skill-gap analysis.
- `js/problem-workspace.js` — problem list and interactions.
- `js/mock-interview.js` — mock interview and final initialization.
- `js/learning-cockpit.js` — offline roadmap, pattern flashcards, concept quiz, study planner, interview rubric and progress insights.
- `js/tools-drawer.js` — tools drawer construction, navigation, and feature-dialog wiring.

The learning cockpit stores its own planner, flashcard ratings and interview rubric locally. Cross-device cloud sync requires a backend and is intentionally not simulated. Keep feature changes scoped, preserve existing storage keys, and test the main page plus standalone tools after UI or state changes. Keep `data/catalogue-data.js` as the single source of truth for problem rows; update it without changing the `@@pattern|name` header and `problem|difficulty` row format unless the parser is updated too.


## Prep Center

Open **Tools → Company & contest prep** for an offline workspace with company-topic checklists, a contest rating/performance log, and a searchable code-template vault. Its data is included in the main JSON backup/restore and cleared by Reset Progress. Company tracks are study guidance, not representations of current employer hiring rubrics.


## Competitive Training

Open **Tools → Competitive training** for timed virtual rounds built from the local 820-problem catalogue, a private estimated rating, topic-level attempt accuracy, and an interview-readiness heuristic. Results are self-reported and stay local; the estimated rating is not an official platform rating or hiring prediction. Competitive rounds and the self-assessment rubric are included in JSON backup/restore and cleared by Reset Progress.


## DSA Learning Lab

Open **Tools → DSA Learning Lab** for a unified offline-first learning workspace. It links to the existing algorithm simulator, daily challenge and mock interview; adds a sandboxed JavaScript runner with visible test cases, progressive pattern hints, a mastery-aware weakness ranking, a pattern prerequisite map, adaptive concept flashcards, timed coding assessments, and a transparent readiness/pace estimate. The runner executes user code in a sandboxed iframe with network access blocked and a short timeout; it supports JavaScript only. The hint engine is deterministic and rule-based, not a hosted AI model. Assessment scores use visible example tests and are practice signals, not proctored results. New flashcard and assessment state uses separate localStorage keys; existing tracker progress and backup formats are unchanged.
