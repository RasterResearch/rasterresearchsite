{
  const css = (el, name) => getComputedStyle(el).getPropertyValue(name).trim();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const themeWatchers = [];
  const onTheme = fn => themeWatchers.push(fn);
  const themeObs = new MutationObserver(() => themeWatchers.forEach(f => f()));
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => themeWatchers.forEach(f => f()));

  /* resolve a CSS colour token to something canvas understands */
  const probe = document.createElement('span');
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const colour = token => { probe.style.color = `var(${token})`; return getComputedStyle(probe).color; };


  /* ---------- theme toggle: light by default, remembered per browser ---------- */
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const root = document.documentElement;
    const label = toggle.querySelector('.tlabel');
    const sync = () => {
      const dark = root.dataset.theme === 'dark';
      toggle.setAttribute('aria-pressed', String(dark));
      if (label) label.textContent = dark ? 'Light mode' : 'Dark mode';
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    };
    toggle.addEventListener('click', () => {
      const dark = root.dataset.theme !== 'dark';
      root.dataset.theme = dark ? 'dark' : 'light';
      try { localStorage.setItem('rr-theme', dark ? 'dark' : 'light'); } catch (e) { /* storage unavailable: choice lasts for this page only */ }
      sync();
    });
    onTheme(sync);
    sync();
  }

  /* ---------- hero: a raster scan of a continuous field ---------- */
  const canvas = document.getElementById('raster');
  if (canvas) {
    const box = canvas.parentElement;
    let rowsDone = 0, start = null, animating = !reduced;
    let grid = null;

    const field = (x, y, W, H) => {
      /* ripples spreading from one point, the way a dropped stone disturbs a still surface */
      const s = Math.max(W, H);
      const d = Math.hypot(x - W * 0.6, y - H * 0.52) / s;
      const ripple = Math.cos(d * Math.PI * 2 * 5.2 - 0.4) * Math.exp(-d * 1.5);
      const v = 0.5 + 0.48 * ripple - 0.12 * (y / H - 0.5);
      return Math.max(0, Math.min(1, v));
    };
    const noise = (r, c) => { const t = Math.sin(r * 127.1 + c * 311.7) * 43758.5453; return t - Math.floor(t); };

    const build = () => {
      const W = box.clientWidth, H = box.clientHeight;
      const cell = W < 520 ? 10 : W < 980 ? 12 : 14;
      const cols = Math.floor(W / cell), rows = Math.floor(H / cell);
      const ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
      const cells = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = ox + (c + 0.5) * cell, y = oy + (r + 0.5) * cell;
          const v = field(x, y, W, H);
          const gap = v > 0.4 && noise(r, c) < 0.02;
          cells.push({ r, x, y, v, gap });
        }
      }
      grid = { W, H, cell, rows, oy, cells };
    };

    const draw = (upTo, beam) => {
      const { W, H, cell, rows, oy, cells } = grid;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const ink = colour('--raster'), mag = colour('--mag'), beamCol = colour('--raster');
      ctx.fillStyle = ink;
      ctx.beginPath();
      for (const p of cells) {
        if (p.r >= upTo || p.gap) continue;
        const rad = 0.5 * cell * Math.sqrt(p.v) * 0.96;
        if (rad < 0.35) continue;
        ctx.moveTo(p.x + rad, p.y);
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.strokeStyle = mag;
      ctx.lineWidth = 1.5;
      for (const p of cells) {
        if (p.r >= upTo || !p.gap) continue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, cell * 0.3, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (beam && upTo < rows) {
        const y = oy + upTo * cell;
        ctx.fillStyle = beamCol;
        ctx.fillRect(0, y - 1, W, 2);
      }
    };

    const tick = t => {
      if (start === null) start = t;
      const dur = 2600;
      const k = Math.min(1, (t - start) / dur);
      rowsDone = Math.ceil(grid.rows * k);
      draw(rowsDone, true);
      if (k < 1) requestAnimationFrame(tick); else { animating = false; draw(grid.rows, false); }
    };

    const heroResize = new ResizeObserver(() => {
      build();
      if (!animating) draw(grid.rows, false);
    });
    heroResize.observe(box);
    build();
    if (animating) requestAnimationFrame(tick); else draw(grid.rows, false);
    onTheme(() => { if (grid && !animating) draw(grid.rows, false); });
  }

  /* ---------- the rastrum: five staff lines drawn as samples ---------- */
  const staff = document.getElementById('staff');
  if (staff) {
    const cols = 34, lines = 5;
    let dots = '';
    for (let i = 0; i < lines; i++) {
      for (let j = 0; j < cols; j++) {
        const x = 12 + j * 16, y = 18 + i * 22;
        const v = 0.5 + 0.5 * Math.sin(j * 0.42 + i * 0.9) * Math.cos(j * 0.11 - i * 0.35);
        if (i === 2 && j === 21) { dots += `<circle cx="${x}" cy="${y}" r="5" class="ring"/>`; continue; }
        dots += `<circle cx="${x}" cy="${y}" r="${(1.4 + 5.2 * v).toFixed(2)}"/>`;
      }
    }
    staff.innerHTML = dots;
  }

  /* ---------- SHA-256 helpers ---------- */
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  const sha = async data => {
    if (!(window.crypto && crypto.subtle)) throw new Error('This browser cannot compute SHA-256 here. Open the page over https.');
    return hex(await crypto.subtle.digest('SHA-256', data));
  };
  const shaText = text => sha(new TextEncoder().encode(text));
  const groups = h => h.match(/.{1,8}/g).join(' ');

  /* ---------- home: one character changes the whole fingerprint ---------- */
  const demo = document.getElementById('demo-text');
  if (demo) {
    const outA = document.getElementById('demo-a'), outB = document.getElementById('demo-b'), diff = document.getElementById('demo-diff');
    const original = demo.defaultValue;
    let base = '';
    const paint = (el, h, ref) => {
      el.textContent = '';
      [...h].forEach((ch, i) => {
        const s = document.createElement('span');
        s.textContent = ch;
        if (ref && ref[i] !== ch) s.className = 'changed';
        el.appendChild(s);
        if (i % 8 === 7 && i < 63) el.appendChild(document.createTextNode(' '));
      });
    };
    const update = async () => {
      try {
        const h = await shaText(demo.value);
        paint(outB, h, base);
        const n = [...h].filter((c, i) => c !== base[i]).length;
        diff.textContent = demo.value === original
          ? 'Identical text, identical fingerprint. Now change one character.'
          : `${n} of 64 characters changed.`;
      } catch (e) { diff.textContent = e.message; }
    };
    shaText(original).then(h => { base = h; paint(outA, h); update(); }).catch(e => { diff.textContent = e.message; });
    demo.addEventListener('input', update);
    document.getElementById('demo-reset').addEventListener('click', () => { demo.value = original; update(); demo.focus(); });
  }

  /* ---------- seals: ledger and verifier ---------- */
  const ledgerEl = document.getElementById('ledger-body');
  if (ledgerEl) {
    let seals = [];
    try { seals = JSON.parse(document.getElementById('seals').textContent || '[]'); } catch (e) { seals = []; }
    const count = document.getElementById('seal-count');
    count.textContent = seals.length === 1 ? '1 seal' : `${seals.length} seals`;
    if (!seals.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.className = 'empty';
      td.textContent = 'No seals are listed yet. Each study will appear here, with its fingerprint, before it runs.';
      tr.appendChild(td);
      ledgerEl.appendChild(tr);
    }
    seals.forEach(s => {
      const tr = document.createElement('tr');
      tr.id = 'seal-' + String(s.id || '').replace(/[^A-Za-z0-9-]/g, '');
      const cells = [
        ['ID', s.id, 'nowrap'],
        ['What it seals', s.title],
        ['Published', s.published, 'nowrap'],
        ['SHA-256', s.sha256 ? groups(String(s.sha256).toLowerCase()) : '', 'hash'],
      ];
      cells.forEach(([l, v, cls]) => {
        const td = document.createElement('td');
        td.dataset.l = l;
        td.textContent = v || '';
        if (cls) td.className = cls;
        tr.appendChild(td);
      });
      const rel = document.createElement('td');
      rel.dataset.l = 'Released text';
      if (s.released_url && /^https?:\/\//.test(s.released_url)) {
        const a = document.createElement('a');
        a.href = s.released_url;
        a.textContent = s.released_on ? `Released ${s.released_on}` : 'Released';
        rel.appendChild(a);
      } else {
        rel.textContent = 'Sealed, not yet released';
        rel.className = 'small';
      }
      tr.appendChild(rel);
      ledgerEl.appendChild(tr);
    });

    const result = document.getElementById('verify-result');
    const shown = document.getElementById('verify-hash');
    const report = (h, source) => {
      shown.textContent = groups(h);
      const hit = seals.find(s => String(s.sha256 || '').toLowerCase().replace(/\s/g, '') === h);
      result.className = hit ? 'verdict match' : 'verdict nomatch';
      result.textContent = hit
        ? `Match. This ${source} is exactly the text sealed as ${hit.id}, published ${hit.published}.`
        : `No seal in this ledger has this fingerprint. If you expected one, check that the ${source} is the original, unedited file.`;
    };
    const fail = e => { result.className = 'verdict nomatch'; result.textContent = e.message; shown.textContent = ''; };
    const file = document.getElementById('verify-file');
    const drop = document.getElementById('drop');
    const handle = async f => {
      if (!f) return;
      document.getElementById('file-name').textContent = f.name;
      try { report(await sha(await f.arrayBuffer()), 'file'); } catch (e) { fail(e); }
    };
    file.addEventListener('change', () => handle(file.files[0]));
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => handle(e.dataTransfer.files[0]));
    document.getElementById('verify-text-btn').addEventListener('click', async () => {
      const t = document.getElementById('verify-text').value;
      if (!t) { fail(new Error('Paste the sealed text first.')); return; }
      try { report(await shaText(t), 'text'); } catch (e) { fail(e); }
    });
    document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
      const src = document.getElementById(b.dataset.copy);
      try { await navigator.clipboard.writeText(src.textContent.trim()); b.textContent = 'Copied'; }
      catch (e) { b.textContent = 'Select and copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1800);
    }));
  }
}
