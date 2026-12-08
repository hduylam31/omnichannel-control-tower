#!/usr/bin/env node
// Build an HTML dashboard from a JSON specification as a single file with no internet downloads. Created 21/10/2026 (Vietnam time). Used in the `omnichannel-control-tower` plugin (present-results skill).
//
//   node dashboard.mjs <spec.json> [--out reports/ten.html]
//
// Claude fills in the specification (KPIs, charts, tables, findings, warnings, sources). The script renders the interface so every dashboard follows the same standard.
// - The default palette matches the present-results artifact template (updated 21/10/2026). Series 1 is blue #2466DB, series 2 is orange #E8743B, followed by teal and purple.
//   Use the system font stack. No fonts are downloaded. Use the text color for text and labels.
// - Use one y-axis, thin strokes, 4px rounded bar ends, and 2px gaps between segments. Show a legend for ≥ 2 series and tooltips on hover or with arrow keys.
//   Every chart offers "View as table" so every value stays readable without relying on color.
// - Use Vietnamese number formatting (1.234.567 VND, 3,2%) and DD/MM/YYYY dates. Always include Data limitations and Sources at the end.
// - Escape data labels when rendering HTML and set tooltip text with textContent.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const FORMATS = ['vnd', 'number', 'pct', 'ratio', 'text', 'date'];
const BLOCKS = ['line', 'bar', 'stacked_bar', 'table', 'insights', 'text'];
const CONFIDENCE = { 'high': 'good', 'medium': 'warning', 'low': 'critical' };
// Checklist status (meta-ads-audit skill). Table columns with format "status" display colored labels with icons. Stacked bar segments can use tone for their color.
const STATUS = { 'pass': 'good', 'fail': 'critical', 'unable to verify': 'warning', 'not applicable': 'neutral' };
const TONES = ['good', 'warning', 'critical', 'neutral'];
const seriesColor = (s, i) => (s.tone ? `var(--st-${s.tone})` : `var(--s${i + 1})`);
const darkText = (s, i) => (s.tone ? ['warning', 'neutral'].includes(s.tone) : i === 1);

// ---------- Validate the specification and return a list of errors (empty = valid) ----------
export function validateSpec(spec) {
  const errors = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  if (!spec || typeof spec !== 'object') return ['spec: must be a JSON object'];
  if (!spec.title || typeof spec.title !== 'string') err('title', 'required and must be a string');
  const fmtOk = (f, where) => { if (f !== undefined && !FORMATS.includes(f)) err(where, `format only accepts ${FORMATS.join(', ')}`); };
  const num = (v) => v === null || (typeof v === 'number' && Number.isFinite(v));
  for (const [i, k] of (spec.kpis || []).entries()) {
    if (!k.label) err(`kpis[${i}]`, 'missing label');
    if (!num(k.value)) err(`kpis[${i}].value`, 'must be a number or null');
    if (k.delta_pct !== undefined && !num(k.delta_pct)) err(`kpis[${i}].delta_pct`, 'must be a number or null');
    fmtOk(k.format, `kpis[${i}]`);
  }
  if (!Array.isArray(spec.blocks) || !spec.blocks.length) err('blocks', 'requires at least one block');
  for (const [i, b] of (spec.blocks || []).entries()) {
    const w = `blocks[${i}]${b?.title ? ` "${b.title}"` : ''}`;
    if (!BLOCKS.includes(b?.type)) { err(w, `type only accepts ${BLOCKS.join(', ')}`); continue; }
    fmtOk(b.format, w);
    if (['line', 'bar', 'stacked_bar', 'table'].includes(b.type) && !b.title) err(w, 'charts and tables require a title');
    if (b.type === 'line') {
      if (!Array.isArray(b.x) || b.x.length < 2) err(w, 'x requires ≥ 2 points');
      if (!Array.isArray(b.series) || !b.series.length) err(w, 'series requires ≥ 1 series');
      else if (b.series.length > 4) err(w, 'a line chart supports up to 4 series: group the rest as "Other" or split the chart');
      for (const [j, s] of (b.series || []).entries()) {
        if (!s.name) err(`${w}.series[${j}]`, 'missing name');
        if (!Array.isArray(s.values) || s.values.length !== (b.x || []).length) err(`${w}.series[${j}]`, `values must contain exactly ${(b.x || []).length} elements to match x`);
        else if (!s.values.every(num)) err(`${w}.series[${j}]`, 'values may only contain numbers or null');
      }
    }
    if (b.type === 'bar') {
      if (!Array.isArray(b.items) || !b.items.length) err(w, 'items requires ≥ 1 row');
      else if (b.items.length > 25) err(w, 'up to 25 rows: keep the top entries here and put the rest in a table');
      for (const [j, it] of (b.items || []).entries()) {
        if (it.label === undefined || it.label === '') err(`${w}.items[${j}]`, 'missing label');
        if (!num(it.value)) err(`${w}.items[${j}]`, 'value must be a number or null');
      }
    }
    if (b.type === 'stacked_bar') {
      if (!Array.isArray(b.categories) || !b.categories.length) err(w, 'categories requires ≥ 1 entry');
      else if (b.categories.length > 20) err(w, 'up to 20 rows');
      if (!Array.isArray(b.series) || b.series.length < 2) err(w, 'series requires ≥ 2 segments');
      else if (b.series.length > 4) err(w, 'up to 4 segments: group the rest as "Other"');
      for (const [j, s] of (b.series || []).entries()) {
        if (!s.name) err(`${w}.series[${j}]`, 'missing name');
        if (s.tone !== undefined && !TONES.includes(s.tone)) err(`${w}.series[${j}]`, `tone only accepts ${TONES.join(', ')}`);
        if (!Array.isArray(s.values) || s.values.length !== (b.categories || []).length) err(`${w}.series[${j}]`, `values must contain exactly ${(b.categories || []).length} elements to match categories`);
        else if (!s.values.every((v) => num(v) && (v === null || v >= 0))) err(`${w}.series[${j}]`, 'values must be nonnegative numbers or null');
      }
    }
    if (b.type === 'table') {
      if (!Array.isArray(b.columns) || !b.columns.length) err(w, 'columns requires ≥ 1 column');
      for (const [j, c] of (b.columns || []).entries()) {
        if (!c.key || !c.label) err(`${w}.columns[${j}]`, 'requires key and label');
        if (c.format === 'status') {
          for (const [k, r] of (Array.isArray(b.rows) ? b.rows : []).entries()) {
            const v = r?.[c.key];
            if (v !== null && v !== undefined && v !== '' && !(String(v).toLowerCase() in STATUS)) err(`${w}.rows[${k}].${c.key}`, `status only accepts: ${Object.keys(STATUS).join(', ')}`);
          }
        } else fmtOk(c.format, `${w}.columns[${j}]`);
      }
      if (!Array.isArray(b.rows)) err(w, 'rows must be an array');
      else if (b.rows.length > 300) err(w, 'up to 300 rows');
    }
    if (b.type === 'insights') {
      if (!Array.isArray(b.items) || !b.items.length) err(w, 'items requires ≥ 1 finding');
      for (const [j, it] of (b.items || []).entries()) {
        if (!it.text) err(`${w}.items[${j}]`, 'missing text');
        if (it.confidence !== undefined && !(String(it.confidence).toLowerCase() in CONFIDENCE)) err(`${w}.items[${j}]`, 'confidence only accepts: high, medium, low');
        if (it.kind !== undefined && !['finding', 'action', 'warning'].includes(it.kind)) err(`${w}.items[${j}]`, 'kind only accepts: finding, action, warning');
      }
    }
    if (b.type === 'text' && !b.body) err(w, 'missing body');
  }
  for (const k of ['warnings', 'sources']) if (spec[k] !== undefined && !Array.isArray(spec[k])) err(k, 'must be an array of strings');
  return errors;
}

// ---------- Vietnamese number formatting ----------
const nf = (d) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const dateVN = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : String(s));
export function fmt(v, format = 'number', compact = false) {
  if (v === null || v === undefined || v === '') return '–';
  if (format === 'text') return String(v);
  if (format === 'date') return dateVN(v);
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  if (format === 'pct') return `${nf(1).format(n)}%`;
  if (format === 'ratio') return nf(2).format(n);
  if (compact || (format === 'vnd' && Math.abs(n) >= 1e9)) {
    const a = Math.abs(n);
    const unit = a >= 1e9 ? [1e9, ' bn'] : a >= 1e6 ? [1e6, ' m'] : a >= 1e3 ? [1e3, ' k'] : [1, ''];
    const s = nf(unit[0] === 1 ? 0 : a / unit[0] >= 100 ? 0 : 1).format(n / unit[0]) + unit[1];
    return format === 'vnd' ? `${s}${compact ? '' : ' VND'}` : s;
  }
  return format === 'vnd' ? `${nf(0).format(n)} VND` : nf(n % 1 === 0 ? 0 : 2).format(n);
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const jsonForScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const textWidth = (s, px = 12) => String(s).length * px * 0.56; // estimate used to determine whether the label fits
const clip = (s, n = 34) => (String(s).length > n ? String(s).slice(0, n - 1) + '…' : String(s));

// Round y-axis tick values
function niceTicks(min, max, count = 4) {
  if (min === max) { max = min === 0 ? 1 : min * 1.1; }
  const span = max - min;
  const step0 = span / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0);
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return ticks;
}

let uid = 0;
const tableView = (headers, rows) => `<details class="tv"><summary>View as table</summary><div class="tw"><table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
const legend = (series, shape) => (series.length < 2 ? '' : `<div class="lg">${series.map((s, i) => `<span><i class="k ${shape}" style="--c:${seriesColor(s, i)}"></i>${esc(s.name)}</span>`).join('')}</div>`);
const cardHead = (b) => `<h3>${esc(b.title)}</h3>${b.subtitle ? `<p class="sub">${esc(b.subtitle)}</p>` : ''}`;

// ---------- Line chart ----------
function lineChart(b) {
  const id = `c${++uid}`, f = b.format || 'number';
  const W = 640, H = 260, L = 64, R = 96, T = 14, B = 30, pw = W - L - R, ph = H - T - B;
  const vals = b.series.flatMap((s) => s.values).filter((v) => v !== null);
  const lo = b.y_zero === false ? Math.min(...vals) : Math.min(0, ...vals), hi = Math.max(...vals, lo + 1e-9);
  const ticks = niceTicks(lo, hi);
  const y0 = ticks[0], y1 = ticks.at(-1);
  const X = (i) => L + (i * pw) / (b.x.length - 1);
  const Y = (v) => T + ph - ((v - y0) / (y1 - y0)) * ph;
  let svg = `<g class="grid">${ticks.map((t) => `<line x1="${L}" x2="${L + pw}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${esc(fmt(t, f, true))}</text>`).join('')}</g>`;
  const every = Math.max(1, Math.ceil(b.x.length / 7));
  svg += `<g class="ax">${b.x.map((x, i) => (i % every === 0 || i === b.x.length - 1) ? `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(dateVN(x).slice(0, 5))}</text>` : '').join('')}<line x1="${L}" x2="${L + pw}" y1="${Y(y0)}" y2="${Y(y0)}" class="base"/></g>`;
  const ends = [];
  b.series.forEach((s, si) => {
    let d = '', open = false;
    s.values.forEach((v, i) => { if (v === null) { open = false; return; } d += `${open ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`; open = true; });
    if (b.series.length === 1) {
      const pts = s.values.map((v, i) => [i, v]).filter(([, v]) => v !== null);
      if (pts.length > 1) svg += `<path class="area" style="--c:var(--s1)" d="M${X(pts[0][0])},${Y(y0)}${pts.map(([i, v]) => `L${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('')}L${X(pts.at(-1)[0])},${Y(y0)}Z"/>`;
    }
    svg += `<path class="ln" style="--c:var(--s${si + 1})" d="${d}"/>`;
    const li = s.values.map((v, i) => [i, v]).filter(([, v]) => v !== null).at(-1);
    if (li) { svg += `<circle class="dot" style="--c:var(--s${si + 1})" cx="${X(li[0])}" cy="${Y(li[1])}" r="4"/>`; ends.push({ y: Y(li[1]), text: b.series.length === 1 ? fmt(li[1], f, true) : `${clip(s.name, 12)}: ${fmt(li[1], f, true)}`, x: X(li[0]) }); }
  });
  // Show end-of-line labels only when they fit without overlap or displacement. Otherwise rely on the legend and tooltips.
  const sorted = [...ends].sort((a, c) => a.y - c.y);
  if (!sorted.some((e, i) => i && e.y - sorted[i - 1].y < 14)) svg += ends.map((e) => `<text class="end" x="${e.x + 8}" y="${e.y + 4}">${esc(e.text)}</text>`).join('');
  svg += `<line class="xh" x1="0" x2="0" y1="${T}" y2="${T + ph}" visibility="hidden"/><rect class="hit" x="${L}" y="${T}" width="${pw}" height="${ph}"/>`;
  const data = { kind: 'line', x: b.x.map(dateVN), xs: b.x.map((_, i) => X(i)), series: b.series.map((s, i) => ({ name: s.name, values: s.values.map((v) => fmt(v, f)), color: i + 1 })), W };
  const rows = b.x.map((x, i) => [dateVN(x), ...b.series.map((s) => fmt(s.values[i], f))]);
  return `<figure class="card" id="${id}">${cardHead(b)}${legend(b.series, 'line')}<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title)}" tabindex="0">${svg}</svg><div class="tt" hidden></div></div>${tableView(['Point', ...b.series.map((s) => s.name)], rows)}<script type="application/json" class="cd">${jsonForScript(data)}</script></figure>`;
}

// ---------- Horizontal bars (ranking) ----------
function barChart(b) {
  const id = `c${++uid}`, f = b.format || 'number';
  const labelW = Math.min(240, Math.max(80, ...b.items.map((it) => textWidth(clip(it.label)))) + 12);
  const valueW = Math.max(...b.items.map((it) => textWidth(fmt(it.value, f)))) + 16;
  const W = 640, rowH = 30, bar = 16, T = 6, H = T + b.items.length * rowH + 6, L = labelW, pw = W - L - valueW;
  const vs = b.items.map((it) => (it.value === null ? 0 : it.value));
  const lo = Math.min(0, ...vs), hi = Math.max(0, ...vs, 1e-9);
  const Xv = (v) => L + ((v - lo) / (hi - lo)) * pw;
  const x0 = Xv(0);
  let svg = `<line class="base" x1="${x0}" x2="${x0}" y1="${T}" y2="${H - 6}"/>`;
  b.items.forEach((it, i) => {
    const yc = T + i * rowH + rowH / 2, v = it.value === null ? 0 : it.value;
    const xe = Xv(v), w = Math.abs(xe - x0), r = Math.min(4, w), y = yc - bar / 2;
    const neg = v < 0;
    const d = w <= 0 ? '' : neg
      ? `M${x0},${y}H${xe + r}Q${xe},${y} ${xe},${y + r}V${y + bar - r}Q${xe},${y + bar} ${xe + r},${y + bar}H${x0}Z`
      : `M${x0},${y}H${xe - r}Q${xe},${y} ${xe},${y + r}V${y + bar - r}Q${xe},${y + bar} ${xe - r},${y + bar}H${x0}Z`;
    svg += `<g class="bm" data-i="${i}" tabindex="0"><rect class="hitrow" x="0" y="${yc - rowH / 2}" width="${W}" height="${rowH}"/>`;
    svg += `<text class="cat" x="${L - 8}" y="${yc + 4}" text-anchor="end">${esc(clip(it.label))}</text>`;
    if (d) svg += `<path class="bar" style="--c:var(--s1)" d="${d}"/>`;
    svg += `<text class="val" x="${neg ? xe - 6 : xe + 6}" y="${yc + 4}" text-anchor="${neg ? 'end' : 'start'}">${esc(fmt(it.value, f))}</text></g>`;
  });
  const hasNote = b.items.some((it) => it.note);
  const data = { kind: 'bar', items: b.items.map((it) => ({ label: String(it.label), value: fmt(it.value, f), note: it.note || '' })) };
  return `<figure class="card" id="${id}">${cardHead(b)}<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title)}">${svg}</svg><div class="tt" hidden></div></div>${tableView(['', 'Value', ...(hasNote ? ['Notes'] : [])], b.items.map((it) => [it.label, fmt(it.value, f), ...(hasNote ? [it.note || ''] : [])]))}<script type="application/json" class="cd">${jsonForScript(data)}</script></figure>`;
}

// ---------- Stacked horizontal bars (composition) ----------
function stackedBar(b) {
  const id = `c${++uid}`, f = b.normalize ? 'pct' : (b.format || 'number');
  const labelW = Math.min(240, Math.max(80, ...b.categories.map((c) => textWidth(clip(c)))) + 12);
  const W = 640, rowH = 34, bar = 18, T = 6, H = T + b.categories.length * rowH + 6, L = labelW, pw = W - L - 12, GAP = 2;
  const totals = b.categories.map((_, i) => b.series.reduce((s, x) => s + (x.values[i] || 0), 0));
  const max = b.normalize ? 100 : Math.max(...totals, 1e-9);
  let svg = '';
  const cells = [];
  b.categories.forEach((c, i) => {
    const yc = T + i * rowH + rowH / 2, y = yc - bar / 2;
    svg += `<text class="cat" x="${L - 8}" y="${yc + 4}" text-anchor="end">${esc(clip(c))}</text>`;
    const parts = b.series.map((s, si) => ({ si, v: s.values[i] || 0 })).filter((p) => p.v > 0);
    let x = L;
    parts.forEach((p, k) => {
      const v = b.normalize ? (totals[i] ? (100 * p.v) / totals[i] : 0) : p.v;
      const full = (v / max) * pw, last = k === parts.length - 1;
      const w = Math.max(0, full - (last ? 0 : GAP));
      const r = last ? Math.min(4, w) : 0;
      const d = `M${x},${y}H${x + w - r}${r ? `Q${x + w},${y} ${x + w},${y + r}V${y + bar - r}Q${x + w},${y + bar} ${x + w - r},${y + bar}` : `V${y + bar}`}H${x}Z`;
      const label = fmt(v, f);
      cells.push({ cat: String(c), name: b.series[p.si].name, value: label, raw: b.normalize ? fmt(p.v, b.format || 'number') : '' });
      svg += `<g class="bm" data-i="${cells.length - 1}" tabindex="0"><path class="bar" style="--c:${seriesColor(b.series[p.si], p.si)}" d="${d}"/>`;
      if (textWidth(label, 11) + 12 < w) svg += `<text class="in${darkText(b.series[p.si], p.si) ? ' dk' : ''}" x="${x + w / 2}" y="${yc + 4}" text-anchor="middle">${esc(label)}</text>`;
      svg += '</g>';
      x += full;
    });
  });
  const data = { kind: 'cells', cells };
  const share = (s, i) => (totals[i] ? (100 * (s.values[i] || 0)) / totals[i] : null);
  const rows = b.categories.map((c, i) => [c, ...b.series.map((s) => (b.normalize ? `${fmt(share(s, i), 'pct')} (${fmt(s.values[i], b.format || 'number')})` : fmt(s.values[i], f)))]);
  return `<figure class="card" id="${id}">${cardHead(b)}${legend(b.series, 'rect')}<div class="plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.title)}">${svg}</svg><div class="tt" hidden></div></div>${tableView(['', ...b.series.map((s) => s.name)], rows)}<script type="application/json" class="cd">${jsonForScript(data)}</script></figure>`;
}

function tableBlock(b) {
  const isNum = (c) => ['vnd', 'number', 'pct', 'ratio'].includes(c.format);
  return `<figure class="card wide">${cardHead(b)}<div class="tw"><table><thead><tr>${b.columns.map((c) => `<th${isNum(c) ? ' class="n"' : ''}>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${b.columns.map((c) => `<td${isNum(c) ? ' class="n"' : ''}>${c.format === 'status' ? statusBadge(r[c.key]) : esc(fmt(r[c.key], c.format || (typeof r[c.key] === 'number' ? 'number' : 'text')))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`;
}

const ICON = { good: '✓', warning: '!', critical: '▲', neutral: '–' };
const statusBadge = (v) => {
  if (v === null || v === undefined || v === '') return '–';
  const st = STATUS[String(v).toLowerCase()];
  return `<span class="badge ${st}"><b>${ICON[st]}</b>${esc(v)}</span>`;
};
function insightsBlock(b) {
  const kindLabel = { finding: 'Finding', action: 'Action', warning: 'Note' };
  return `<section class="card wide ins">${b.title ? `<h3>${esc(b.title)}</h3>` : ''}<ul>${b.items.map((it) => {
    const st = it.confidence ? CONFIDENCE[String(it.confidence).toLowerCase()] : null;
    return `<li class="${esc(it.kind || 'finding')}"><span class="kind">${esc(kindLabel[it.kind || 'finding'])}</span><span class="txt">${esc(it.text)}</span>${st ? `<span class="badge ${st}"><b>${ICON[st]}</b>Confidence: ${esc(it.confidence)}</span>` : ''}</li>`;
  }).join('')}</ul></section>`;
}

// Abbreviate large KPI values and retain the currency unit, for example 2,5 bn VND and 350 m VND.
const kpiValue = (k) => {
  const f = k.format || 'number', big = Math.abs(Number(k.value)) >= 1e6;
  return f === 'vnd' && big ? `${fmt(k.value, 'vnd', true)} VND` : fmt(k.value, f, big);
};
function kpiTiles(kpis) {
  if (!kpis?.length) return '';
  return `<section class="kpis">${kpis.map((k) => {
    let delta = '';
    if (k.delta_pct !== undefined && k.delta_pct !== null) {
      // up_is_good: true (default) means an increase is good, false means it is bad, and null means it is neutral (for example, higher spend may be good or bad).
      const up = k.delta_pct > 0, good = k.delta_pct === 0 || k.up_is_good === null ? null : (up === (k.up_is_good !== false));
      delta = `<span class="delta ${good === null ? '' : good ? 'good' : 'bad'}">${up ? '▲' : k.delta_pct < 0 ? '▼' : '■'} ${esc(`${k.delta_pct > 0 ? '+' : ''}${fmt(k.delta_pct, 'pct')}`)}${k.delta_label ? ` <em>${esc(k.delta_label)}</em>` : ''}</span>`;
    }
    return `<div class="kpi"><div class="kl">${esc(k.label)}</div><div class="kv">${esc(kpiValue(k))}</div>${delta}${k.note ? `<div class="kn">${esc(k.note)}</div>` : ''}</div>`;
  }).join('')}</section>`;
}

const CSS = `
.viz-root{color-scheme:light;--surface:#fcfcfb;--page:#f9f9f7;--ink:#0b0b0b;--ink2:#52514e;--muted:#898781;--grid:#e1e0d9;--base:#c3c2b7;--ring:rgba(11,11,11,.10);
--brand:#2466DB;--accent:#E8743B;--s1:#2466DB;--s2:#E8743B;--s3:#2e8f8a;--s4:#8a5cc7;--good:#006300;--bad:#d03b3b;--st-good:#0ca30c;--st-warning:#fab219;--st-critical:#d03b3b;--st-neutral:#c3c2b7}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])) .viz-root{color-scheme:dark;--surface:#1a1a19;--page:#0d0d0d;--ink:#f0efec;--ink2:#c3c2b7;--grid:#2c2c2a;--base:#383835;--ring:rgba(255,255,255,.10);--brand:#A9C6FF;--s1:#6EA0FF;--s2:#E8743B;--s3:#46b8b1;--s4:#b48ae0;--good:#0ca30c;--bad:#e66767}
:root:where(:not([data-theme="light"])) .viz-root .in{fill:#0b0b0b}}
:root[data-theme="dark"] .viz-root{color-scheme:dark;--surface:#1a1a19;--page:#0d0d0d;--ink:#f0efec;--ink2:#c3c2b7;--grid:#2c2c2a;--base:#383835;--ring:rgba(255,255,255,.10);--brand:#A9C6FF;--s1:#6EA0FF;--s2:#E8743B;--s3:#46b8b1;--s4:#b48ae0;--good:#0ca30c;--bad:#e66767}
:root[data-theme="dark"] .viz-root .in{fill:#0b0b0b}
*{box-sizing:border-box}body{margin:0}
.viz-root{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;background:var(--page);color:var(--ink);padding:24px;min-height:100vh;line-height:1.45}
header{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:3px solid var(--accent);padding-bottom:12px;margin-bottom:18px}
h1{margin:0;font-size:22px;color:var(--brand)}h1+p{margin:4px 0 0;color:var(--ink2)}.meta{color:var(--muted);font-size:13px;margin-top:4px}
button.theme{font:inherit;font-size:13px;background:var(--surface);color:var(--ink2);border:1px solid var(--ring);border-radius:8px;padding:6px 10px;cursor:pointer}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}
.kpi{background:var(--surface);border:1px solid var(--ring);border-radius:12px;padding:14px 16px}.kl{color:var(--ink2);font-size:13px}.kv{font-size:26px;font-weight:600;margin:4px 0}
.delta{font-size:13px;color:var(--ink2)}.delta.good{color:var(--good)}.delta.bad{color:var(--bad)}.delta em{font-style:normal;color:var(--muted)}.kn{color:var(--muted);font-size:12px;margin-top:4px}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(520px,100%),1fr));gap:14px}
.card{background:var(--surface);border:1px solid var(--ring);border-radius:12px;padding:16px;margin:0;min-width:0}.card.wide{grid-column:1/-1}
h3{margin:0;font-size:15px}.sub{margin:2px 0 0;color:var(--ink2);font-size:13px}
.lg{display:flex;flex-wrap:wrap;gap:14px;margin:10px 0 0;font-size:12px;color:var(--ink2)}.lg span{display:inline-flex;align-items:center;gap:6px}
.k{display:inline-block;background:var(--c)}.k.line{width:14px;height:2px;border-radius:1px}.k.rect{width:10px;height:10px;border-radius:2px}
.plot{position:relative;margin-top:10px}svg{width:100%;height:auto;display:block;overflow:visible}svg:focus{outline:2px solid var(--s1);outline-offset:2px;border-radius:4px}
.grid line{stroke:var(--grid);stroke-width:1}.grid text,.ax text{fill:var(--muted);font-size:11px;font-variant-numeric:tabular-nums}.base{stroke:var(--base);stroke-width:1}
.ln{fill:none;stroke:var(--c);stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.area{fill:var(--c);opacity:.1;stroke:none}
.dot{fill:var(--c);stroke:var(--surface);stroke-width:2}.end{fill:var(--ink2);font-size:11px}
.xh{stroke:var(--base);stroke-width:1}.hit{fill:transparent;cursor:crosshair}
.bar{fill:var(--c)}.cat{fill:var(--ink2);font-size:12px}.val{fill:var(--ink);font-size:12px;font-variant-numeric:tabular-nums}
.hitrow{fill:transparent}.bm{cursor:default;outline:none}.bm:hover .bar,.bm:focus .bar{opacity:.8}
.in{font-size:11px;fill:#fff}.in.dk{fill:#0b0b0b}
.tt{position:absolute;pointer-events:none;background:var(--surface);border:1px solid var(--ring);border-radius:8px;padding:8px 10px;font-size:12px;box-shadow:0 4px 14px rgba(0,0,0,.12);min-width:140px;z-index:2}
.tt .h{color:var(--muted);margin-bottom:4px}.tt .r{display:flex;align-items:center;gap:8px;justify-content:space-between}.tt .r b{font-variant-numeric:tabular-nums}.tt .r span{color:var(--ink2);display:inline-flex;align-items:center;gap:6px}
details.tv{margin-top:10px;font-size:13px}details.tv summary{color:var(--ink2);cursor:pointer}
.tw{overflow-x:auto;margin-top:8px}table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--grid)}th{color:var(--ink2);font-weight:600}
td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}
.ins ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.ins li{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;padding:10px 12px;border-radius:8px;background:var(--page)}
.ins .kind{font-size:12px;font-weight:600;color:var(--brand);min-width:92px}.ins .txt{flex:1;min-width:240px}
.badge{font-size:12px;color:var(--ink2);display:inline-flex;gap:5px;align-items:center;white-space:nowrap}.badge b{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;color:#fff;font-size:10px}
.badge.good b{background:var(--st-good)}.badge.warning b{background:var(--st-warning);color:#0b0b0b}.badge.critical b{background:var(--st-critical)}.badge.neutral b{background:var(--st-neutral);color:#0b0b0b}
.text{white-space:pre-wrap}footer{margin-top:18px;display:grid;gap:12px}footer .card h3{font-size:14px}footer ul{margin:8px 0 0;padding-left:18px;color:var(--ink2);font-size:13px}
@media print{button.theme,details.tv summary{display:none}}
`;

// Tooltips and hover interactions read data from <script type="application/json"> and set text with textContent.
const JS = `
(function(){
var root=document.documentElement;var btn=document.querySelector('button.theme');
if(btn)btn.addEventListener('click',function(){var dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme: dark)').matches);root.setAttribute('data-theme',dark?'light':'dark');});
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function row(name,value,color){var r=el('div','r');var s=el('span');if(color){var k=el('i','k line');k.style.setProperty('--c','var(--s'+color+')');s.appendChild(k);}s.appendChild(document.createTextNode(name));r.appendChild(s);r.appendChild(el('b',null,value));return r;}
document.querySelectorAll('figure.card').forEach(function(fig){
  var cd=fig.querySelector('script.cd');if(!cd)return;var d=JSON.parse(cd.textContent);var tt=fig.querySelector('.tt');var svg=fig.querySelector('svg');var plot=fig.querySelector('.plot');
  function place(px,py){var w=plot.clientWidth;tt.hidden=false;var tw=tt.offsetWidth;var x=px+14;if(x+tw>w)x=px-tw-14;tt.style.left=Math.max(0,x)+'px';tt.style.top=Math.max(0,py-10)+'px';}
  function hide(){tt.hidden=true;var xh=svg.querySelector('.xh');if(xh)xh.setAttribute('visibility','hidden');}
  if(d.kind==='line'){
    var hit=svg.querySelector('.hit'),xh=svg.querySelector('.xh'),cur=-1;
    function show(i,py){cur=i;var x=d.xs[i];xh.setAttribute('x1',x);xh.setAttribute('x2',x);xh.setAttribute('visibility','visible');tt.replaceChildren(el('div','h',d.x[i]));d.series.forEach(function(s){tt.appendChild(row(s.name,s.values[i],s.color));});var sc=svg.getBoundingClientRect().width/d.W;place(x*sc,py==null?20:py);}
    function nearest(cx){var r=svg.getBoundingClientRect();var sc=r.width/d.W;var x=(cx-r.left)/sc;var b=0;for(var i=1;i<d.xs.length;i++)if(Math.abs(d.xs[i]-x)<Math.abs(d.xs[b]-x))b=i;return b;}
    hit.addEventListener('pointermove',function(e){show(nearest(e.clientX),e.clientY-plot.getBoundingClientRect().top);});
    hit.addEventListener('pointerleave',hide);svg.addEventListener('blur',hide);
    svg.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var i=cur<0?d.xs.length-1:Math.min(d.xs.length-1,Math.max(0,cur+(e.key==='ArrowRight'?1:-1)));show(i);}if(e.key==='Escape')hide();});
  } else {
    fig.querySelectorAll('.bm').forEach(function(g){
      function show(e){var i=+g.getAttribute('data-i');tt.replaceChildren();if(d.kind==='bar'){var it=d.items[i];tt.appendChild(el('div','h',it.label));tt.appendChild(row('Value',it.value));if(it.note)tt.appendChild(el('div','h',it.note));}else{var c=d.cells[i];tt.appendChild(el('div','h',c.cat));tt.appendChild(row(c.name,c.value));if(c.raw)tt.appendChild(row('Value',c.raw));}
        var r=plot.getBoundingClientRect(),b=g.getBoundingClientRect();var px=e&&e.clientX?e.clientX-r.left:b.left-r.left+b.width/2;place(px,b.top-r.top);}
      g.addEventListener('pointermove',show);g.addEventListener('focus',function(){show();});g.addEventListener('pointerleave',hide);g.addEventListener('blur',hide);
    });
  }
});
})();`;

export function renderDashboard(spec) {
  const errors = validateSpec(spec);
  if (errors.length) throw Object.assign(new Error(`Invalid dashboard specification:\n- ${errors.join('\n- ')}`), { errors });
  uid = 0;
  const now = spec.generated_at || new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
  const per = spec.period ? `${dateVN(spec.period.from)} – ${dateVN(spec.period.to)}` : '';
  const cmp = spec.compare_period ? ` · vs. ${dateVN(spec.compare_period.from)} – ${dateVN(spec.compare_period.to)}` : '';
  const render = { line: lineChart, bar: barChart, stacked_bar: stackedBar, table: tableBlock, insights: insightsBlock,
    text: (x) => `<section class="card wide">${x.title ? `<h3>${esc(x.title)}</h3>` : ''}<p class="text">${esc(x.body)}</p></section>` };
  const blocks = spec.blocks.map((b) => render[b.type](b)).join('\n');
  const list = (title, items) => (items?.length ? `<section class="card"><h3>${esc(title)}</h3><ul>${items.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></section>` : '');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(spec.title)}</title><style>${CSS}</style></head>
<body><div class="viz-root">
<header><div><h1>${esc(spec.title)}</h1>${spec.subtitle ? `<p>${esc(spec.subtitle)}</p>` : ''}<div class="meta">${esc(per + cmp)}${per ? ' · ' : ''}Created at ${esc(now)} (Vietnam time)</div></div><button class="theme" type="button">Light / dark</button></header>
${kpiTiles(spec.kpis)}
<main class="grid2">
${blocks}
</main>
<footer>${list('Data limitations', spec.warnings)}${list('Sources', spec.sources)}</footer>
</div><script>${JS}</script></body></html>`;
}

// Generate the filename from the title by removing Vietnamese diacritics, lowercasing, and using hyphens.
export const slug = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'dashboard';

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const file = args.find((x, i) => !x.startsWith("--") && (outIdx < 0 || i !== outIdx + 1));
  if (!file) { console.error('Usage: node dashboard.mjs <spec.json> [--out reports/ten.html]'); process.exit(2); }
  let spec;
  try { spec = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error(`Could not read ${file}: ${e.message}`); process.exit(1); }
  let html;
  try { html = renderDashboard(spec); } catch (e) { console.error(e.message); process.exit(1); }
  const day = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const out = outIdx >= 0 ? args[outIdx + 1] : path.join('reports', `${day}-${slug(spec.title)}.html`);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, html, 'utf8');
  console.log(path.resolve(out));
}
