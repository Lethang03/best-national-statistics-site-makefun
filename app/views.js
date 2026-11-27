// VN Stat Atlas — one function per page. All values are escaped; every
// control on a page is wired up by main.js after render.

import { barChart, lineChart, shareBars } from './charts.js';
import {
  SOURCE_CENSUS, SOURCE_GSO_2024, YEARS, gdpGrowth, gdpPerCapita,
  kpi2024, population, sectors2024, topProvinces, trade2024, yearRecord,
} from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (n) => n.toLocaleString('en-US');

function chartFor(rows, state, title, unit) {
  return state.chartType === 'line'
    ? lineChart(rows, { title, unit, highlightLabel: String(state.year) })
    : barChart(rows, { title, unit, highlightLabel: String(state.year) });
}

function chartToggle(state) {
  return `<div class="controls" role="group" aria-label="Chart type">
    <span id="chart-type-label"><strong>Chart:</strong></span>
    <span class="seg" aria-labelledby="chart-type-label">
      <button type="button" data-chart="bar" aria-pressed="${state.chartType === 'bar'}">Columns</button>
      <button type="button" data-chart="line" aria-pressed="${state.chartType === 'line'}">Line</button>
    </span>
    <label for="year-select">Year in focus</label>
    <select id="year-select">${YEARS.map((y) => `<option value="${y}"${y === state.year ? ' selected' : ''}>${y}</option>`).join('')}</select>
  </div>
  <p class="hint">Pick a year to highlight it in the charts and tables. Switch between columns and line — the same figures, drawn differently.</p>`;
}

function sortTh(label, key, state, cls = '') {
  const dir = state.sortKey === key ? (state.sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc') : '';
  return `<th data-sort="${key}" class="${cls} ${dir}" scope="col">${label}</th>`;
}

function sortRows(rows, state, keyOf) {
  if (!state.sortKey) return rows;
  const dir = state.sortDir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = keyOf(a, state.sortKey);
    const vb = keyOf(b, state.sortKey);
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    return String(va).localeCompare(String(vb)) * dir;
  });
}

function filterRows(rows, state, haystack) {
  const q = state.query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((r) => haystack(r).toLowerCase().includes(q));
}

function searchBox(state, label) {
  return `<div class="controls"><label for="table-search">${label}</label>
    <input type="search" id="table-search" placeholder="Type to filter…" value="${esc(state.query)}"></div>`;
}

export function overview(state) {
  const cards = kpi2024.map((k) => `<li class="kpi">
    <div class="kpi-label">${esc(k.label)}</div>
    <div class="kpi-value">${esc(k.value)}</div>
    <p class="kpi-note">${esc(k.note)}</p></li>`).join('');
  const gdpRows = gdpGrowth.map((r) => ({ label: String(r.year), value: r.growth }));
  const popRows = population.map((r) => ({ label: String(r.year), value: r.pop }));
  const rec = yearRecord(state.year);
  return `<p class="eyebrow">Vietnam · 2019–2024</p>
<h1>Vietnam in numbers</h1>
<p class="lede">One atlas for the figures people actually look up: how many people live in Vietnam, how fast its economy grows, what it sells to the world — each number with its source and year, nothing guessed.</p>
${chartToggle(state)}
<div class="cols">
  <section class="panel"><h2>GDP growth</h2>
    ${chartFor(gdpRows, state, 'Real GDP growth, % per year', '%')}
    <p class="source-note">Growth slowed to 2.58% in the COVID year 2021, then rebounded to 8.02% in 2022 — the fastest in the series. Source: GSO.</p>
  </section>
  <section class="panel"><h2>Population</h2>
    ${chartFor(popRows, state, 'Population, millions', 'm')}
    <p class="source-note">Vietnam passed 100 million people in 2023. Source: GSO.</p>
  </section>
</div>
<ul class="kpis">${cards}</ul>
<p class="source-note">Headline indicators, 2024. Source: ${esc(SOURCE_GSO_2024)}; population count: ${esc(SOURCE_CENSUS)}.</p>
<section class="panel"><h2>Year in focus: ${state.year}</h2>
  <p>${state.year === 2024
    ? '2024 was a recovery year: GDP grew 7.09%, trade hit a record $786.29 billion, and GDP per capita reached $4,700.'
    : `In ${state.year}, real GDP grew ${rec.growth !== null ? rec.growth.toFixed(2) + '%' : '—'}${rec.pop !== null ? ` and the population stood at ${rec.pop.toFixed(1)} million` : ''}${rec.perCapita !== null ? `, with GDP per capita at $${fmt(rec.perCapita)}` : ''}.`}
    Change the year above to explore each year.</p>
  <p><a href="#/economy">Explore the economy →</a> &nbsp; <a href="#/population">Explore the population →</a> &nbsp; <a href="#/trade">Explore trade →</a></p>
</section>`;
}

export function populationPage(state) {
  const rows = sortRows(filterRows(population, state, (r) => String(r.year)), state, (r, k) => (k === 'pop' ? r.pop : r.year));
  const change = (i) => {
    if (i === 0) return '—';
    const d = population[i].pop - population[i - 1].pop;
    return `+${d.toFixed(1)}m (+${((d / population[i - 1].pop) * 100).toFixed(1)}%)`;
  };
  const body = rows.length ? rows.map((r) => {
    const i = population.findIndex((x) => x.year === r.year);
    return `<tr${r.year === state.year ? ' class="hl"' : ''}>
      <td>${r.year}</td><td class="num">${r.pop.toFixed(1)}</td><td class="num">${change(i)}</td>
      <td>${r.year === 2024 ? 'Census year — 101,112,656 people counted on 1 Apr 2024' : 'GSO annual estimate'}</td></tr>`;
  }).join('') : `<tr><td colspan="4" class="empty">No year matches “${esc(state.query)}”.</td></tr>`;
  const chartRows = population.map((r) => ({ label: String(r.year), value: r.pop }));
  return `<p class="eyebrow">People</p>
<h1>Population of Vietnam</h1>
<p class="lede">From 97.6 million in 2020 to 101.0 million in 2024 — about 3.4 million more people in four years. The 2024 census counted 101,112,656 people on 1 April 2024.</p>
${chartToggle(state)}
<section class="panel"><h2>Population by year</h2>
  ${chartFor(chartRows, state, 'Population, millions', 'm')}
</section>
${searchBox(state, 'Search the table')}
<div class="table-wrap"><table>
  <caption>Population by year — click a column heading to sort</caption>
  <thead><tr>${sortTh('Year', 'year', state)}${sortTh('Population (millions)', 'pop', state, 'num')}<th scope="col">Change on previous year</th><th scope="col">Note</th></tr></thead>
  <tbody>${body}</tbody>
</table></div>
<p class="source-note">Source: ${esc(SOURCE_GSO_2024)}; 2024 count: ${esc(SOURCE_CENSUS)}. Figures rounded to 1 decimal place; the highlighted row is your year in focus.</p>
<div class="callout"><p><strong>Why it matters:</strong> a growing, young workforce is the base of Vietnam's growth story — and the reason labour productivity ($9,182 per worker in 2024) is watched as closely as headcount.</p></div>`;
}

export function economyPage(state) {
  const rec = yearRecord(state.year);
  const gdpRows = gdpGrowth.map((r) => ({ label: String(r.year), value: r.growth }));
  const capRows = gdpPerCapita.map((r) => ({ label: String(r.year), value: r.usd }));
  const secRows = sortRows(filterRows(sectors2024, state, (r) => r.sector), state, (r, k) => (k === 'share' ? r.share : (k === 'growth' ? (r.growth ?? -1) : r.sector)));
  const secBody = secRows.length ? secRows.map((r) => `<tr>
    <td>${esc(r.sector)}</td><td class="num">${r.share.toFixed(2)}%</td>
    <td class="num">${r.growth === null ? '—' : `+${r.growth.toFixed(2)}%`}</td><td>${esc(r.note)}</td></tr>`).join('')
    : `<tr><td colspan="4" class="empty">No sector matches “${esc(state.query)}”.</td></tr>`;
  return `<p class="eyebrow">Economy</p>
<h1>The economy in 2024</h1>
<p class="lede">GDP of $476.3 billion, growing 7.09% — above the National Assembly's 6–6.5% target, despite Typhoon Yagi. GDP per capita reached $4,700, up $377 on 2023.</p>
${chartToggle(state)}
<div class="cols">
  <section class="panel"><h2>GDP growth</h2>
    ${chartFor(gdpRows, state, 'Real GDP growth, % per year', '%')}
    <p class="source-note">Source: GSO. 2024 growth was the 4th highest in 2011–2024, behind only 2018, 2019 and 2022.</p>
  </section>
  <section class="panel"><h2>GDP per capita</h2>
    ${chartFor(capRows, state, 'GDP per capita, USD', '')}
    <p class="source-note">Source: GSO, as compiled in MBS Vietnam Outlook (Aug 2025). Per-capita income rose every year in the series, even in 2020–2021.</p>
  </section>
</div>
<section class="panel"><h2>Year in focus: ${state.year}</h2>
  <p>Real GDP grew <strong>${rec.growth !== null ? rec.growth.toFixed(2) + '%' : '—'}</strong>${rec.perCapita !== null ? ` and GDP per capita was <strong>$${fmt(rec.perCapita)}</strong>` : ''}.</p>
  <p>Consumer prices rose <strong>3.63%</strong> on average in 2024 (core inflation 2.71%), and labour productivity reached <strong>$9,182</strong> per worker.</p>
</section>
<section class="panel"><h2>What the economy is made of — 2024</h2>
  ${shareBars(sectors2024)}
  ${searchBox(state, 'Search sectors')}
  <div class="table-wrap"><table>
    <caption>Share of GDP and growth by sector, 2024 — click a heading to sort</caption>
    <thead><tr>${sortTh('Sector', 'sector', state)}${sortTh('Share of GDP', 'share', state, 'num')}${sortTh('Growth', 'growth', state, 'num')}<th scope="col">Note</th></tr></thead>
    <tbody>${secBody}</tbody>
  </table></div>
  <p class="source-note">Source: ${esc(SOURCE_GSO_2024)}. Shares sum to 100.00%. Services contributed 49.46% of the year's added-value growth, industry &amp; construction 45.17%, agriculture 5.37%.</p>
</section>`;
}

export function tradePage(state) {
  const t = trade2024;
  const partRows = sortRows(filterRows(t.partners, state, (r) => r.partner), state, (r, k) => (k === 'balance' ? r.balance : r.partner));
  const partBody = partRows.length ? partRows.map((r) => `<tr>
    <td>${esc(r.partner)}</td>
    <td><span class="pill${r.kind === 'Deficit' ? ' deficit' : ''}">${r.kind}</span></td>
    <td class="num ${r.balance >= 0 ? 'pos' : 'neg'}">${r.balance >= 0 ? '+' : '−'}$${Math.abs(r.balance).toFixed(1)}bn</td>
    <td>${esc(r.note)}</td></tr>`).join('')
    : `<tr><td colspan="4" class="empty">No partner matches “${esc(state.query)}”.</td></tr>`;
  return `<p class="eyebrow">Trade</p>
<h1>Trade: a record year</h1>
<p class="lede">Total goods trade reached $786.29 billion in 2024 — up 15.4% on 2023 and the highest ever recorded. Exports grew 14.3%, imports 16.7%, leaving a surplus of $24.77 billion: the ninth straight year in surplus.</p>
<ul class="kpis">
  <li class="kpi"><div class="kpi-label">Exports</div><div class="kpi-value">$405.53bn</div><p class="kpi-note">+14.3% on 2023. 37 product groups each topped $1bn.</p></li>
  <li class="kpi"><div class="kpi-label">Imports</div><div class="kpi-value">$380.76bn</div><p class="kpi-note">+16.7% on 2023.</p></li>
  <li class="kpi"><div class="kpi-label">Total trade</div><div class="kpi-value">$786.29bn</div><p class="kpi-note">+15.4% on 2023 — a record.</p></li>
  <li class="kpi"><div class="kpi-label">Trade surplus</div><div class="kpi-value">$24.77bn</div><p class="kpi-note">9th consecutive surplus year.</p></li>
</ul>
<section class="panel"><h2>Exports vs imports, 2024</h2>
  ${barChart([{ label: 'Exports', value: t.exports }, { label: 'Imports', value: t.imports }], { title: 'Goods trade, USD billion', unit: '' })}
  <p class="source-note">Foreign-invested firms shipped 71.7% of exports ($290.94bn); domestic firms 28.3% ($114.59bn). Source: GSO.</p>
</section>
<section class="panel"><h2>Foreign investment</h2>
  <p>Registered FDI reached <strong>$38.23 billion</strong> in 2024 from 114 countries and territories, and disbursed FDI hit a record <strong>$25.35 billion</strong> (+9.4% on 2023). Source: GSO.</p>
</section>
<section class="panel"><h2>Biggest bilateral balances</h2>
  ${searchBox(state, 'Search partners')}
  <div class="table-wrap"><table>
    <caption>Trade balance by partner, 2024 — click a heading to sort</caption>
    <thead><tr>${sortTh('Partner', 'partner', state)}<th scope="col">Balance type</th>${sortTh('Balance', 'balance', state, 'num')}<th scope="col">Note</th></tr></thead>
    <tbody>${partBody}</tbody>
  </table></div>
  <p class="source-note">Source: ${esc(SOURCE_GSO_2024)}. The surplus with the United States ($104.6bn) is more than four times the total national surplus; the deficit with China ($83.7bn) is its mirror image.</p>
</section>`;
}

export function regionsPage(state) {
  const rows = sortRows(filterRows(topProvinces, state, (r) => `${r.name} ${r.region} ${r.type}`), state, (r, k) => (k === 'pop' ? r.pop : (k === 'share' ? r.share : r.name)));
  const body = rows.length ? rows.map((r, i) => `<tr>
    <td>${i + 1}</td><td><strong>${esc(r.name)}</strong><br><span class="source-note">${esc(r.type)}</span></td>
    <td class="num">${r.pop.toFixed(1)}</td><td class="num">${fmt(r.exact)}</td>
    <td class="num">${r.share.toFixed(1)}%</td><td>${esc(r.region)}</td></tr>`).join('')
    : `<tr><td colspan="6" class="empty">No province matches “${esc(state.query)}”.</td></tr>`;
  const chartRows = topProvinces.map((r) => ({ label: r.name.replace('Ho Chi Minh City', 'HCMC'), value: r.pop }));
  return `<p class="eyebrow">Provinces</p>
<h1>Where people live</h1>
<p class="lede">The five largest provinces and cities hold about 28% of Vietnam's people. Ho Chi Minh City (9.5m) and Hanoi (8.7m) together are nearly one in five Vietnamese.</p>
<section class="panel"><h2>Largest provinces by population, 2024</h2>
  ${barChart(chartRows, { title: 'Population, millions', unit: 'm' })}
</section>
${searchBox(state, 'Search provinces')}
<div class="table-wrap"><table>
  <caption>Top 5 provinces and cities by population, 2024 — click a heading to sort</caption>
  <thead><tr><th scope="col">#</th>${sortTh('Province / city', 'name', state)}${sortTh('Population (millions)', 'pop', state, 'num')}<th scope="col" class="num">Exact count (1 Apr 2024)</th>${sortTh('Share of Vietnam', 'share', state, 'num')}<th scope="col">Region</th></tr></thead>
  <tbody>${body}</tbody>
</table></div>
<div class="callout"><p><strong>Read this carefully:</strong> these are the boundaries <em>before</em> Vietnam's 2025 administrative mergers, which cut 63 provinces and cities to 34 from 1 July 2025. Ho Chi Minh City and Hanoi are exact census counts; Thanh Hoa, Nghe An and Dong Nai are the pre-merger provincial figures for 2024. After the mergers, the enlarged Ho Chi Minh City counts about 14.0 million people — a different boundary, not a different year.</p></div>
<p class="source-note">Sources: ${esc(SOURCE_CENSUS)} (Ho Chi Minh City, Hanoi); GSO provincial figures via Vietnam Briefing (Thanh Hoa, Nghe An); 2024 population series, pre-merger boundary (Dong Nai). Rounded to 1 decimal place in millions.</p>`;
}

export function aboutPage() {
  return `<p class="eyebrow">About</p>
<h1>About VN Stat Atlas</h1>
<p class="lede">An independent, original atlas of Vietnam's national statistics — built to answer, in one place, the questions people actually ask about the country: how many people, how rich, how fast, and what it trades.</p>
<h2>Method</h2>
<ul class="tight">
  <li><strong>One primary source.</strong> Headline figures come from the General Statistics Office of Vietnam (GSO), principally its 6 January 2025 release of 2024 socio-economic statistics and the 2024 Mid-Term Population and Housing Census (1 April 2024).</li>
  <li><strong>Checked twice.</strong> Each figure was cross-checked against GSO-based reporting (VCCI, Vietnam.vn, US-ASEAN, MBS Vietnam Outlook) before publication here.</li>
  <li><strong>No estimates presented as facts.</strong> Where a figure is rounded, the page says so. Where boundaries changed (the 2025 provincial mergers), the page says which boundary applies.</li>
  <li><strong>Everything is dated.</strong> Every table and chart names its year and source, so a figure is never left floating without context.</li>
</ul>
<h2>Sources</h2>
<ul class="tight">
  <li>General Statistics Office of Vietnam — 2024 socio-economic statistics (press conference, 6 Jan 2025): GDP $476.3bn, growth 7.09%, GDP per capita $4,700, CPI +3.63%, trade $786.29bn, surplus $24.77bn, labour productivity $9,182, sector shares and growth.</li>
  <li>GSO — 2024 Mid-Term Population and Housing Census: 101,112,656 people on 1 Apr 2024; Ho Chi Minh City 9,521,886; Hanoi 8,685,607.</li>
  <li>GSO provincial figures, compiled by Vietnam Briefing: Thanh Hoa 3,760,650; Nghe An 3,470,988 (pre-merger boundaries, 2024).</li>
  <li>2024 population series (pre-merger boundary): Dong Nai 3,365,400.</li>
  <li>MBS Vietnam Outlook (Aug 2025), compiling GSO data: GDP per capita 2019–2023; nominal GDP series.</li>
</ul>
<h2>Rounding and limits</h2>
<ul class="tight">
  <li>Populations are rounded to 1 decimal place in millions; exact census counts are shown where available.</li>
  <li>Growth rates are shown to 2 decimal places, exactly as published by the GSO.</li>
  <li>Figures cover 2019–2024. 2025 figures are not shown: they were not yet final when this atlas was compiled.</li>
  <li>VN Stat Atlas is not affiliated with the GSO or any government body, and it does not reproduce any official site's branding, text or images.</li>
</ul>
<h2>How to use this site</h2>
<p>Use the navigation above to move between Overview, Population, Economy, Trade and Provinces. On chart pages, pick a <strong>year in focus</strong> to highlight it, switch between <strong>columns and line</strong> charts, click any table heading to <strong>sort</strong>, and type in the search box to <strong>filter</strong> a table. The site works offline: every page, chart and figure is a file in this site, and nothing is fetched from the network.</p>`;
}

export function missing() {
  return `<h1>Page not found</h1>
<p>There is no page at this address. Try the <a href="#/">Overview</a>, or one of the sections in the navigation above.</p>`;
}
