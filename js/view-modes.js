(() => {
  'use strict';

  const button = document.getElementById('viewModeToggle');
  if (!button) return;

  // Basic is intentionally the default on every fresh page load.
  function setMode(advanced) {
    document.body.classList.toggle('advanced-mode', advanced);
    button.textContent = advanced ? 'Basic mode ' : 'Advanced mode ';
    const indicator = document.createElement('span');
    indicator.setAttribute('aria-hidden', 'true');
    indicator.textContent = advanced ? '↙' : '↗';
    button.append(indicator);
    button.setAttribute('aria-pressed', String(advanced));
    button.setAttribute(
      'aria-label',
      advanced
        ? 'Switch to Basic mode, showing the problem explorer'
        : 'Switch to Advanced mode, showing the learning dashboard'
    );
  }

  button.addEventListener('click', () => {
    setMode(!document.body.classList.contains('advanced-mode'));
  });

  setMode(false);
})();