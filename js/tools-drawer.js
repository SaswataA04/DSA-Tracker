(() => {
  const toolGroups = [
    { title: 'Progress & insights', items: [
      ['activity-section','Activity heatmap','▦','Your consistency and streak history'],
      ['analytics-section','DSA analytics','◫','Completion and performance insights'],
      ['skill-gap-page','Skill gap analyzer','⌁','Find weak patterns and your next best problems'],
      ['pattern-playbook-page','DSA pattern playbook','▤','Learn recognition cues, approaches, and complexity'],
      ['complexity-analyzer-page','Complexity analyzer','⌁','Inspect code structure and estimate Big-O'],
      ['algorithm-simulator-page','Algorithm simulator','⏵','Step through sorting, searching, pointers, graphs, and DP'],
      ['goal-section','Weekly study goal','◎','Set and track your weekly target'],
      ['mastery-section','Mastery tracker','◆','Track confidence across problems']
    ]},
    { title: 'Practice & learning', items: [
      ['learning-lab-page','DSA Learning Lab','⬡','Hints, code runner, assessments and adaptive review'],
      ['daily-challenge-section','Daily challenge','✦','Your problem for today'],
      ['practice-section','Smart practice','⤨','Generate a tailored problem'],
      ['revision-section','Smart revision queue','↻','Review problems when they are due'],
      ['journal-section','Problem journal','▤','Your saved approaches and notes'],
      ['saved-section','Saved problems','☆','Your bookmarked shortlist']
    ]},
    { title: 'Utilities', items: [
      ['interview-page','Mock interview','▣','Timed interview simulation and results'],
      ['focus-section','Focus sessions','◷','Pomodoro timer and session history'],
      ['prep-center-page','Company & contest prep','◈','Company tracks, contest history and code templates'],
      ['competitive-training-page','Competitive training','🏁','Virtual contests, rating and interview readiness'],
      ['backup-section','Backup & restore','⇧','Export or restore your tracker data']
    ]}
  ];
  document.getElementById('openToolsBtn')?.setAttribute('aria-expanded','false');
  const drawer = document.createElement('aside');
  drawer.className = 'tools-drawer';
  drawer.id = 'toolsDrawer';
  drawer.setAttribute('role','dialog');
  drawer.setAttribute('aria-modal','true');
  drawer.setAttribute('aria-labelledby','toolsDrawerTitle');
  drawer.setAttribute('aria-hidden','true');
  drawer.inert = true;
  drawer.innerHTML = '<div class="tools-drawer-head"><div><span class="eyebrow">YOUR WORKSPACE</span><h2 id="toolsDrawerTitle">Tools &amp; utilities</h2><p>Everything useful, just one click away.</p></div><button class="tools-close" type="button" aria-label="Close tools">×</button></div><div class="tools-drawer-content"></div>';
  const shade = document.createElement('button');
  shade.className = 'tools-shade';
  shade.type = 'button';
  shade.setAttribute('aria-label','Close tools menu');
  document.body.append(shade,drawer);
  const content = drawer.querySelector('.tools-drawer-content');
  const dialogs = new Map();
  toolGroups.forEach(group => {
    const section = document.createElement('section');
    section.className = 'tools-group';
    section.innerHTML = '<h3>'+group.title+'</h3>';
    group.items.forEach(([id,label,icon,description]) => {
      const item = document.createElement('button');
      item.className = 'tool-item';
      item.type = 'button';
      item.innerHTML = '<span class="tool-item-icon" aria-hidden="true">'+icon+'</span><span class="tool-item-copy"><strong>'+label+'</strong><small>'+description+'</small></span><span class="tool-item-arrow" aria-hidden="true">›</span>';
      item.addEventListener('click', () => {
        if (id === 'learning-lab-page') { closeDrawer(); window.location.href = 'learning-lab.html'; return; }
        if (id === 'competitive-training-page') { closeDrawer(); window.location.href = 'competitive-training.html'; return; }
        if (id === 'prep-center-page') {
          closeDrawer(); window.location.href = 'prep-center.html'; return;
        }
        if (id === 'complexity-analyzer-page') {
          closeDrawer();
          window.location.href = 'complexity-analyzer.html';
          return;
        }
        if (id === 'algorithm-simulator-page') {
          closeDrawer();
          window.location.href = 'algorithm-simulator.html';
          return;
        }
        if (id === 'interview-page') {
          // Return focus while the main shell is still visible, then switch
          // views and move focus into the interview page.
          closeDrawer();
          window.dispatchEvent(new CustomEvent('dsa:open-interview'));
          document.getElementById('interviewBackBtn')?.focus({ preventScroll: true });
          return;
        }
        if (id === 'skill-gap-page') {
          closeDrawer();
          window.dispatchEvent(new CustomEvent('dsa:open-skill-gap'));
          document.getElementById('skillGapBackBtn')?.focus({ preventScroll: true });
          return;
        }
        if (id === 'pattern-playbook-page') {
          closeDrawer();
          window.dispatchEvent(new CustomEvent('dsa:open-pattern-playbook'));
          document.getElementById('playbookBackBtn')?.focus({ preventScroll: true });
          return;
        }
        closeDrawer();
        const dialog = dialogs.get(id);
        if (dialog && !dialog.open) dialog.showModal();
      });
      section.append(item);
      // Standalone full-screen routes must not be moved into drawer dialogs.
      const original = ['interview-page','skill-gap-page','pattern-playbook-page'].includes(id) ? null : document.querySelector('.'+id);
      if (original) {
        const dialog = document.createElement('dialog');
        dialog.className = 'feature-dialog';
        dialog.setAttribute('aria-label',label);
        const head = document.createElement('div');
        head.className = 'feature-dialog-head';
        head.innerHTML = '<div><span class="eyebrow">DSA TRACKER TOOL</span><h2>'+label+'</h2></div><button class="feature-dialog-close" type="button" aria-label="Close '+label+'">×</button>';
        dialog.append(head,original);
        document.body.append(dialog);
        head.querySelector('button').addEventListener('click',()=>dialog.close());
        dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
        dialogs.set(id,dialog);
      }
    });
    content.append(section);
  });
  function openDrawer() {
    drawer.inert = false;
    document.getElementById('openToolsBtn')?.setAttribute('aria-expanded','true');
    drawer.classList.add('is-open');
    shade.classList.add('is-visible');
    drawer.setAttribute('aria-hidden','false');
    document.body.classList.add('tools-open');
    drawer.querySelector('.tools-close').focus();
  }
  function closeDrawer() {
    const focusWasInside = drawer.contains(document.activeElement);
    if (focusWasInside) document.getElementById('openToolsBtn')?.focus({ preventScroll: true });
    drawer.classList.remove('is-open');
    shade.classList.remove('is-visible');
    drawer.setAttribute('aria-hidden','true');
    drawer.inert = true;
    document.getElementById('openToolsBtn')?.setAttribute('aria-expanded','false');
    document.body.classList.remove('tools-open');
  }
  document.getElementById('openToolsBtn')?.addEventListener('click',openDrawer);
  drawer.querySelector('.tools-close').addEventListener('click',closeDrawer);
  shade.addEventListener('click',closeDrawer);
  document.addEventListener('keydown',event=>{
    if (!drawer.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...drawer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
      .filter(element => !element.hidden && element.getAttribute('aria-hidden') !== 'true');
    if (!focusable.length) {
      event.preventDefault();
      drawer.querySelector('.tools-close').focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
      event.preventDefault();
      first.focus();
    }
  });
})();
