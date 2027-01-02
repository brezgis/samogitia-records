/* The woven masthead: title, years and reading position on one sash. Warp runs along the band,
   one stitch per cell. The range input (#scrub) lies over the years, so it stays a real slider. */
(function () {
  const G = window.SASH_GLYPHS, ROWS = 25, MID = 12;
  const MARKS = { '\u030c': 'caron', '\u0301': 'acute', '\u0307': 'dot', '\u0304': 'macron', '\u0328': 'ogonek' };
  const C = { ground: '#e9e4d3', shade: '#cfc8b2', madder: '#9c231f', spruce: '#2f5a4b', soot: '#231d1a', faint: '#bfae94' };
  const wrap = document.getElementById('sash'), c1 = document.getElementById('sashA'), c2 = document.getElementById('sashB');
  const scrub = document.getElementById('scrub'), SP = window.SPREADS, years = [];
  SP.forEach((m, i) => { if (m.y && !years.some(q => q.y === m.y)) years.push({ y: m.y, i }); });
  years.sort((a, b) => a.y - b.y);

  function letters(text, top, gap) {           // -> cells [x, y] and the width
    const out = []; let x = 0;
    for (const ch of text) {
      if (ch === ' ') { x += 5; continue; }
      const [b, ...ms] = ch.normalize('NFD'), g = G[b], w = g[0].length;
      const put = (rows, ox, oy) => rows.forEach((r, j) => [...r].forEach((v, i) => { if (v === '#') out.push([x + ox + i, oy + j]); }));
      put(g, 0, top);
      for (const m of ms) { const a = G[MARKS[m]], aw = a[0].length; m === '\u0328' ? put(a, w - aw, top + g.length) : put(a, (w - aw) >> 1, top - 3); }
      x += w + gap;
    }
    return { cells: out, w: x - gap };
  }
  const TITLE = letters('ŽEMAIČIŲ METRIKAI', 6, 2);

  /* A different figure for each year, the way a sash changes as it goes. Each is drawn about its own
     centre, r cells to either side; only whole figures are woven, centred in the room there is. */
  const abs = Math.abs, FIG = [
    { r: 7, f: (x, y) => { const d = abs(x) + abs(y); return d <= 1 || d === 4 || d === 7; } },
    { r: 9, f: (x, y) => abs(y - (abs(x) - 5)) <= 1 && abs(x) <= 9 || abs(x) + abs(y - 4) <= 2 },
    { r: 7, f: (x, y) => { const a = abs(x), b = abs(y); return a <= 7 && b <= 7 && abs(a - b) <= 1 && a + b > 2 || a + b <= 1; } },
    { r: 10, f: (x, y) => { const a = abs(x), b = abs(y); return b <= 7 && b >= a + 2 || abs(8 - a) + b <= 2; } },
  ];
  const GAP = 3, lozenge = r => ({ r, f: (x, y) => { const d = abs(x) + abs(y); return d === r || r > 3 && d <= 1 || r > 5 && d === r - 3; } });
  function weave(from, to, fig) {              // -> a test for the cells between from and to (to not included)
    const room = to - from; let g = fig;
    if (room < 2 * g.r + 1) { const r = Math.min(7, (room - 1) >> 1); if (r < 2) return () => false; g = lozenge(r); }   // no room for the year's own figure: one small lozenge
    const w = 2 * g.r + 1, n = Math.floor((room + GAP) / (w + GAP)), start = from + ((room - n * w - (n - 1) * GAP) >> 1);
    return (x, y) => { const k = Math.floor((x - start) / (w + GAP)), c = x - start - k * (w + GAP) - g.r; return k >= 0 && k < n && c <= g.r && g.f(c, y); };
  }
  const noise = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };

  function paint(cv, W, cell, r0, r1, colour) {
    const n = Math.ceil(W / cell), H = Math.round((r1 - r0) * cell), dpr = Math.min(3, devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    g.fillStyle = C.shade; g.fillRect(0, 0, W, H);
    for (let y = r0; y < r1; y++) for (let x = 0; x < n; x++) {
      const col = colour(x, y), px = x * cell, py = (y - r0) * cell, k = noise(x >> 2, y);
      g.fillStyle = col || C.ground; g.beginPath();
      if (col) g.roundRect(px - .1, py + cell * .05, cell * .98, cell * .9, cell * .28);
      else g.roundRect(px + ((y & 1) ? cell * .5 : 0), py + cell * .1, cell * .94, cell * .8, cell * .3);
      g.fill();
      g.fillStyle = k > .5 ? `rgba(255,255,255,${(k - .5) * .22})` : `rgba(20,10,0,${(.5 - k) * .2})`;
      g.fill();
    }
    return H;
  }
  const edge = y => (y === 0 || y === ROWS - 1) ? C.soot : (y === 1 || y === ROWS - 2) ? C.madder : null;
  let box = null;

  function strip(x0, n, read) {                       // colour of a cell in the years' part, which starts at cell x0 and is n long
    const last = SP.length - 1, at = i => Math.round(i / last * (n - 1));
    const lab = new Map(), marks = [];
    const room = years.map((q, k) => (k + 1 < years.length ? at(years[k + 1].i) : n) - at(q.i)).sort((a, b) => a - b), brief = room[Math.min(1, room.length - 1)] < 38;   // all in full or all short
    years.forEach((q, k) => {
      const s = at(q.i), e = k + 1 < years.length ? at(years[k + 1].i) : n;
      let L = null;
      const t = letters(brief ? String(q.y).slice(2) : String(q.y), MID - 4, 1); if (t.w + 4 <= e - s) L = t;
      if (L) for (const [x, y] of L.cells) lab.set((s + 2 + x) + ',' + y, 1);
      const from = s + (L ? L.w + 5 : 2); marks.push({ e, from, on: weave(from, e - 1, FIG[k % FIG.length]) });
    });
    return (X, y) => {
      const x = X - x0; if (x < 0 || x >= n) return null;
      if (lab.has(x + ',' + y)) return C.spruce;
      const m = marks.find(q => x >= q.from && x < q.e - 1);
      return m && m.on(x, y - MID) ? (read ? C.madder : C.faint) : null;
    };
  }
  /* The cloth is woven twice, all read and all unread, whenever the width changes; a move along it
     only lays the one over the other up to the place, and the two notches. */
  let made = null, madeFor = '';
  function weaveAll() {
    const W = document.documentElement.clientWidth, b = document.getElementById('book').getBoundingClientRect();
    const key = [W, b.left, b.right, devicePixelRatio].join(); if (key === madeFor) return; madeFor = key;
    const left = b.left, right = b.right, narrow = W <= 860, set = new Set(TITLE.cells.map(c => c.join()));
    const cell = narrow ? (right - left) / (TITLE.w + 1) : Math.max(2.6, Math.min(3.5, W / 440));
    const ox = Math.round(left / cell), inTitle = (x, y) => set.has((x - ox) + ',' + y) ? C.madder : null;
    const x0 = narrow ? ox : ox + TITLE.w + 12, n = Math.floor(right / cell) - x0, r0 = narrow ? 2 : 0, e2 = y => (y === 2 || y === ROWS - 3) ? C.soot : null;
    c2.hidden = !narrow;
    const top = narrow ? paint(c1, W, cell, 0, ROWS, (x, y) => edge(y) || inTitle(x, y)) + 8 : 0;
    const two = [false, true].map(read => { const s = strip(x0, n, read), cv = document.createElement('canvas'); cv.h = paint(cv, W, cell, r0, ROWS - r0, narrow ? (x, y) => e2(y) || s(x, y) : (x, y) => edge(y) || inTitle(x, y) || s(x, y)); return cv; });
    const to = narrow ? c2 : c1; to.width = two[0].width; to.height = two[0].height; to.style.width = W + 'px'; to.style.height = two[0].h + 'px';
    made = { two, to, cell, x0, n, r0, k: two[0].width / W };
    Object.assign(scrub.style, { left: x0 * cell - 6 + 'px', top: top + 'px', width: n * cell + 12 + 'px', height: two[0].h + 'px' });
  }
  function draw() {
    weaveAll();
    const { two, to, cell, x0, n, r0, k } = made, g = to.getContext('2d'), now = Math.round((scrub.value - 1) / (SP.length - 1) * (n - 1)), cut = Math.round((x0 + now + 1) * cell * k);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(two[0], 0, 0); g.drawImage(two[1], 0, 0, cut, to.height, 0, 0, cut, to.height);
    g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = C.soot;
    for (let d = 0; d < 3; d++) for (let x = now - 3 + d; x <= now + 3 - d; x++) for (const y of [2 + d, ROWS - 3 - d]) { g.beginPath(); g.roundRect((x0 + x) * cell, (y - r0) * cell + cell * .05, cell * .98, cell * .9, cell * .28); g.fill(); }
  }
  window.drawSash = draw;
  let due = 0; const soon = () => { cancelAnimationFrame(due); due = requestAnimationFrame(draw); };
  scrub.max = SP.length; draw(); addEventListener('resize', soon); scrub.addEventListener('input', soon);
})();
