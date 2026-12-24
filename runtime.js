// Runs the tracker's page on a plain web host: it loads data.json, hands the drawings in app.js their
// lists, and draws again when the width changes or newer numbers are out.
(() => {
  const drawings = [];
  const picked = {};
  let file = null, failed = false, loadedAt = 0, width = 0, timer;

  window.dash = {
    colors: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => `var(--cds-chart-categorical-${i})`),
    draw: (name, fn) => { drawings.push([name, fn]); },
    params: () => ({...picked}),
    setParams: (values) => { Object.assign(picked, values); drawAll(); },
    data: (id) => {
      if (!file) return {status: failed ? 'error' : 'loading', data: []};
      return Array.isArray(file[id]) ? {status: 'ok', data: file[id]} : {status: 'missing', data: []};
    },
  };

  function drawAll() {
    for (const [name, fn] of drawings) {
      document.querySelectorAll(`[data-draw="${name}"]`).forEach((el) => {
        try { fn(el); } catch (e) { console.error(`Drawing ${name}:`, e); }
      });
    }
  }

  async function load() {
    try {
      const r = await fetch('data.json', {cache: 'no-cache'});
      if (!r.ok) throw new Error(`data.json: ${r.status}`);
      file = await r.json();
      failed = false;
    } catch (e) {
      failed = true;  // the numbers already on the page stay
      console.error(e);
    }
    loadedAt = Date.now();
    drawAll();
  }

  addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('dash-root');
    width = root.clientWidth;
    new ResizeObserver(() => {
      if (root.clientWidth === width) return;  // only the height changed
      width = root.clientWidth;
      clearTimeout(timer);
      timer = setTimeout(drawAll, 120);
    }).observe(root);
    load();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - loadedAt > 10 * 60 * 1000) load();
  });
})();
