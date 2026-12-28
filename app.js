// Drawings for the buy-and-burn tracker. Every value comes from the tracker file's datasets.
// BT_TOKENS share the indexed charts; DEX and LEND have their own ('own-line'), as their rise since launch would flatten them.
const BT_TOKENS = ['PTS', 'PCOCK', 'uP', 'uPX', 'PRVX', '9MM', 'PLSX'];
const btColor = (i) => dash.colors[i % dash.colors.length];

const btFmt = {
  usd(v) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v);
    if (a >= 1e9) return '$' + (v / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
    if (a >= 1e4) return '$' + (v / 1e3).toFixed(1) + 'K';
    if (a >= 100) return '$' + Math.round(v).toLocaleString('en-US');
    if (a >= 1) return '$' + v.toFixed(2);
    if (a === 0) return '$0';
    return '$' + Number(v.toPrecision(2)).toString();
  },
  price(v) {
    if (v == null || !isFinite(v)) return '—';
    if (v >= 1) return '$' + v.toFixed(2);
    return '$' + Number(v.toPrecision(4)).toFixed(Math.min(12, Math.max(2, 3 - Math.floor(Math.log10(v)))));
  },
  num(v) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v);
    if (a >= 1e12) return (v / 1e12).toFixed(2) + 'T';
    if (a >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (a >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (a >= 1e4) return (v / 1e3).toFixed(1) + 'K';
    if (a >= 1) return v.toLocaleString('en-US', {maximumFractionDigits: 2});
    if (a === 0) return '0';
    return Number(v.toPrecision(2)).toString();
  },
  int(v) { return v == null || !isFinite(v) ? '—' : Math.round(v).toLocaleString('en-US'); },
  pct(v) {
    if (v == null || !isFinite(v)) return '—';
    const a = Math.abs(v);
    const s = a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2);
    return (v > 0 ? '+' : '') + s + '%';
  },
  share(v) {
    if (v == null || !isFinite(v)) return '—';
    if (v === 0) return '0%';
    const a = Math.abs(v);
    if (a >= 10) return v.toFixed(1) + '%';
    if (a >= 0.01) return v.toFixed(2) + '%';
    if (a >= 0.0001) return v.toFixed(4) + '%';
    return '<0.0001%';
  },
  day(d) { return d3.utcFormat('%b %-d')(new Date(d + 'T00:00:00Z')); },
  et(isoTime) {
    return new Date(isoTime).toLocaleString('en-US', {timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
  },
  short(a) { return a ? a.slice(0, 6) + '…' + a.slice(-4) : ''; },
};

function btSafeLink(url, label) {
  const a = document.createElement('a');
  if (/^https:\/\//.test(url)) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  a.textContent = label;
  return a;
}

function btCell(tr, text, cls) {
  const td = document.createElement('td');
  if (text instanceof Node) td.append(text); else td.textContent = text;
  if (cls) td.className = cls;
  tr.append(td);
  return td;
}

function btTone(v) { return v == null ? '' : v > 0 ? 'bt-ok' : v < 0 ? 'bt-bad' : ''; }

function btTableState(tbody, s, cols, what) {
  tbody.replaceChildren();
  if (s.status === 'ok') return true;
  if (s.status === 'error') {
    const tr = document.createElement('tr');
    const td = btCell(tr, `Could not load ${what}.`, 'bt-err bt-l');
    td.colSpan = cols;
    tbody.append(tr);
  }
  return false;
}

// ---- single values ---------------------------------------------------------
function btText(name, id, pick, format) {
  dash.draw(name, (el) => {
    const s = dash.data(id);
    if (s.status === 'loading') return;
    el.classList.remove('dash-skeleton');
    if (s.status !== 'ok') { el.textContent = '—'; return; }
    const v = pick(s.data, el);
    el.textContent = v == null ? '—' : format(v);
  });
}
const btRow = (key, val) => (data) => data.find((r) => r[key] === val);
const btPick = (key, val, field) => (data) => { const r = btRow(key, val)(data); return r ? r[field] : null; };
const btSelf = (v) => String(v);

btText('lead24-token', 'summary', btPick('rank24h', 1, 'token'), btSelf);
btText('lead24-usd', 'summary', btPick('rank24h', 1, 'burnedUsd24h'), btFmt.usd);
btText('lead30-token', 'summary', btPick('rank30d', 1, 'token'), btSelf);
btText('lead30-usd', 'summary', btPick('rank30d', 1, 'burnedUsd30d'), btFmt.usd);
btText('grow-token', 'summary', btPick('rankGrowth30d', 1, 'token'), btSelf);
btText('grow-pct', 'summary', btPick('rankGrowth30d', 1, 'priceChg30d'), btFmt.pct);
btText('win-end', 'run', (d) => d[0] && d[0].windowEnd, btSelf);
btText('win-b0', 'run', (d) => d[0] && d[0].startBlock, btFmt.int);
btText('win-b1', 'run', (d) => d[0] && d[0].endBlock, btFmt.int);
btText('win-pls', 'run', (d) => d[0] && d[0].plsUsd, btFmt.price);
btText('k1-usd', 'summary', btPick('rank24h', 1, 'burnedUsd24h'), btFmt.usd);
btText('k1-token', 'summary', btPick('rank24h', 1, 'token'), btSelf);
btText('k1-amount', 'summary', btPick('rank24h', 1, 'burned24h'), btFmt.num);
btText('k2-pct', 'summary', btPick('rankMcap30d', 1, 'burnedPctMcap30d'), btFmt.share);
btText('k2-token', 'summary', btPick('rankMcap30d', 1, 'token'), btSelf);
btText('k2-usd', 'summary', btPick('rankMcap30d', 1, 'burnedUsd30d'), btFmt.usd);
btText('k2-mcap', 'summary', btPick('rankMcap30d', 1, 'mcapUsd'), btFmt.usd);
btText('k3-pct', 'summary', btPick('rankGrowth30d', 1, 'priceChg30d'), btFmt.pct);
btText('k3-token', 'summary', btPick('rankGrowth30d', 1, 'token'), btSelf);
btText('k3-price', 'summary', btPick('rankGrowth30d', 1, 'priceUsd'), btFmt.price);
btText('mtot', 'summary', (data, el) => { const r = btRow('token', el.dataset.token)(data); return r ? r.burnedUsd30d : null; }, btFmt.usd);
btText('since-x', 'summary', (data, el) => { const t = el.dataset.where.split('=')[1]; const r = btRow('token', t)(data); return r ? r.priceXSinceFirstClose : null; }, (v) => (v >= 10 ? btFmt.int(v) : v.toFixed(1)));
btText('st-usd', 'stashSummary', (d) => d[0] && d[0].holdingsUsd, btFmt.usd);
btText('st-n', 'stashSummary', (d) => d[0] && d[0].tokensHeld, btFmt.int);
btText('st-out', 'stashSummary', (d) => d[0] && d[0].outflowsEver, btFmt.int);
btText('st-in24', 'stashSummary', (d) => d[0] && d[0].inflows24h, btFmt.int);
const btBigBurn = (r) => r.usd >= 0.01;
const btRecentBurns = (d) => d.filter(btBigBurn).slice(0, 60);
btText('burns-total', 'burns', (d) => d.filter(btBigBurn).length, btFmt.int);
btText('burns-shown', 'burns', (d) => btRecentBurns(d).length, btFmt.int);

// Which takeaway sentence shows: a leader with burns, or none at all.
dash.draw('lede-switch', () => {
  const s = dash.data('summary');
  if (s.status !== 'ok') return;
  const lead = s.data.find((r) => r.rank24h === 1);
  const burned = !!lead && (lead.burnedUsd24h || 0) > 0;
  document.querySelectorAll('#takeaway .bt-s-burn').forEach((n) => { n.hidden = !burned; });
  document.querySelectorAll('#takeaway .bt-s-none').forEach((n) => { n.hidden = burned; });
  // Notes on a token too young for 30-day changes, gone once it has them.
  document.querySelectorAll('.bt-s-new').forEach((n) => {
    const r = s.data.find((x) => x.token === n.dataset.token);
    n.hidden = !(r && r.launchedAt && r.priceChg30d == null);
  });
});

// ---- tables ----------------------------------------------------------------
dash.draw('t24', (tbody) => {
  const s = dash.data('summary');
  if (!btTableState(tbody, s, 10, 'the summary')) return;
  for (const r of [...s.data].sort((a, b) => a.rank24h - b.rank24h)) {
    const tr = document.createElement('tr');
    tr.dataset.key = r.token;
    btCell(tr, r.token);
    btCell(tr, btFmt.num(r.burned24h));
    btCell(tr, btFmt.usd(r.burnedUsd24h));
    btCell(tr, r.ownStatus === 'None found' ? 'none' : btFmt.usd(r.ownBurnUsd24h), r.ownStatus === 'None found' ? 'bt-muted' : '');
    btCell(tr, btFmt.share(r.burnedPctSupply24h));
    btCell(tr, btFmt.price(r.priceUsd));
    btCell(tr, btFmt.pct(r.priceChg24h), btTone(r.priceChg24h));
    btCell(tr, btFmt.usd(r.liquidityUsd));
    btCell(tr, btFmt.pct(r.liqChg24h), btTone(r.liqChg24h));
    btCell(tr, r.ownStatus, 'bt-l ' + (r.ownStatus === 'Active' ? 'bt-ok' : r.ownStatus === 'None found' ? 'bt-muted' : 'bt-warn'));
    tbody.append(tr);
  }
});

dash.draw('t30', (tbody) => {
  const s = dash.data('summary');
  if (!btTableState(tbody, s, 14, 'the summary')) return;
  for (const r of [...s.data].sort((a, b) => a.rank30d - b.rank30d)) {
    const tr = document.createElement('tr');
    tr.dataset.key = r.token;
    const own = r.ownStatus !== 'None found';
    btCell(tr, r.token);
    btCell(tr, btFmt.usd(r.burnedUsd30d));
    btCell(tr, r.ownShare30d == null ? '—' : btFmt.share(r.ownShare30d), r.ownShare30d == null ? 'bt-muted' : '');
    btCell(tr, own ? btFmt.num(r.ownSpendPls30d) : 'none', own ? '' : 'bt-muted');
    btCell(tr, own ? btFmt.usd(r.ownSpendUsd30d) : 'none', own ? '' : 'bt-muted');
    btCell(tr, btFmt.share(r.burnedPctSupply30d));
    btCell(tr, btFmt.share(r.burnedPctMcap30d));
    btCell(tr, btFmt.pct(r.priceChg7d), btTone(r.priceChg7d));
    btCell(tr, btFmt.pct(r.priceChg30d), btTone(r.priceChg30d));
    btCell(tr, btFmt.usd(r.mcapUsd));
    btCell(tr, btFmt.pct(r.mcapChg30d), btTone(r.mcapChg30d));
    btCell(tr, btFmt.pct(r.liqChg30d), btTone(r.liqChg30d));
    btCell(tr, btFmt.int(r.holders));
    btCell(tr, btFmt.share(r.burnedPctAllTime));
    tbody.append(tr);
  }
});

dash.draw('stash-rows', (tbody) => {
  const s = dash.data('stash');
  if (!btTableState(tbody, s, 5, 'the holdings')) return;
  const rows = [...s.data].sort((a, b) => (b.usd || 0) - (a.usd || 0)).slice(0, 15);
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.dataset.key = r.address;
    btCell(tr, r.symbol || '?');
    btCell(tr, btFmt.num(r.amount));
    btCell(tr, btFmt.usd(r.usd), r.usd == null ? 'bt-muted' : '');
    btCell(tr, r.priceSource, 'bt-l bt-muted');
    btCell(tr, btSafeLink('https://scan.pulsechain.com/address/' + r.address, btFmt.short(r.address)), 'bt-l');
    tbody.append(tr);
  }
});

dash.draw('burn-rows', (tbody) => {
  const s = dash.data('burns');
  if (!btTableState(tbody, s, 7, 'the burns')) return;
  const rows = btRecentBurns(s.data);
  if (!rows.length) {
    const tr = document.createElement('tr');
    btCell(tr, 'No burns worth at least one cent in the last 7 days.', 'bt-l bt-muted').colSpan = 7;
    tbody.append(tr);
    return;
  }
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.dataset.key = r.tx;
    btCell(tr, btFmt.et(r.time));
    btCell(tr, r.token, 'bt-l');
    btCell(tr, btFmt.num(r.amount));
    btCell(tr, btFmt.usd(r.usd));
    btCell(tr, r.kind, 'bt-l ' + (r.kind === 'Own buy-and-burn' ? 'bt-ok' : 'bt-muted'));
    btCell(tr, r.fromLabel || btFmt.short(r.from), 'bt-l');
    btCell(tr, btSafeLink('https://scan.pulsechain.com/tx/' + r.tx, btFmt.short(r.tx)), 'bt-l');
    tbody.append(tr);
  }
});

dash.draw('mech-rows', (tbody) => {
  const s = dash.data('mechanisms');
  if (!btTableState(tbody, s, 3, 'the burn mechanisms')) return;
  for (const r of s.data) {
    const tr = document.createElement('tr');
    tr.dataset.key = r.token;
    btCell(tr, r.token);
    btCell(tr, r.ownBurners, 'bt-l bt-wrap');
    btCell(tr, r.mechanism, 'bt-l bt-wrap');
    tbody.append(tr);
  }
});

// ---- LibertySwap ---------------------------------------------------------------
// Colors follow the token: PCOCK as in the shared charts, DEX and LEND as in their own.
const BT_LIBERTY = [{t: 'PCOCK', c: 1}, {t: 'DEX', c: 0}, {t: 'LEND', c: 2}];
document.querySelectorAll('.bt-sw[data-c]').forEach((sw) => { sw.style.backgroundColor = btColor(Number(sw.dataset.c)); });

const btLvFmt = {
  usd: btFmt.usd, share: btFmt.share, num: btFmt.num,
  delta: (v) => (v > 0 ? '+' : v < 0 ? '\u2212' : '') + btFmt.num(Math.abs(v)),
};
dash.draw('lv', (el) => {
  const s = dash.data('summary');
  if (s.status === 'loading') return;
  el.classList.remove('dash-skeleton');
  const r = s.status === 'ok' ? s.data.find((x) => x.token === el.dataset.token) : null;
  const v = r ? r[el.dataset.field] : null;
  el.textContent = v == null ? '—' : btLvFmt[el.dataset.fmt](v);
});

// A period with a day not read in full has no total.
dash.draw('liberty-missing', () => {
  const s = dash.data('summary');
  if (s.status !== 'ok') return;
  const p = s.data.find((r) => r.token === 'PCOCK');
  const miss = !!p && ['24h', '7d', '30d'].some((n) => p['libertyBuyUsd' + n] == null);
  document.querySelectorAll('.bt-s-miss').forEach((n) => { n.hidden = !miss; });
});

// How one period's buying splits between the three tokens; the cells beside it carry the figures.
dash.draw('lsplit', (el) => {
  const s = dash.data('summary');
  el.replaceChildren();
  if (s.status !== 'ok') return;
  const parts = BT_LIBERTY.map(({t, c}) => {
    const r = s.data.find((x) => x.token === t);
    return {t, c, v: (r && r['libertyShare' + el.dataset.period]) || 0};
  }).filter((p) => p.v > 0);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', parts.length ? parts.map((p) => `${p.t} ${btFmt.share(p.v)}`).join(', ') : 'nothing bought');
  for (const p of parts) {
    const seg = document.createElement('span');
    seg.style.flex = `${p.v} 1 0`;
    seg.style.backgroundColor = btColor(p.c);
    el.append(seg);
  }
});

function btRoundTop(x, y, w, h, r) {
  const k = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + k}Q${x},${y} ${x + k},${y}H${x + w - k}Q${x + w},${y} ${x + w},${y + k}V${y + h}Z`;
}

// Daily bars stacked by token, for a month or for years. `usd` shows dollars, `share` each day's split of
// 100%; the same margins line the days of both up. o: {dates, parts: [{t, c}], value(date, token), max, kind,
// lines(date) -> the tooltip's lines, each a list of nodes and texts, over: the days taller than max}.
function btStack(el, o) {
  const {dates, parts, kind, over = []} = o;
  const W = Math.max(240, el.clientWidth), H = 220, bottom = 24, top = 8;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const y = d3.scaleLinear().domain([0, kind === 'share' ? 100 : o.max]).range([H - bottom, top]);
  if (kind === 'usd') y.nice(4);
  const marks = kind === 'share' ? [0, 25, 50, 75, 100] : y.ticks(4);
  const tick = kind === 'share' ? (v) => v + '%' : (v) => (v >= 1e4 ? '$' + v / 1e3 + 'K' : '$' + v.toLocaleString('en-US'));
  const yAxis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).tickValues(marks).tickFormat(tick).tickSize(0));
  yAxis.select('.domain').remove();
  let left = 40;
  yAxis.selectAll('text').each(function () { left = Math.max(left, this.getComputedTextLength()); });
  left = Math.ceil(left) + 10;
  yAxis.attr('transform', `translate(${left},0)`);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(marks).join('line')
    .attr('x1', left).attr('x2', W).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  const thin = (W - left) / dates.length < 6;  // too many days for gaps and round tops
  const x = d3.scaleBand().domain(dates).range([left + 2, W]).padding(thin ? 0 : 0.2);
  const room = Math.max(2, Math.floor((W - left) / 70));
  const step = Math.max(1, Math.ceil(dates.length / room));
  const firsts = dates.filter((d) => d.endsWith('-01')), every = Math.max(1, Math.ceil(firsts.length / room));
  const days = dates.length <= 120 ? dates.filter((d, i) => i % step === 0) : firsts.filter((d, i) => i % every === 0);
  const name = dates.length <= 120 ? btFmt.day : (d) => d3.utcFormat('%b %Y')(new Date(d + 'T00:00:00Z'));
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - bottom})`)
    .call(d3.axisBottom(x).tickValues(days).tickFormat(name).tickSize(4));
  const bw = thin ? Math.max(1, x.bandwidth()) : Math.min(24, x.bandwidth()), gap = thin ? 0 : 2;
  const g = svg.append('g').attr('shape-rendering', thin ? 'crispEdges' : null);
  for (const d of dates) {
    const seen = parts.map(({t, c}) => ({t, c, v: o.value(d, t) || 0})).filter((p) => p.v > 0);
    const tall = over.includes(d), w = tall ? Math.max(2, bw) : bw;
    let base = 0;
    seen.forEach((p, i) => {
      // The gap comes off the top of the segment below it, so the stack ends exactly at its total.
      const last = i === seen.length - 1, y0 = Math.max(top, y(base)), y1 = Math.max(top, y(base + p.v)) + (last ? 0 : gap);
      const h = Math.max(1, y0 - y1), at = last ? y1 : y0 - h, bx = x(d) + (x.bandwidth() - w) / 2;
      if (last && !thin) g.append('path').attr('d', btRoundTop(bx, at, w, h, 4)).style('fill', btColor(p.c));
      else g.append('rect').attr('x', bx).attr('y', at).attr('width', w).attr('height', h).style('fill', btColor(p.c));
      base += p.v;
    });
  }
  // A day taller than the scale runs to the top edge and gets a white tip there.
  for (const d of over) g.append('rect').attr('x', x(d) + (x.bandwidth() - Math.max(2, bw)) / 2).attr('y', top - 4).attr('width', Math.max(2, bw)).attr('height', 4).style('fill', 'var(--color-fg)');
  const off = thin ? 0 : x.step() * 0.1;
  const hover = svg.append('rect').attr('y', top).attr('height', H - bottom - top).attr('width', Math.max(1, x.step())).style('fill', 'var(--cds-chart-grid)').style('opacity', 0);
  const tip = btTip(el);
  svg.append('rect').attr('x', left).attr('width', W - left).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const i = Math.max(0, Math.min(dates.length - 1, Math.floor((mx - x(dates[0]) + off) / x.step())));
      const d = dates[i];
      hover.attr('x', x(d) - off).style('opacity', 0.5);
      tip.replaceChildren();
      const add = (cls, ...nodes) => { const n = document.createElement('div'); if (cls) n.className = cls; n.append(...nodes); tip.append(n); };
      add('bt-tip-head', '24 h to ' + btFmt.day(d) + (dates.length > 120 ? ', ' + d.slice(0, 4) : '') + ', 8 AM ET');
      o.lines(d).forEach(([cls, ...nodes]) => add(cls, ...nodes));
      tip.hidden = false;
      btPlaceTip(el, tip, mx, 90);
    })
    .on('pointerleave', () => { tip.hidden = true; hover.style('opacity', 0); });
}
const btSwatch = (c) => { const i = document.createElement('i'); i.className = 'bt-sw'; i.style.backgroundColor = btColor(c); return i; };
const btBold = (text) => { const b = document.createElement('b'); b.textContent = text; return b; };
// Empties a chart's box and says what stands in for the chart. True when its data is there.
function btChartState(el, s, cls) {
  el.replaceChildren();
  el.className = cls + (s.status === 'error' ? ' bt-err' : '');
  if (s.status === 'error') el.textContent = 'Could not load.';
  else if (s.status !== 'ok') el.textContent = '—';
  return s.status === 'ok';
}

// LibertySwap's buying per day: PCOCK at the bottom, then DEX, then LEND.
function btLibertyDays(el, kind) {
  const s = dash.data('daily');
  if (!btChartState(el, s, 'bt-mini-chart bt-tall')) return;
  const dates = [...new Set(s.data.map((r) => r.date))].sort();
  const byDay = new Map(dates.map((d) => [d, {}]));
  for (const r of s.data) if (BT_LIBERTY.some((o) => o.t === r.token)) byDay.get(r.date)[r.token] = r;
  const cell = (d, t) => byDay.get(d)[t] || {};
  const spent = (d) => d3.sum(BT_LIBERTY, ({t}) => cell(d, t).libertyBuyUsd || 0);
  const wasRead = (d) => BT_LIBERTY.some(({t}) => cell(d, t).libertyBuyUsd != null);
  const max = d3.max(dates, spent) || 0;
  if (!max) { el.textContent = dates.some(wasRead) ? 'Nothing bought in these 30 days.' : 'No data yet.'; return; }
  btStack(el, {
    dates, parts: BT_LIBERTY, kind, max,
    value: (d, t) => cell(d, t)[kind === 'share' ? 'libertyShare' : 'libertyBuyUsd'],
    lines: (d) => {
      if (!wasRead(d)) return [['', 'Not read in full yet']];
      if (!spent(d)) return [['', 'Nothing bought']];
      const out = BT_LIBERTY.map(({t, c}) => {
        const r = cell(d, t);
        const more = kind === 'share' ? ` (${btFmt.usd(r.libertyBuyUsd)})` : r.libertyBuy > 0 ? ` (${btFmt.num(r.libertyBuy)})` : '';
        return ['', btSwatch(c), btBold(kind === 'share' ? btFmt.share(r.libertyShare) : btFmt.usd(r.libertyBuyUsd)), ` ${t}${more}`];
      });
      if (kind === 'share') out.push(['bt-tip-head', `of ${btFmt.usd(spent(d))} bought`]);
      return out;
    },
  });
}
dash.draw('liberty-share', (el) => btLibertyDays(el, 'share'));
dash.draw('liberty-days', (el) => btLibertyDays(el, 'usd'));

// PlusX's buy-and-burn per day since it began: uP at the bottom, uPX on top.
const BT_PLUSX = [{t: 'uP', c: 2}, {t: 'uPX', c: 3}];
const btRange = () => dash.params().plusxDays || 'all';

// Daily rows carry the date of the 8 AM Eastern close. Use actual instants, including across DST.
const btHour = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23'});
function btClose(day) {
  const noon = +day + 12 * 36e5;
  return noon + (8 - Number(btHour.format(noon))) * 36e5;
}

function btTotals(el, parts, range) {
  const s = dash.data('plusxDays'), run = dash.data('run');
  if (!btChartState(el, s.status === 'ok' ? run : s, 'bt-mini-chart bt-tall')) return;
  const rows = s.data.filter((r) => parts.some((p) => p.t === r.token));
  if (!run.data.length || !parts.every((p) => rows.some((r) => r.token === p.t))) { el.textContent = 'No data yet.'; return; }
  const last = Date.parse(run.data[0].windowEndUtc), day = +d3.utcDay.floor(last), DAY = 864e5;
  const first = d3.min(rows, (r) => Date.parse(r.date)) - DAY;
  const launch = d3.max(parts, (p) => p.launch);
  const start = range === 'launch' ? launch : btClose(range === 'all' ? first : day - Number(range) * DAY);
  const open = rows.filter((r) => r.to);
  // Quiet days carry totals forward. An unread day ends all four lines at the preceding close.
  const gap = rows.find((r) => !r.to && (r.spentUsd == null || r.burnedUsd == null) && btClose(Date.parse(r.date)) > start);
  const missing = gap && `Missing ${btFmt.day(gap.date)}, ${gap.date.slice(0, 4)}`;
  const current = parts.every((p) => open.some((r) => r.token === p.t && r.to === open[0].to));
  const to = gap ? btClose(Date.parse(gap.date) - DAY) : current ? Date.parse(open[0].to) : last;
  if (!(start < to)) { el.textContent = missing || 'No data yet.'; return; }
  const cells = new Map(rows.map((r) => [r.date + r.token, r]));
  const points = [{at: start}];
  for (const d of d3.utcDay.range(d3.utcDay.floor(start), day + DAY)) {
    const at = btClose(d);
    if (at > to) break;
    if (launch > points[points.length - 1].at && launch < at) points.push({at: launch});
    if (at > start) points.push({at, date: d.toISOString().slice(0, 10)});
  }
  if (to > last) points.push({at: to, date: open[0].date});
  const series = parts.flatMap((p) => [
    {...p, field: 'spentUsd', name: p.t + ' bought'},
    {...p, field: 'burnedUsd', name: p.t + ' burned', dashed: true},
  ]);
  for (const line of series) {
    let sum = 0;
    line.values = points.map((p) => {
      const r = cells.get(p.date + line.t);
      if (r) sum += r[line.field];
      return {at: p.at, sum};
    });
    line.total = sum;
  }

  const time = (at) => new Date(at).toLocaleString('en-US', {timeZone: 'America/New_York', month: 'short', day: 'numeric',
    year: 'numeric', hour: 'numeric', minute: '2-digit'}) + ' ET';
  const item = (line, amount, detail = false) => {
    const row = document.createElement('div'), sw = document.createElement('i');
    row.className = 'bt-sum';
    sw.style.borderColor = btColor(line.c);
    if (line.dashed) sw.style.borderTopStyle = 'dashed';
    const value = amount < 100 ? btFmt.usd(amount) : detail ? d3.format('$,.2f')(amount) : '$' + btFmt.int(amount);
    row.append(sw, line.name, btBold(value));
    return row;
  };
  const box = d3.select(el);
  const note = box.append('div').attr('class', 'bt-card-note');
  note.text('Running totals through ' + time(to) + (gap ? '. ' : to === last ? ' (last close)' : ''));
  if (gap) note.append('span').style('white-space', 'nowrap').text(missing + '.');
  const key = box.append('div').attr('class', 'bt-sums').node();
  for (const line of series) key.append(item(line, line.total));

  const W = Math.max(240, el.clientWidth), H = 220, bottom = H - 30;
  const plot = box.append('div').style('position', 'relative');
  const svg = plot.append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const y = d3.scaleLinear().domain([0, d3.max(series, (l) => l.total) || 1]).nice(4).range([bottom, 10]);
  const tick = (v) => v >= 1e3 ? '$' + v / 1e3 + 'K' : '$' + v;
  const axis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).ticks(4).tickFormat(tick).tickSize(0).tickPadding(8));
  axis.select('.domain').remove();
  const left = Math.ceil(axis.node().getBBox().width) + 16, right = W - 6;
  axis.attr('transform', `translate(${left},0)`);
  const x = d3.scaleUtc().domain([start, to]).range([left, right]);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', left).attr('x2', right).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  const room = Math.max(2, Math.floor((right - left) / 75)), months = to - start > DAY * 120;
  const ticks = points.filter((p) => p.date && p.at <= last && (!months || p.date.endsWith('-01')));
  const every = Math.max(1, Math.ceil(ticks.length / room));
  const marks = ticks.filter((p, i) => i % every === 0 && x(p.at) < W - 34).map((p) => p.at);
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${bottom})`)
    .call(d3.axisBottom(x).tickValues(marks).tickFormat(d3.utcFormat(months ? '%b %Y' : '%b %-d')).tickSize(4).tickPadding(9))
    .select('.domain').remove();
  const path = d3.line().x((p) => x(p.at)).y((p) => y(p.sum));
  for (const line of series) {
    const values = line.launch ? line.values.filter((p) => p.at >= line.launch) : line.values;
    if (!values.length) continue;
    const stroke = svg.append('path').attr('d', path(values)).attr('fill', 'none').attr('stroke', btColor(line.c)).attr('stroke-width', 2);
    // Keep the final dash visible even when the two totals separate only at the last reading.
    if (line.dashed) stroke.attr('stroke-dasharray', '6 4').attr('stroke-dashoffset', 6 - stroke.node().getTotalLength() % 10);
  }
  const guide = svg.append('line').attr('class', 'bt-ref').attr('y1', 10).attr('y2', bottom).style('opacity', 0);
  const tip = btTip(plot.node()), nearest = d3.bisector((p) => p.at).center;
  svg.append('rect').attr('width', W).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const i = nearest(points, +x.invert(mx)), at = points[i].at;
      guide.attr('x1', x(at)).attr('x2', x(at)).style('opacity', 1);
      const head = document.createElement('div'); head.className = 'bt-tip-head'; head.textContent = time(at);
      tip.replaceChildren(head, ...series.map((line) => item(line, line.values[i].sum, true)));
      for (const p of parts) if (at < p.launch) tip.append('Before ' + p.t + ' launched');
      tip.hidden = false;
      const side = mx + tip.offsetWidth + 12 > W ? mx - tip.offsetWidth - 24 : mx;
      btPlaceTip(plot.node(), tip, Math.max(left - 4, side), 90);
    })
    .on('pointerleave', () => { tip.hidden = true; guide.style('opacity', 0); });
}

dash.draw('liberty-lines', (el) => {
  const s = dash.data('summary');
  if (!btChartState(el, s, 'bt-mini-chart bt-tall')) return;
  const [pcock, dex] = BT_LIBERTY, launch = Date.parse(btPick('token', dex.t, 'launchedAt')(s.data));
  if (!launch) { el.textContent = 'No data yet.'; return; }
  btTotals(el, [{...dex, launch}, pcock], dash.params().libertyDays || 'launch');
});
dash.draw('plusx-lines', (el) => btTotals(el, BT_PLUSX, btRange()));

dash.draw('plusx-days', (el) => {
  const s = dash.data('plusxDays');
  if (!btChartState(el, s, 'bt-mini-chart bt-tall')) return;
  const {kind, field} = el.dataset;
  const rows = s.data.filter((r) => !r.to && BT_PLUSX.some((p) => p.t === r.token));
  if (!rows.length) { el.textContent = 'No data yet.'; return; }
  const cells = new Map(rows.map((r) => [r.date + r.token, r]));
  const run = dash.data('run'), from = d3.min(rows, (r) => r.date);
  // To the newest day, so days since the last buy show as blank.
  const to = run.status === 'ok' && run.data[0] ? run.data[0].windowEnd.slice(0, 10) : d3.max(rows, (r) => r.date);
  let dates = d3.utcDay.range(new Date(from + 'T00:00:00Z'), new Date(+new Date(to + 'T00:00:00Z') + 864e5)).map((t) => t.toISOString().slice(0, 10));
  if (btRange() !== 'all') dates = dates.slice(-Number(btRange()));
  const cell = (d, t) => cells.get(d + t) || {};
  const unread = (d) => BT_PLUSX.some(({t}) => cell(d, t)[field] === null);
  const total = (d) => d3.sum(BT_PLUSX, ({t}) => cell(d, t)[field] || 0);
  const highest = d3.max(dates, total) || 0;
  const empty = field === 'burnedUsd' ? 'No recorded burn value' : 'No measured purchases';
  if (!highest) { el.textContent = dates.some(unread) ? 'Not read in full yet' : empty; return; }
  // A few days dwarf the rest: the scale then stops above 98 days in 100, and the taller ones are named below.
  const usual = 1.25 * d3.quantile(dates.map(total).filter((v) => v > 0).sort(d3.ascending), 0.98);
  const max = kind === 'usd' && highest > 2.5 * usual ? d3.scaleLinear().domain([0, usual]).nice(4).domain()[1] : highest;
  const over = dates.filter((d) => total(d) > max);
  const verb = field === 'burnedUsd' ? 'burned' : 'spent';
  btStack(el, {
    dates, parts: BT_PLUSX, kind, max, over,
    value: (d, t) => (kind === 'share' ? (total(d) ? (cell(d, t)[field] || 0) / total(d) * 100 : 0) : cell(d, t)[field]),
    lines: (d) => {
      if (unread(d)) return [['', 'Not read in full yet']];
      if (!total(d)) return [['', empty]];
      const out = BT_PLUSX.map(({t, c}) => {
        const r = cell(d, t), usd = r[field] || 0;
        if (kind === 'share') return ['', btSwatch(c), btBold(btFmt.share(usd / total(d) * 100)), ` ${t} (${btFmt.usd(usd)})`];
        const more = field === 'burnedUsd' ? (r.burned > 0 ? ` (${btFmt.num(r.burned)})` : '')
          : r.bought > 0 ? ` (${btFmt.num(r.bought)}${r.spentPls > 0 ? ` for ${btFmt.num(r.spentPls)} PLS` : ''})` : '';
        return ['', btSwatch(c), btBold(btFmt.usd(usd)), ` ${t}${more}`];
      });
      if (kind === 'share') out.push(['bt-tip-head', `of ${btFmt.usd(total(d))} ${verb}`]);
      return out;
    },
  });
  if (over.length) {
    const note = document.createElement('div'); note.className = 'bt-over';
    const named = [...over].sort((a, b) => total(b) - total(a)).slice(0, 6).map((d) => `${btFmt.day(d)}, ${d.slice(0, 4)} ${btFmt.usd(total(d))}`);
    note.textContent = `Taller than the scale (white tips): ${named.join(' · ')}${over.length > 6 ? ` and ${over.length - 6} more` : ''}`;
    el.append(note);
  }
});
for (const [id, param] of [['liberty-range', 'libertyDays'], ['plusx-range', 'plusxDays']]) {
  const buttons = document.querySelectorAll('#' + id + ' button');
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    dash.setParams({[param]: b.dataset.range});
  }));
}

// PCOCK the two fee wallets hold at each 8 AM.
dash.draw('reserve', (el) => {
  const s = dash.data('daily');
  el.replaceChildren();
  if (s.status === 'error') { el.textContent = 'Could not load.'; el.className = 'bt-mini-chart bt-err'; return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  el.className = 'bt-mini-chart';
  const rows = s.data.filter((r) => r.token === 'PCOCK' && r.libertyReserve != null).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!rows.length) { el.textContent = 'No data yet.'; return; }
  const W = Math.max(240, el.clientWidth), H = 170;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.libertyReserve)]).nice(4).range([H - 24, 10]);
  const yAxis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).ticks(4).tickFormat((v) => (v >= 1e6 ? v / 1e6 + 'M' : v >= 1e3 ? v / 1e3 + 'K' : String(v))).tickSize(0));
  yAxis.select('.domain').remove();
  let left = 0;
  yAxis.selectAll('text').each(function () { left = Math.max(left, this.getComputedTextLength()); });
  left = Math.ceil(left) + 10;
  yAxis.attr('transform', `translate(${left},0)`);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', left).attr('x2', W).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  const x = d3.scalePoint().domain(rows.map((r) => r.date)).range([left + 6, W - 8]);
  const step = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor((W - left) / 70))));
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - 24})`)
    .call(d3.axisBottom(x).tickValues(rows.map((r) => r.date).filter((d, i) => i % step === 0)).tickFormat(btFmt.day).tickSize(4));
  const color = btColor(1), at = (r) => x(r.date), h = (r) => y(r.libertyReserve);
  svg.append('path').attr('d', d3.area().x(at).y0(y(0)).y1(h)(rows)).style('fill', color).style('opacity', 0.1);
  svg.append('path').attr('class', 'bt-line').attr('d', d3.line().x(at).y(h)(rows)).style('stroke', color).style('stroke-width', 2);
  const last = rows[rows.length - 1];
  svg.append('circle').attr('class', 'bt-end').attr('cx', at(last)).attr('cy', h(last)).attr('r', 4.5).style('fill', color);
  const guide = svg.append('line').attr('class', 'bt-ref').attr('y1', 10).attr('y2', H - 24).style('opacity', 0);
  const tip = btTip(el);
  svg.append('rect').attr('x', left).attr('width', W - left).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const i = rows.reduce((b, r, j) => (Math.abs(at(r) - mx) < Math.abs(at(rows[b]) - mx) ? j : b), 0);
      const r = rows[i], prev = i ? rows[i - 1].libertyReserve : null;
      guide.attr('x1', at(r)).attr('x2', at(r)).style('opacity', 1);
      tip.replaceChildren();
      const add = (text, cls) => { const n = document.createElement('div'); if (cls) n.className = cls; n.textContent = text; tip.append(n); };
      add(btFmt.day(r.date) + ', 8 AM ET', 'bt-tip-head');
      add(`${btFmt.num(r.libertyReserve)} PCOCK (${btFmt.usd(r.libertyReserveUsd)})`);
      if (prev != null) add(`${btLvFmt.delta(r.libertyReserve - prev)} since the day before`);
      if (r.libertyBuy > 0) add(`Bought ${btFmt.num(r.libertyBuy)} that day`);
      if (r.libertySold > 0) add(`Swapped away ${btFmt.num(r.libertySold)} that day`);
      tip.hidden = false;
      btPlaceTip(el, tip, mx, 90);
    })
    .on('pointerleave', () => { tip.hidden = true; guide.style('opacity', 0); });
});

// Which rows the folded lists show, and how many there are for their headings.
const btBigBuy = (r) => r.usd >= 1;
const btBigMove = ({team, min}) => (r) => r.team === team && r.pct >= (r.kind === 'own' ? 5 : Number(min));
dash.draw('row-count', (el) => {
  const s = dash.data(el.dataset.of);
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  const keep = {burns: btBigBurn, libertyBuys: btBigBuy, moves: btBigMove(el.dataset)}[el.dataset.of];
  el.textContent = btFmt.int(keep ? s.data.filter(keep).length : s.data.length);
});

// What a team's wallets hold over time. `data-group` picks all its wallets or only the fee wallets.
dash.draw('held', (el) => {
  const s = dash.data('holdings');
  const {token, group} = el.dataset;
  el.replaceChildren();
  if (s.status === 'error') { el.textContent = 'Could not load.'; el.className = 'bt-mini-chart bt-err'; return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  el.className = 'bt-mini-chart';
  const rows = s.data.filter((r) => r.token === token && r.group === group).map((r) => ({...r, t: new Date(r.at)})).sort((a, b) => a.t - b.t);
  if (!rows.length) { el.textContent = 'No data yet.'; return; }
  const W = Math.max(240, el.clientWidth), H = 170, first = rows[0], last = rows[rows.length - 1];
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.held) || 1]).nice(4).range([H - 24, 10]);
  const unit = (v) => (v >= 1e9 ? v / 1e9 + 'B' : v >= 1e6 ? v / 1e6 + 'M' : v >= 1e3 ? v / 1e3 + 'K' : String(v));
  const yAxis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).ticks(4).tickFormat(unit).tickSize(0));
  yAxis.select('.domain').remove();
  let left = 0;
  yAxis.selectAll('text').each(function () { left = Math.max(left, this.getComputedTextLength()); });
  left = Math.ceil(left) + 10;
  yAxis.attr('transform', `translate(${left},0)`);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(y.ticks(4)).join('line')
    .attr('x1', left).attr('x2', W).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  const DAY = 864e5, years = last.t - first.t > 400 * DAY;
  const x = d3.scaleUtc().domain([first.t, Math.max(+last.t, +first.t + DAY)]).range([left + 6, W - 8]);
  const room = Math.max(2, Math.floor((W - left) / 80));
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - 24})`)
    .call(d3.axisBottom(x).tickValues(x.ticks(room).filter((t) => x(t) > left + 20 && x(t) < W - 20)).tickFormat(d3.utcFormat(years ? '%b %Y' : '%b %-d')).tickSize(4));
  const color = btColor(Number(el.dataset.c)), at = (r) => x(r.t), h = (r) => y(r.held);
  // All wallets: a step, as the amount only changes with a move. Fee wallets: straight lines between the daily readings.
  const curve = group === 'all' ? d3.curveStepAfter : d3.curveLinear;
  svg.append('path').attr('d', d3.area().curve(curve).x(at).y0(y(0)).y1(h)(rows)).style('fill', color).style('opacity', 0.1);
  svg.append('path').attr('class', 'bt-line').attr('d', d3.line().curve(curve).x(at).y(h)(rows)).style('stroke', color).style('stroke-width', 2);
  svg.append('circle').attr('class', 'bt-end').attr('cx', at(last)).attr('cy', h(last)).attr('r', 4.5).style('fill', color);
  const guide = svg.append('line').attr('class', 'bt-ref').attr('y1', 10).attr('y2', H - 24).style('opacity', 0);
  const tip = btTip(el);
  svg.append('rect').attr('x', left).attr('width', W - left).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const r = rows.reduce((a, b) => (Math.abs(at(b) - mx) < Math.abs(at(a) - mx) ? b : a));
      guide.attr('x1', at(r)).attr('x2', at(r)).style('opacity', 1);
      tip.replaceChildren();
      const add = (text, cls) => { const n = document.createElement('div'); if (cls) n.className = cls; n.textContent = text; tip.append(n); };
      add(r.daily ? btFmt.day(r.at.slice(0, 10)) + ', 8 AM ET' : d3.utcFormat('%b %-d, %Y')(r.t), 'bt-tip-head');
      add(`${btFmt.num(r.held)} ${token}${r.usd == null ? '' : ` (${btFmt.usd(r.usd)})`}`);
      if (r.note) r.note.split('; ').forEach((n) => add(n[0].toUpperCase() + n.slice(1)));
      tip.hidden = false;
      btPlaceTip(el, tip, mx, 90);
    })
    .on('pointerleave', () => { tip.hidden = true; guide.style('opacity', 0); });
});

// Where a team's tokens went since launch: one row per kind of move, two tokens side by side.
dash.draw('went-val', (el) => {
  const s = dash.data('moved');
  if (s.status === 'loading') return;
  const r = s.status === 'ok' ? s.data.find((x) => x.token === el.dataset.token && x.kind === el.dataset.kind) : null;
  const v = r ? r[el.dataset.field] : null;
  el.textContent = v == null ? '—' : btLvFmt[el.dataset.fmt](v);
});
dash.draw('went-rows', (tbody) => {
  const s = dash.data('moved');
  if (!btTableState(tbody, s, 5, 'the totals')) return;
  const tokens = tbody.dataset.tokens.split(',');
  const kinds = [];
  s.data.filter((r) => tokens.includes(r.token)).forEach((r) => { if (!kinds.some((k) => k.kind === r.kind)) kinds.push(r); });
  const order = ['launch', 'fees', 'bought', 'received', 'sold', 'liquidity', 'rewards', 'wallets', 'shared', 'burned', 'contract', 'held'];
  kinds.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  for (const k of kinds) {
    const tr = document.createElement('tr');
    if (k.kind === 'held') tr.className = 'bt-total';
    btCell(tr, k.what);
    for (const t of tokens) {
      const r = s.data.find((x) => x.token === t && x.kind === k.kind);
      const mark = (td, field) => { if (r) { td.dataset.source = 'moved'; td.dataset.field = field; td.dataset.where = `token=${t}&kind=${k.kind}`; } };
      mark(btCell(tr, r ? (k.kind === 'held' ? btFmt.num(r.amount) : btLvFmt.delta(r.amount)) : '—', r ? '' : 'bt-muted'), 'amount');
      mark(btCell(tr, r && r.pct != null ? btFmt.share(Math.abs(r.pct)) : '', 'bt-muted'), 'pct');
    }
    tbody.append(tr);
  }
});

const BT_KINDS = {launch: 'Got at launch', fees: 'Pool fees', bought: 'Bought', received: 'Received', sold: 'Sold', wallets: 'Sent to another wallet', shared: 'Paid out', burned: 'Burned', own: 'Moved between its own wallets'};
const btKind = (r) => BT_KINDS[r.kind] || {
  liquidity: r.amount > 0 ? 'Taken out of liquidity' : 'Put into liquidity',
  rewards: r.amount > 0 ? 'Back from a bonus contract' : 'Put into a bonus or reward contract',
  contract: r.amount > 0 ? 'From a contract' : 'To a contract',
}[r.kind] || r.kind;
const btAddr = (a, label) => btSafeLink('https://scan.pulsechain.com/address/' + a, label);
dash.draw('move-rows', (tbody) => {
  const s = dash.data('moves');
  if (!btTableState(tbody, s, 8, 'the moves')) return;
  const rows = s.data.filter(btBigMove(tbody.dataset));
  if (!rows.length) {
    const tr = document.createElement('tr');
    btCell(tr, 'No moves of that size yet.', 'bt-l bt-muted').colSpan = 8;
    tbody.append(tr);
    return;
  }
  const year = new Date().getUTCFullYear();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.dataset.key = [r.tx, r.token, r.wallet, r.kind].map(encodeURIComponent).join(',');
    btCell(tr, btFmt.day(r.date) + (r.date.startsWith(String(year)) ? '' : ', ' + r.date.slice(0, 4)));
    btCell(tr, r.token, 'bt-l');
    btCell(tr, btKind(r), 'bt-l');
    btCell(tr, btFmt.num(Math.abs(r.amount)));
    btCell(tr, btFmt.share(r.pct), 'bt-muted');
    btCell(tr, /^0x[0-9a-f]{40}$/.test(r.with) ? btAddr(r.with, btFmt.short(r.with)) : r.with || '—', 'bt-l bt-muted');
    btCell(tr, r.wallet, 'bt-l bt-muted');
    btCell(tr, btSafeLink('https://scan.pulsechain.com/tx/' + r.tx, btFmt.short(r.tx)), 'bt-l');
    tbody.append(tr);
  }
});

dash.draw('holder-rows', (tbody) => {
  const s = dash.data('holders');
  if (!btTableState(tbody, s, 6, 'the wallets')) return;
  for (const r of s.data.filter((x) => x.team === tbody.dataset.team)) {
    const tr = document.createElement('tr');
    tr.dataset.key = [r.address, r.token].join(',');
    btCell(tr, r.token);
    btCell(tr, btAddr(r.address, r.wallet), 'bt-l');
    btCell(tr, btFmt.num(r.amount));
    btCell(tr, btFmt.share(r.pct));
    btCell(tr, r.chg30d == null ? '—' : btLvFmt.delta(r.chg30d), r.chg30d == null ? 'bt-muted' : '');
    btCell(tr, r.why + (r.counted ? '' : ' Not counted in the total.'), 'bt-l bt-wrap bt-muted');
    tbody.append(tr);
  }
});

dash.draw('liberty-buy-rows', (tbody) => {
  const s = dash.data('libertyBuys');
  if (!btTableState(tbody, s, 7, 'the buys')) return;
  const rows = s.data.filter(btBigBuy);
  if (!rows.length) {
    const tr = document.createElement('tr');
    btCell(tr, 'No buys of $1 or more in the last 7 days.', 'bt-l bt-muted').colSpan = 7;
    tbody.append(tr);
    return;
  }
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.dataset.key = [r.tx, r.token].map(encodeURIComponent).join(',');
    btCell(tr, btFmt.et(r.time));
    btCell(tr, r.token, 'bt-l');
    btCell(tr, btFmt.num(r.amount));
    btCell(tr, btFmt.usd(r.usd));
    btCell(tr, r.buyer, 'bt-l');
    btCell(tr, r.paidWith || '—', 'bt-l bt-muted');
    btCell(tr, btSafeLink('https://scan.pulsechain.com/tx/' + r.tx, btFmt.short(r.tx)), 'bt-l');
    tbody.append(tr);
  }
});

// ---- written comparison and alerts -------------------------------------------
dash.draw('analysis', (el) => {
  const s = dash.data('analysis');
  el.replaceChildren();
  if (s.status === 'error') { const p = document.createElement('p'); p.className = 'bt-err'; p.textContent = 'Could not load the written comparison.'; el.append(p); return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  for (const r of [...s.data].sort((a, b) => a.order - b.order)) {
    const n = document.createElement(r.kind === 'headline' ? 'h3' : 'p');
    n.textContent = r.text;
    el.append(n);
  }
});

dash.draw('alerts', (ul) => {
  const s = dash.data('alerts');
  ul.replaceChildren();
  const none = document.querySelectorAll('#alerts-none');
  if (s.status !== 'ok') { none.forEach((n) => { n.hidden = true; }); return; }
  for (const a of s.data) {
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = a.type + ': ';
    li.append(b, document.createTextNode(a.text));
    ul.append(li);
  }
  none.forEach((n) => { n.hidden = s.data.length > 0; });
});

// ---- charts --------------------------------------------------------------------
function btTip(el) {
  let tip = el.querySelector('.bt-tip');
  if (!tip) { tip = document.createElement('div'); tip.className = 'bt-tip'; tip.hidden = true; el.append(tip); }
  return tip;
}

function btPlaceTip(el, tip, x, y) {
  const w = tip.offsetWidth, h = tip.offsetHeight, W = el.clientWidth;
  tip.style.left = Math.max(0, Math.min(W - w, x + 12)) + 'px';
  tip.style.top = Math.max(0, y - h - 8) + 'px';
}

// Burned per day, one small bar chart per token; the own buy-and-burn part is colored.
dash.draw('mini', (el) => {
  const s = dash.data('daily');
  el.replaceChildren();
  if (s.status === 'error') { el.textContent = 'Could not load.'; el.className = 'bt-mini-chart bt-err'; return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  el.className = 'bt-mini-chart';
  const tok = el.dataset.token;
  const rows = s.data.filter((r) => r.token === tok).sort((a, b) => (a.date < b.date ? -1 : 1));
  const W = Math.max(160, el.clientWidth), H = 130, top = 16, bottom = 24;
  const x = d3.scaleBand().domain(rows.map((r) => r.date)).range([0, W]).padding(0.15);
  const max = d3.max(rows, (r) => r.burnedUsd || 0) || 0;
  const y = d3.scaleLinear().domain([0, max || 1]).range([H - bottom, top]);
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img')
    .attr('aria-label', `${tok}: USD burned per day over ${rows.length} days, highest ${btFmt.usd(max)}`);
  svg.append('line').attr('class', 'bt-ref').attr('x1', 0).attr('x2', W).attr('y1', H - bottom).attr('y2', H - bottom);
  if (!max) {
    svg.append('text').attr('x', W / 2).attr('y', H / 2).attr('text-anchor', 'middle').text('No burns in these 30 days');
  } else {
    svg.append('text').attr('x', 0).attr('y', 10).text('max ' + btFmt.usd(max));
    const g = svg.append('g');
    g.selectAll('rect.o').data(rows).join('rect').attr('class', 'o')
      .attr('x', (r) => x(r.date)).attr('width', x.bandwidth())
      .attr('y', (r) => y(r.burnedUsd || 0)).attr('height', (r) => y(0) - y(r.burnedUsd || 0))
      .style('fill', 'var(--cds-chart-muted)');
    g.selectAll('rect.w').data(rows).join('rect').attr('class', 'w')
      .attr('x', (r) => x(r.date)).attr('width', x.bandwidth())
      .attr('y', (r) => y(r.ownBurnUsd || 0)).attr('height', (r) => y(0) - y(r.ownBurnUsd || 0))
      .style('fill', btColor(0));
  }
  const step = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor(W / 70))));
  const days = svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - bottom})`)
    .call(d3.axisBottom(x).tickValues(rows.map((r) => r.date).filter((d, i) => i % step === 0)).tickFormat(btFmt.day).tickSize(4));
  days.select('.domain').remove();
  days.selectAll('text').attr('text-anchor', (d, i) => (i ? 'middle' : 'start')).attr('x', (d, i) => (i ? 0 : -x.bandwidth() / 2));
  const tip = btTip(el);
  svg.append('rect').attr('width', W).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const i = Math.max(0, Math.min(rows.length - 1, Math.floor(mx / (W / rows.length))));
      const r = rows[i];
      if (!r) return;
      tip.replaceChildren();
      const head = document.createElement('div'); head.className = 'bt-tip-head'; head.textContent = '24 h to ' + btFmt.day(r.date) + ', 8 AM ET';
      const l1 = document.createElement('div'); l1.textContent = `Burned ${btFmt.usd(r.burnedUsd)} (${btFmt.num(r.burned)} ${tok})`;
      const l2 = document.createElement('div'); l2.textContent = `Own buy-and-burn ${btFmt.usd(r.ownBurnUsd)}`;
      tip.append(head, l1, l2);
      if (r.ownSpendPls > 0) {
        const l3 = document.createElement('div'); l3.textContent = `Paid ${btFmt.num(r.ownSpendPls)} PLS (${btFmt.usd(r.ownSpendUsd)})`;
        tip.append(l3);
      }
      tip.hidden = false;
      btPlaceTip(el, tip, mx, 20);
    })
    .on('pointerleave', () => { tip.hidden = true; });
});

// Indexed lines (price or liquidity), one per token, with a tooltip for the day under the pointer.
dash.draw('lines', (el) => {
  const s = dash.data('daily');
  const field = el.dataset.field;
  el.replaceChildren();
  if (s.status === 'error') { const p = document.createElement('p'); p.className = 'bt-err'; p.textContent = 'Could not load the daily data.'; el.append(p); return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  const dates = [...new Set(s.data.map((r) => r.date))].sort();
  const series = BT_TOKENS.map((tok, i) => ({tok, i, pts: s.data.filter((r) => r.token === tok && r[field] != null && isFinite(r[field])).sort((a, b) => (a.date < b.date ? -1 : 1))}));
  const vals = series.flatMap((sr) => sr.pts.map((p) => p[field]));
  if (!vals.length) { el.textContent = 'No data yet.'; return; }
  const W = Math.max(280, el.clientWidth), H = 270;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const y = d3.scaleLinear().domain(d3.extent([...vals, 100])).nice().range([H - 26, 10]);
  const yAxis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).ticks(5));
  let left = 0;
  yAxis.selectAll('text').each(function () { left = Math.max(left, this.getComputedTextLength()); });
  left = Math.ceil(left) + 12;
  yAxis.attr('transform', `translate(${left},0)`);
  const x = d3.scalePoint().domain(dates).range([left + 4, W - 34]);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(y.ticks(5)).join('line')
    .attr('x1', left).attr('x2', W - 30).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  svg.append('line').attr('class', 'bt-ref').attr('x1', left).attr('x2', W - 30).attr('y1', y(100)).attr('y2', y(100));
  const step = Math.max(1, Math.ceil(dates.length / Math.max(2, Math.floor((W - left) / 70))));
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - 26})`)
    .call(d3.axisBottom(x).tickValues(dates.filter((d, i) => i % step === 0)).tickFormat(btFmt.day));
  const line = d3.line().x((p) => x(p.date)).y((p) => y(p[field]));
  for (const sr of series) {
    if (!sr.pts.length) continue;
    svg.append('path').attr('class', 'bt-line s' + sr.i).attr('d', line(sr.pts)).style('stroke', btColor(sr.i));
  }
  const guide = svg.append('line').attr('class', 'bt-ref').attr('y1', 10).attr('y2', H - 26).style('opacity', 0);
  const tip = btTip(el);
  svg.append('rect').attr('x', left).attr('width', W - left).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx, my] = d3.pointer(ev);
      const xs = dates.map((d) => x(d));
      let i = 0;
      for (let k = 1; k < xs.length; k++) if (Math.abs(xs[k] - mx) < Math.abs(xs[i] - mx)) i = k;
      const d = dates[i];
      guide.attr('x1', xs[i]).attr('x2', xs[i]).style('opacity', 1);
      tip.replaceChildren();
      const head = document.createElement('div'); head.className = 'bt-tip-head'; head.textContent = '24 h to ' + btFmt.day(d) + ', 8 AM ET';
      tip.append(head);
      const items = series.map((sr) => ({sr, p: sr.pts.find((p) => p.date === d)})).filter((o) => o.p).sort((a, b) => b.p[field] - a.p[field]);
      for (const o of items) {
        const row = document.createElement('div');
        const sw = document.createElement('i'); sw.className = 'bt-sw'; sw.style.backgroundColor = btColor(o.sr.i);
        row.append(sw, document.createTextNode(`${o.sr.tok} ${o.p[field].toFixed(1)}`));
        tip.append(row);
      }
      tip.hidden = false;
      btPlaceTip(el, tip, mx, Math.max(my, 120));
    })
    .on('pointerleave', () => { tip.hidden = true; guide.style('opacity', 0); });
});

// One token in USD on its own log scale, from its launch on.
dash.draw('own-line', (el) => {
  const s = dash.data('daily');
  const tok = el.dataset.token, field = el.dataset.field;
  el.replaceChildren();
  if (s.status === 'error') { el.textContent = 'Could not load.'; el.className = 'bt-mini-chart bt-err'; return; }
  if (s.status !== 'ok') { el.textContent = '—'; return; }
  el.className = 'bt-mini-chart';
  const rows = s.data.filter((r) => r.token === tok && r[field] > 0).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!rows.length) { el.textContent = 'No data yet.'; return; }
  const fmt = field === 'priceUsd' ? btFmt.price : btFmt.usd;
  const tick = (v) => (v >= 1e6 ? '$' + v / 1e6 + 'M' : v >= 1e3 ? '$' + v / 1e3 + 'K' : v >= 1 ? '$' + v : '$' + v.toFixed(Math.round(-Math.log10(v))));
  const W = Math.max(240, el.clientWidth), H = 170;
  const svg = d3.select(el).append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', el.dataset.label);
  const [lo, hi] = d3.extent(rows, (r) => r[field]);
  const bottom = lo / 2.8, e1 = Math.max(Math.floor(Math.log10(lo)) + 1, Math.ceil(Math.log10(hi)));  // room for the first value's label
  const y = d3.scaleLog().domain([bottom, 10 ** e1]).range([H - 24, 14]);
  const ticks = d3.range(Math.ceil(Math.log10(bottom)), e1 + 1).map((e) => 10 ** e);
  const yAxis = svg.append('g').attr('class', 'bt-axis').call(d3.axisLeft(y).tickValues(ticks).tickFormat(tick));
  let left = 0;
  yAxis.selectAll('text').each(function () { left = Math.max(left, this.getComputedTextLength()); });
  left = Math.ceil(left) + 12;
  yAxis.attr('transform', `translate(${left},0)`);
  const x = d3.scalePoint().domain(rows.map((r) => r.date)).range([left + 14, W - 34]);
  svg.append('g').attr('class', 'bt-grid').selectAll('line').data(ticks).join('line')
    .attr('x1', left).attr('x2', W - 20).attr('y1', (v) => y(v)).attr('y2', (v) => y(v));
  const step = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor((W - left) / 70))));
  svg.append('g').attr('class', 'bt-axis').attr('transform', `translate(0,${H - 24})`)
    .call(d3.axisBottom(x).tickValues(rows.map((r) => r.date).filter((d, i) => i % step === 0)).tickFormat(btFmt.day));
  const color = btColor(Number(el.dataset.c || 0));
  svg.append('path').attr('class', 'bt-line').attr('d', d3.line().x((r) => x(r.date)).y((r) => y(r[field]))(rows)).style('stroke', color);
  svg.append('g').selectAll('circle').data(rows).join('circle').attr('class', 'bt-dot').attr('r', 2.6)
    .attr('cx', (r) => x(r.date)).attr('cy', (r) => y(r[field])).style('fill', color);
  // The first and last values in print, for readers without a pointer.
  const last = rows[rows.length - 1], rising = rows.length > 1 && rows[1][field] >= rows[0][field];
  svg.append('text').attr('x', x(rows[0].date) - 4).attr('y', y(rows[0][field]) + (rising ? 15 : -8)).text(fmt(rows[0][field]));
  if (rows.length > 2) svg.append('text').attr('x', W - 20).attr('y', y(last[field]) - 8).attr('text-anchor', 'end').text(fmt(last[field]));
  const guide = svg.append('line').attr('class', 'bt-ref').attr('y1', 10).attr('y2', H - 24).style('opacity', 0);
  const tip = btTip(el);
  svg.append('rect').attr('x', left).attr('width', W - left).attr('height', H).style('fill', 'transparent')
    .on('pointermove', (ev) => {
      const [mx] = d3.pointer(ev);
      const r = rows.reduce((a, b) => (Math.abs(x(b.date) - mx) < Math.abs(x(a.date) - mx) ? b : a));
      guide.attr('x1', x(r.date)).attr('x2', x(r.date)).style('opacity', 1);
      tip.replaceChildren();
      const head = document.createElement('div'); head.className = 'bt-tip-head'; head.textContent = btFmt.day(r.date) + ', 8 AM ET';
      const l1 = document.createElement('div'); l1.textContent = `${tok} ${field === 'priceUsd' ? 'price' : 'liquidity'} ${fmt(r[field])}`;
      const l2 = document.createElement('div'); l2.textContent = `${(r[field] / rows[0][field]).toFixed(1)} times ${btFmt.day(rows[0].date)}`;
      tip.append(head, l1, l2);
      tip.hidden = false;
      btPlaceTip(el, tip, mx, 90);
    })
    .on('pointerleave', () => { tip.hidden = true; guide.style('opacity', 0); });
});

// Legend buttons: hover or keyboard focus highlights a line; a press keeps it picked.
document.querySelectorAll('.bt-legend').forEach((lg) => {
  const charts = document.querySelectorAll(`.bt-chart[data-chart="${lg.dataset.legend}"]`);
  lg.querySelectorAll('.bt-leg').forEach((b) => {
    const i = Number(b.dataset.s);
    b.querySelectorAll('.bt-sw').forEach((sw) => { sw.style.backgroundColor = btColor(i); });
    const hover = (on) => charts.forEach((c) => { c.classList.toggle('bt-hovering', on); c.classList.toggle('bt-hl-' + i, on); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover(true); });
    b.addEventListener('pointerleave', () => hover(false));
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) hover(true); });
    b.addEventListener('blur', () => hover(false));
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      charts.forEach((c) => {
        c.classList.toggle('bt-pick-' + i, on);
        c.classList.toggle('bt-picking', !!lg.querySelector('.bt-leg[aria-pressed="true"]'));
      });
    });
  });
});
