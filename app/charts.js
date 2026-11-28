// charts.js — small hand-drawn SVG charts. No library: the whole site ships
// in a handful of kilobytes, and every chart is drawn from the same derived
// figures the tables show, so a chart can never tell a different story.

import { moneyShort } from './format.js';

// Grouped bars for income vs spending across six months. Returns an SVG
// string sized by viewBox, so it stays sharp at any width.
export function monthlyBarsSvg(trend) {
  const width = 640;
  const height = 210;
  const baseline = 172;
  const maxValue = Math.max(...trend.map((row) => Math.max(row.income, row.spent))) * 1.12;
  const groupWidth = width / trend.length;
  const barWidth = 26;
  let shapes = '';

  trend.forEach((row, index) => {
    const centre = groupWidth * index + groupWidth / 2;
    const incomeHeight = (row.income / maxValue) * (baseline - 28);
    const spentHeight = (row.spent / maxValue) * (baseline - 28);
    const isCurrent = index === trend.length - 1;
    shapes += `<rect x="${centre - barWidth - 3}" y="${baseline - incomeHeight}" width="${barWidth}" height="${incomeHeight}" rx="4" fill="#2f5d46" opacity="${isCurrent ? '1' : '0.45'}"/>`;
    shapes += `<rect x="${centre + 3}" y="${baseline - spentHeight}" width="${barWidth}" height="${spentHeight}" rx="4" fill="#c2603e" opacity="${isCurrent ? '1' : '0.55'}"/>`;
    shapes += `<text x="${centre}" y="${baseline + 22}" text-anchor="middle" class="chart-label">${row.month.slice(0, 3)}</text>`;
    shapes += `<text x="${centre + barWidth / 2 + 3}" y="${baseline - spentHeight - 8}" text-anchor="middle" class="chart-value">${moneyShort(row.spent)}</text>`;
  });

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income and spending by month, June to November">
    <line x1="8" y1="${baseline}" x2="${width - 8}" y2="${baseline}" stroke="#d8cfbc" stroke-width="2"/>
    ${shapes}
  </svg>`;
}

// A donut of November spending by category, drawn as stroked circle arcs.
export function categoryDonutSvg(summaries, totalSpent) {
  const size = 240;
  const centre = size / 2;
  const radius = 88;
  const stroke = 34;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  let arcs = '';

  for (const summary of summaries) {
    if (summary.spent <= 0) continue;
    const share = summary.spent / totalSpent;
    const dash = Math.max(share * circumference - 3, 0);
    arcs += `<circle cx="${centre}" cy="${centre}" r="${radius}" fill="none" stroke="${summary.colour}" stroke-width="${stroke}" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${centre} ${centre})"/>`;
    offset += share * circumference;
  }

  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Share of November spending by category">
    ${arcs}
    <text x="${centre}" y="${centre - 8}" text-anchor="middle" class="donut-total">${moneyShort(totalSpent)}</text>
    <text x="${centre}" y="${centre + 18}" text-anchor="middle" class="chart-label">spent in November</text>
  </svg>`;
}

// One horizontal progress bar, shared by budgets and goals so both pages
// read the same way: filled share, colour, and a warning tint past 90%.
export function progressBarHtml(ratio, colour, label) {
  const clamped = Math.min(Math.max(ratio, 0), 1);
  const hot = ratio >= 0.9;
  return `<div class="bar" role="progressbar" aria-label="${label}" aria-valuenow="${Math.round(clamped * 100)}" aria-valuemin="0" aria-valuemax="100">
    <div class="bar-fill${hot ? ' bar-fill-hot' : ''}" style="width:${(clamped * 100).toFixed(1)}%;background:${colour}"></div>
  </div>`;
}
