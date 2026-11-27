// VN Stat Atlas — hash router + page state. State lives here, in one place:
// the year in focus, the chart type, the table search text and the sort.
// Every control re-renders the current page, so a control always does
// what it says. window.__shotReady tells a screenshot script when the
// page is on screen.

import { aboutPage, economyPage, missing, overview, populationPage, regionsPage, tradePage } from './views.js';

const app = document.getElementById('app');

const state = {
  year: 2024,
  chartType: 'bar',
  query: '',
  sortKey: null,
  sortDir: 'asc',
};

const ROUTES = {
  '': overview,
  '/': overview,
  '/population': populationPage,
  '/economy': economyPage,
  '/trade': tradePage,
  '/regions': regionsPage,
  '/about': aboutPage,
};

const TITLES = {
  '': 'VN Stat Atlas — Vietnam in Numbers',
  '/': 'VN Stat Atlas — Vietnam in Numbers',
  '/population': 'Population | VN Stat Atlas',
  '/economy': 'Economy | VN Stat Atlas',
  '/trade': 'Trade | VN Stat Atlas',
  '/regions': 'Provinces | VN Stat Atlas',
  '/about': 'About & Sources | VN Stat Atlas',
};

function route() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : null;
}

function render() {
  window.__shotReady = false;
  const hash = route();
  const view = hash === null ? missing : ROUTES[hash];
  document.title = hash === null ? 'Not found | VN Stat Atlas' : TITLES[hash];
  app.innerHTML = view(state);
  document.querySelectorAll('.site-header nav a').forEach((a) => {
    const target = a.getAttribute('href').slice(1) || '/';
    a.classList.toggle('active', target === (hash ?? ''));
    if (target === '/') a.setAttribute('aria-current', hash === '/' || hash === '' ? 'page' : 'false');
  });
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// One delegated listener for every control on every page.
app.addEventListener('click', (event) => {
  const chartBtn = event.target.closest('[data-chart]');
  if (chartBtn) {
    state.chartType = chartBtn.dataset.chart;
    render();
    return;
  }
  const th = event.target.closest('th[data-sort]');
  if (th) {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortKey = key;
      state.sortDir = 'asc';
    }
    render();
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'year-select') {
    state.year = Number(event.target.value);
    render();
  }
});

app.addEventListener('input', (event) => {
  if (event.target.id === 'table-search') {
    state.query = event.target.value;
    // Re-render, then keep the caret in the search box.
    const pos = event.target.selectionStart;
    render();
    const box = document.getElementById('table-search');
    if (box) {
      box.focus();
      box.setSelectionRange(pos, pos);
    }
  }
});

window.addEventListener('hashchange', () => {
  state.query = '';
  state.sortKey = null;
  state.sortDir = 'asc';
  render();
});

render();
