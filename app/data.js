// VN Stat Atlas — every figure below is sourced and dated.
// Primary source: General Statistics Office of Vietnam (GSO), press releases
// of 6 Jan 2025 (2024 socio-economic statistics) and the 2024 Mid-Term
// Population and Housing Census (1 Apr 2024). Figures checked a second time
// against GSO-based reporting (VCCI, Vietnam.vn, US-ASEAN, MBS Outlook).
// Rounding: populations to 1 decimal place in millions unless an exact census
// count is shown; money in US dollars unless stated otherwise.

export const SOURCE_GSO_2024 = 'General Statistics Office of Vietnam (GSO), 2024';
export const SOURCE_CENSUS = 'GSO, 2024 Mid-Term Population and Housing Census, 1 Apr 2024';

export const YEARS = [2019, 2020, 2021, 2022, 2023, 2024];

// Real GDP growth, % year on year (GSO).
export const gdpGrowth = [
  { year: 2019, growth: 7.02 },
  { year: 2020, growth: 2.91 },
  { year: 2021, growth: 2.58 },
  { year: 2022, growth: 8.02 },
  { year: 2023, growth: 5.05 },
  { year: 2024, growth: 7.09 },
];

// Population, millions, rounded to 1 decimal (GSO).
export const population = [
  { year: 2020, pop: 97.6 },
  { year: 2021, pop: 98.5 },
  { year: 2022, pop: 99.5 },
  { year: 2023, pop: 100.3 },
  { year: 2024, pop: 101.0 },
];

// GDP per capita, USD (GSO, as compiled in MBS Vietnam Outlook, Aug 2025).
export const gdpPerCapita = [
  { year: 2019, usd: 3267 },
  { year: 2020, usd: 3491 },
  { year: 2021, usd: 3586 },
  { year: 2022, usd: 3756 },
  { year: 2023, usd: 4163 },
  { year: 2024, usd: 4700 },
];

// Headline indicators for 2024 (GSO).
export const kpi2024 = [
  { label: 'Population', value: '101.0m', note: '1 Apr 2024 census: 101,112,656 people', source: SOURCE_CENSUS },
  { label: 'GDP', value: '$476.3bn', note: 'VND 11,511.9 trillion at current prices', source: SOURCE_GSO_2024 },
  { label: 'GDP growth', value: '+7.09%', note: '4th highest in 2011–2024; target was 6–6.5%', source: SOURCE_GSO_2024 },
  { label: 'GDP per capita', value: '$4,700', note: 'Up $377 on 2023', source: SOURCE_GSO_2024 },
  { label: 'Consumer prices (CPI)', value: '+3.63%', note: 'Average CPI, 2024 vs 2023; core inflation 2.71%', source: SOURCE_GSO_2024 },
  { label: 'Total trade', value: '$786.29bn', note: 'Exports $405.53bn · Imports $380.76bn', source: SOURCE_GSO_2024 },
  { label: 'Trade surplus', value: '$24.77bn', note: '9th consecutive year of surplus', source: SOURCE_GSO_2024 },
  { label: 'Labour productivity', value: '$9,182', note: 'Per worker, current prices', source: SOURCE_GSO_2024 },
];

// Economic structure, 2024: share of GDP and sector growth (GSO).
export const sectors2024 = [
  { sector: 'Services', share: 42.36, growth: 7.38, note: 'Largest share of GDP' },
  { sector: 'Industry & construction', share: 37.64, growth: 8.24, note: 'Fastest-growing sector' },
  { sector: 'Agriculture, forestry & fishery', share: 11.86, growth: 3.27, note: 'Hit by Typhoon Yagi in Sep 2024' },
  { sector: 'Product taxes less subsidies', share: 8.14, growth: null, note: 'Taxes on products, net of subsidies' },
];

// Trade, 2024, USD billion (GSO).
export const trade2024 = {
  exports: 405.53, exportsGrowth: 14.3,
  imports: 380.76, importsGrowth: 16.7,
  total: 786.29, totalGrowth: 15.4,
  surplus: 24.77,
  fdiRegistered: 38.23, fdiDisbursed: 25.35,
  // Bilateral balances, USD billion (GSO).
  partners: [
    { partner: 'United States', balance: 104.6, kind: 'Surplus', note: 'Largest surplus; +25.6% on 2023' },
    { partner: 'European Union', balance: 35.4, kind: 'Surplus', note: '+23.2% on 2023' },
    { partner: 'Japan', balance: 3.2, kind: 'Surplus', note: '+91.9% on 2023' },
    { partner: 'China', balance: -83.7, kind: 'Deficit', note: 'Largest deficit; +69.5% on 2023' },
  ],
};

// Largest provinces/cities by population, 2024, on pre-2025-merger boundaries
// (Vietnam had 63 provinces/cities until the June 2025 mergers).
// Ho Chi Minh City and Hanoi: exact 1 Apr 2024 census counts (GSO).
// Thanh Hoa, Nghe An: GSO provincial figures compiled by Vietnam Briefing.
// Dong Nai: 2024 population series, pre-merger boundary (3,365,400).
export const topProvinces = [
  { name: 'Ho Chi Minh City', type: 'Centrally governed city', pop: 9.5, exact: 9521886, share: 9.4, region: 'Southeast' },
  { name: 'Hanoi', type: 'Capital · centrally governed city', pop: 8.7, exact: 8685607, share: 8.6, region: 'Red River Delta' },
  { name: 'Thanh Hoa', type: 'Province', pop: 3.8, exact: 3760650, share: 3.7, region: 'North Central Coast' },
  { name: 'Nghe An', type: 'Province', pop: 3.5, exact: 3470988, share: 3.4, region: 'North Central Coast' },
  { name: 'Dong Nai', type: 'Province', pop: 3.4, exact: 3365400, share: 3.3, region: 'Southeast' },
];

export function yearRecord(year) {
  const g = gdpGrowth.find((r) => r.year === year);
  const p = population.find((r) => r.year === year);
  const c = gdpPerCapita.find((r) => r.year === year);
  return { year, growth: g ? g.growth : null, pop: p ? p.pop : null, perCapita: c ? c.usd : null };
}
