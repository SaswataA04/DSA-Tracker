(() => {
  'use strict';

  const button = document.getElementById('snowToggle');
  if (!button) return;

  // The seasonal window follows the visitor's local calendar: Dec 1–Jan 31.
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  const isChristmasSeason =
    (month === 11 && day >= 1 && day <= 31) ||
    (month === 0 && day >= 1 && day <= 31);

  let layer = null;
  let resizeTimer = null;
  let enabled = false;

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
    document.body.classList.toggle('christmas-season-active', isChristmasSeason);
    document.body.classList.toggle('christmas-snow-enabled', enabled);
    button.hidden = !isChristmasSeason;
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute(
      'aria-label',
      enabled ? 'Turn Christmas snowfall off' : 'Turn Christmas snowfall on'
    );
    button.title = enabled ? 'Turn snowfall off' : 'Turn snowfall on';
    const label = button.querySelector('.snow-toggle-label');
    if (label) label.textContent = enabled ? 'Snow on' : 'Snow off';

    if (isChristmasSeason && enabled) createSnowLayer();
    else if (layer) {
      layer.remove();
      layer = null;
    }
  }

  // Outside the seasonal window, neither the button nor the effect is shown.
  // During the window, snowfall starts enabled on every fresh page load.
  if (isChristmasSeason) {
    const reducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    enabled = !reducedMotion;

    button.addEventListener('click', () => {
      enabled = !enabled;
      render();
    });
  }

  window.addEventListener('resize', () => {
    if (!isChristmasSeason || !enabled || !layer) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      layer.remove();
      layer = null;
      createSnowLayer();
    }, 180);
  }, { passive: true });

  render();
})();