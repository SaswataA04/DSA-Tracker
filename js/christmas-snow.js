(() => {
  'use strict';

  const STORAGE_KEY = 'dsa-tracker-christmas-snow-v1';
  const button = document.getElementById('snowToggle');
  if (!button) return;

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let enabled = readPreference();
  let layer = null;
  let resizeTimer = null;

  function readPreference() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? !prefersReducedMotion : saved === 'on';
    } catch (_) {
      return !prefersReducedMotion;
    }
  }

  function savePreference(value) {
    try { localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off'); } catch (_) {}
  }

  function createSnowLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.className = 'christmas-snow-layer';
    layer.setAttribute('aria-hidden', 'true');

    const count = Math.min(64, Math.max(30, Math.round(window.innerWidth / 22)));
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement('span');
      flake.className = 'christmas-snowflake';
      const size = 2 + Math.random() * 3.2;
      const duration = 8 + Math.random() * 13;
      const drift = -42 + Math.random() * 84;
      flake.style.setProperty('--flake-size', size.toFixed(1) + 'px');
      flake.style.setProperty('--fall-duration', duration.toFixed(1) + 's');
      flake.style.setProperty('--fall-delay', (-Math.random() * duration).toFixed(1) + 's');
      flake.style.setProperty('--flake-drift', drift.toFixed(0) + 'px');
      flake.style.setProperty('--flake-opacity', (0.34 + Math.random() * 0.54).toFixed(2));
      flake.style.left = (Math.random() * 100).toFixed(2) + '%';
      fragment.appendChild(flake);
    }

    layer.appendChild(fragment);
    document.body.prepend(layer);
    return layer;
  }

  function render() {
    document.body.classList.toggle('christmas-snow-enabled', enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute(
      'aria-label',
      enabled ? 'Turn Christmas snowfall off' : 'Turn Christmas snowfall on'
    );
    button.title = enabled ? 'Turn snowfall off' : 'Turn snowfall on';
    const label = button.querySelector('.snow-toggle-label');
    if (label) label.textContent = enabled ? 'Snow on' : 'Snow off';
    if (enabled) createSnowLayer();
    else if (layer) layer.remove();
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    savePreference(enabled);
    render();
  });

  window.addEventListener('resize', () => {
    if (!enabled || !layer) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      layer.remove();
      layer = null;
      createSnowLayer();
    }, 180);
  }, { passive: true });

  render();
})();