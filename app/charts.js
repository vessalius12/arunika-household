// charts.js — small SVG charts drawn in code, no library, no network.
// One clear job: turn numbers into readable SVG bar and line charts.
import { moneyShort, shortMonth } from './store.js';

function svgOpen(w, h) {
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Chart">';
}

export function cashflowChart(history, currentMonth, currentIncome, currentSpending) {
  const rows = history.slice(-5).concat([{ month: currentMonth, income: currentIncome, spending: currentSpending }]);
  const w = 640; const h = 220; const padL = 44; const padB = 26; const padT = 12;
  const max = Math.max(1000, ...rows.map((r) => Math.max(r.income, r.spending)));
  const bw = (w - padL - 16) / rows.length;
  const barW = Math.min(26, (bw - 14) / 2);
  let s = svgOpen(w, h);
  for (let g = 1; g <= 4; g++) {
    const y = padT + ((h - padB - padT) * g) / 4;
    s += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - 8) + '" y2="' + y + '" stroke="#e3e8e4" stroke-width="1"/>';
  }
  rows.forEach((r, i) => {
    const x = padL + 8 + i * bw;
    const ih = ((h - padB - padT) * r.income) / max;
    const sh = ((h - padB - padT) * r.spending) / max;
    const yBase = h - padB;
    s += '<rect x="' + x + '" y="' + (yBase - ih) + '" width="' + barW + '" height="' + ih + '" fill="#0f4c4c" rx="3"/>';
    s += '<rect x="' + (x + barW + 4) + '" y="' + (yBase - sh) + '" width="' + barW + '" height="' + sh + '" fill="#e8a33d" rx="3"/>';
    s += '<text x="' + (x + barW) + '" y="' + (h - 8) + '" font-size="11" fill="#5f6f6d" text-anchor="middle">' + shortMonth(r.month) + '</text>';
  });
  s += '<text x="4" y="' + (padT + 8) + '" font-size="11" fill="#5f6f6d">' + moneyShort(max) + '</text>';
  s += '</svg>';
  s += '<p class="legend"><span><i style="background:#0f4c4c"></i>Income</span><span><i style="background:#e8a33d"></i>Spending</span></p>';
  return s;
}

export function savingsLineChart(history, currentMonth, currentSaved) {
  const rows = history.slice(-5).map((r) => ({ month: r.month, saved: r.income - r.spending }));
  rows.push({ month: currentMonth, saved: currentSaved });
  const w = 640; const h = 200; const padL = 44; const padB = 26; const padT = 28;
  const max = Math.max(1000, ...rows.map((r) => r.saved));
  const min = 0;
  const xAt = (i) => padL + 8 + (i * (w - padL - 24)) / Math.max(1, rows.length - 1);
  const yAt = (v) => padT + ((h - padB - padT) * (max - v)) / (max - min || 1);
  let s = svgOpen(w, h);
  for (let g = 0; g <= 3; g++) {
    const y = padT + ((h - padB - padT) * g) / 3;
    s += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - 8) + '" y2="' + y + '" stroke="#e3e8e4" stroke-width="1"/>';
  }
  const points = rows.map((r, i) => xAt(i).toFixed(1) + ',' + yAt(r.saved).toFixed(1)).join(' ');
  s += '<polyline points="' + points + '" fill="none" stroke="#0f4c4c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  rows.forEach((r, i) => {
    const lx = Math.max(30, Math.min(w - 30, xAt(i)));
    const ly = yAt(r.saved);
    const ty = ly < 34 ? ly + 20 : ly - 10;
    s += '<circle cx="' + xAt(i) + '" cy="' + yAt(r.saved) + '" r="4.5" fill="#e8a33d" stroke="#0f4c4c" stroke-width="1.5"/>';
    s += '<text x="' + lx + '" y="' + ty + '" font-size="11" fill="#1d2a2a" text-anchor="middle">' + moneyShort(r.saved) + '</text>';
    s += '<text x="' + xAt(i) + '" y="' + (h - 8) + '" font-size="11" fill="#5f6f6d" text-anchor="middle">' + shortMonth(r.month) + '</text>';
  });
  s += '</svg>';
  return s;
}

export function categoryBars(items) {
  // items: [{label, spent, limit}]
  let s = '';
  for (const it of items) {
    const pct = it.limit > 0 ? Math.min(100, Math.round((it.spent / it.limit) * 100)) : 0;
    const over = it.spent > it.limit;
    s += '<div class="row-between"><span><strong>' + it.label + '</strong></span>'
      + '<span>' + moneyShort(it.spent) + ' of ' + moneyShort(it.limit) + ' &middot; ' + pct + '%</span></div>'
      + '<div class="bar"><span class="' + (over ? 'over' : '') + '" style="width:' + pct + '%"></span></div>';
  }
  return s;
}
