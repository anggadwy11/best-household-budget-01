// money-flow.js — a Sankey-style flow of the month's money: income on the
// left, every destination on the right, each stream as wide as the money
// it carries. The flows are sorted largest first and the labels sit in
// their own column with leader lines, so even the smallest pot stays
// readable at thumbnail size. Widths are proportional to the amounts, so
// the picture and the tables always agree.

import { moneyShort, percent } from './format.js';

export function moneyFlowSvg(income, flows) {
  const width = 1080;
  const height = 340;
  const top = 30;
  const flowHeight = 288;
  const leftX = 8;
  const leftW = 110;
  const rightX = 700;
  const rightW = 112;
  const labelX = 836;
  const midX = (leftX + leftW + rightX) / 2;
  const sorted = flows.slice().sort((a, b) => b.amount - a.amount);

  let shapes = `<rect x="${leftX}" y="${top}" width="${leftW}" height="${flowHeight}" rx="6" fill="#2f5d46"/>`;
  shapes += `<text x="${leftX + leftW / 2}" y="${top - 10}" text-anchor="middle" class="chart-value">Money in · ${moneyShort(income)}</text>`;

  let yLeft = top;
  let yRight = top;
  let labels = '';
  sorted.forEach((flow, index) => {
    const h = Math.max((flow.amount / income) * flowHeight, 2);
    const l0 = yLeft;
    const l1 = yLeft + h;
    const r0 = yRight;
    const r1 = yRight + h;
    shapes += `<path d="M ${leftX + leftW} ${l0.toFixed(1)} C ${midX} ${l0.toFixed(1)}, ${midX} ${r0.toFixed(1)}, ${rightX} ${r0.toFixed(1)} L ${rightX} ${r1.toFixed(1)} C ${midX} ${r1.toFixed(1)}, ${midX} ${l1.toFixed(1)}, ${leftX + leftW} ${l1.toFixed(1)} Z" fill="${flow.colour}" opacity="0.42"/>`;
    shapes += `<rect x="${rightX}" y="${r0.toFixed(1)}" width="${rightW}" height="${h.toFixed(1)}" fill="${flow.colour}"/>`;
    const labelY = top + 10 + index * 19;
    const nodeMid = (r0 + r1) / 2;
    labels += `<line x1="${rightX + rightW + 3}" y1="${nodeMid.toFixed(1)}" x2="${labelX - 8}" y2="${labelY - 4}" stroke="#d8cfbc" stroke-width="1.5"/>`;
    labels += `<text x="${labelX}" y="${labelY}" class="chart-value">${flow.name} · ${moneyShort(flow.amount)} · ${percent(flow.amount / income)}</text>`;
    yLeft += h;
    yRight += h;
  });

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Where November's income went, by category">
    ${shapes}
    ${labels}
  </svg>`;
}
