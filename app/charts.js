// VN Stat Atlas — hand-drawn SVG charts. No library, no network:
// every chart is built from the data in data.js as inline SVG.

const BAR = '#0e7a6b';
const HIGHLIGHT = '#c98a1b';
const LINE = '#0b2a4a';
const GRID = '#dbe3ea';
const TEXT = '#334155';

function niceMax(values) {
  const m = Math.max(...values, 1);
  const step = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / step) * step;
}

function chartShell({ width = 720, height = 300, title, yLabel, children, xLabels }) {
  const padL = 52, padB = 34, padT = 32, padR = 10;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}" class="chart">
    <text x="${padL}" y="16" class="chart-title">${title}</text>
    ${children({ padL, padB, padT, padR, innerW, innerH })}
    ${xLabels.map((l, i) => `<text x="${padL + (i + 0.5) * (innerW / xLabels.length)}" y="${height - 10}" text-anchor="middle" class="axis-label">${l}</text>`).join('')}
  </svg>`;
}

function gridlines(max, { padL, padT, innerW, innerH }) {
  const ticks = [0, 0.5, 1].map((f) => f * max);
  return ticks.map((v) => {
    const y = padT + innerH - (v / max) * innerH;
    return `<line x1="${padL}" y1="${y}" x2="${padL + innerW}" y2="${y}" stroke="${GRID}" stroke-width="1"/>
      <text x="${padL - 6}" y="${y + 4}" text-anchor="end" class="axis-label">${v}</text>`;
  }).join('');
}

// Column chart. `rows` are {label, value}; `highlightLabel` gets the gold bar.
export function barChart(rows, { title, unit = '', highlightLabel = null, height = 300 } = {}) {
  const max = niceMax(rows.map((r) => r.value));
  return chartShell({
    title, height,
    xLabels: rows.map((r) => r.label),
    children: ({ padL, padT, innerW, innerH }) => {
      const slot = innerW / rows.length;
      const bw = Math.min(56, slot * 0.62);
      const bars = rows.map((r, i) => {
        const h = (r.value / max) * innerH;
        const x = padL + i * slot + (slot - bw) / 2;
        const y = padT + innerH - h;
        const fill = r.label === highlightLabel ? HIGHLIGHT : BAR;
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${fill}">
          <title>${r.label}: ${r.value}${unit}</title></rect>
          <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" class="bar-value">${r.value}${unit}</text>`;
      }).join('');
      return gridlines(max, { padL, padT, innerW, innerH }) + bars;
    },
  });
}

// Line chart with dots and value labels.
export function lineChart(rows, { title, unit = '', highlightLabel = null, height = 300 } = {}) {
  const max = niceMax(rows.map((r) => r.value));
  const min = 0;
  return chartShell({
    title, height,
    xLabels: rows.map((r) => r.label),
    children: ({ padL, padT, innerW, innerH }) => {
      const step = innerW / Math.max(rows.length - 1, 1);
      const pts = rows.map((r, i) => {
        const x = padL + i * step;
        const y = padT + innerH - ((r.value - min) / (max - min)) * innerH;
        return { x, y, r };
      });
      const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const dots = pts.map((p) => {
        const hot = p.r.label === highlightLabel;
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${hot ? 7 : 5}" fill="${hot ? HIGHLIGHT : LINE}" stroke="#fff" stroke-width="2">
          <title>${p.r.label}: ${p.r.value}${unit}</title></circle>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 12).toFixed(1)}" text-anchor="middle" class="bar-value">${p.r.value}${unit}</text>`;
      }).join('');
      return gridlines(max, { padL, padT, innerW, innerH })
        + `<path d="${path}" fill="none" stroke="${LINE}" stroke-width="2.5" stroke-linejoin="round"/>` + dots;
    },
  });
}

// Horizontal share bars for the sector mix (part of the economy page).
export function shareBars(rows) {
  const max = Math.max(...rows.map((r) => r.share));
  return `<div class="share-bars">${rows.map((r) => `
    <div class="share-row">
      <span class="share-name">${r.sector}</span>
      <span class="share-track"><span class="share-fill" style="width:${((r.share / max) * 100).toFixed(1)}%"></span></span>
      <span class="share-value">${r.share.toFixed(2)}%</span>
    </div>`).join('')}</div>`;
}
