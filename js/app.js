import { icon } from './icons.js';
import { route, external, repo } from './ui.js';
import { explore } from './triangle.js';
import { compare } from './compare.js';
import { evidence } from './evidence.js';
import { methods, sourceContent } from './sources.js';

const main = document.querySelector('main');
const dialog = document.querySelector('#source');
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const pages = { explore, compare, evidence, methods };
let db, state, timeout, opener, nextFocus;
const files = ['hypothesis', 'studies', 'records', 'comparisons', 'results', 'story'];

async function loadData() {
  const values = await Promise.all(
    files.map(async (name) => {
      const response = await fetch('./data/' + name + '.json');
      if (!response.ok) throw new Error(name + ' ' + response.status);
      return response.json();
    }),
  );
  return Object.fromEntries(files.map((name, i) => [name, values[i]]));
}

function notify(text) {
  const toast = document.querySelector('#toast');
  toast.textContent = text;
  clearTimeout(timeout);
  timeout = setTimeout(() => (toast.textContent = ''), 3600);
}

// A URL encodes the displayed comparison, controls and optional guide stop.
function parseRoute() {
  const [path, query] = location.hash.slice(1).replace(/^\//, '').split('?');
  const q = new URLSearchParams(query);
  let [page, id, other, extra] = path.split('/');
  const guide = Number(q.get('guide'));
  const step = db.story[guide - 1];
  if (page === 'guide' && db.story[Number(id) - 1]) {
    const n = Number(id);
    history.replaceState(null, '', route(db.story[n - 1].route, { guide: n }));
    return parseRoute();
  }
  if (!page || page === 'content') page = 'explore';
  if (page === 'explore') id ||= 'blonska';
  if (page === 'compare') id ||= 'all';
  if (page === 'evidence') id ||= 'matrix';
  const study = db.studies.some((s) => s.id === id);
  const pair = db.comparisons.pairs.find((p) => p.ids.join('/') === id + '/' + other);
  const paths = {
    explore: study && !other,
    methods: !id,
    compare: !!pair || (id === 'all' && !other),
    evidence: (study || id === 'matrix') && !other,
  };
  if (extra || !Object.hasOwn(paths, page) || !paths[page]) {
    history.replaceState(null, '', '#/explore/blonska');
    notify('Unknown view. The study map is open.');
    return parseRoute();
  }
  const facet = q.get('facet');
  const guideFits = step && (step.route === path || (guide === 1 && page === 'explore'));
  return {
    page,
    id,
    pair,
    guide: guideFits ? guide : null,
    facet: Object.hasOwn(db.hypothesis.dimensions, facet) ? facet : 'H',
    metric: q.get('metric') === 'mass' ? 'mass' : 'length',
    scope: q.get('scope') === 'all' ? 'all' : 'known',
    contrast: q.get('contrast') === 'species' ? 'species' : 'trials',
    highlight: q.get('focus') === 'yes' || (guideFits && guide === 2 && q.get('focus') !== 'no'),
  };
}
function changeParam(k, v) {
  const url = new URL(location.href);
  if (!url.hash || url.hash === '#content') url.hash = '#/explore/blonska';
  const [path, query] = url.hash.split('?');
  const q = new URLSearchParams(query);
  if (v) q.set(k, v);
  else q.delete(k);
  url.hash = path + (q.size ? '?' + q : '');
  history.replaceState(null, '', url);
}
function guideBar(n) {
  if (!n) return '';
  const step = db.story[n - 1];
  return `<section class="guide" aria-label="Guided tour">
    <div><div class="kicker">Guide · ${n} of ${db.story.length}</div><h2>${step.title}</h2><p>${step.text}</p></div>
    <div class="guide-actions">
      ${n > 1 ? `<a class="link" href="#/guide/1">Restart</a><a class="square" href="#/guide/${n - 1}" aria-label="Previous step">${icon('left')}</a>` : ''}
      <a class="btn primary" href="${n === db.story.length ? '#/evidence/matrix' : '#/guide/' + (n + 1)}">${step.next}${icon('arrow', 16)}</a>
      <button class="square" data-exit aria-label="Leave guide" title="Leave guide">${icon('close')}</button>
    </div></section>`;
}
function formatTaxa(root) {
  const pattern =
    /\b(?:D(?:ikerogammarus|\.) villosus|G(?:ammarus|\.) (?:pulex|fossarum)|P(?:ontogammarus|\.) robustoides|Neogobius melanostomus|Babka gymnotrachelus|Ponticola kessleri)\b/g;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest('i')) nodes.push(walker.currentNode);
  }
  for (const node of nodes) {
    const text = node.data;
    const matches = Array.from(text.matchAll(pattern));
    if (!matches.length) continue;
    const parts = [];
    let i = 0;
    for (const match of matches) {
      const taxon = document.createElement('i');
      taxon.textContent = match[0];
      parts.push(text.slice(i, match.index), taxon);
      i = match.index + match[0].length;
    }
    node.replaceWith(...parts, text.slice(i));
  }
}
function render() {
  if (dialog.open) dialog.close();
  state = parseRoute();
  const nav = Object.keys(pages)
    .map((page) => {
      const name = page[0].toUpperCase() + page.slice(1);
      return `<a href="#/${page}" ${state.page === page ? 'aria-current="page"' : ''}>${icon(page, 18)}${name}</a>`;
    })
    .join('');
  header.innerHTML = `<div class="wrap top">
    <a class="logo" href="#/explore"><img src="assets/mark.svg" height="41" width="41" alt="">EcoAIRE</a>
    <nav aria-label="Main">${nav}</nav>
    <div class="tools"><button class="share" aria-label="Copy link to this view" title="Copy link" data-copy>${icon('share', 19)}</button>
    <a class="btn" href="#/guide/1">${icon('play', 18)} ${state.guide ? 'Restart guide' : 'Start guide'}</a></div>
    </div>`;
  document.title =
    state.page[0].toUpperCase() + state.page.slice(1) + ' · Invasional meltdown | EcoAIRE';
  main.innerHTML = guideBar(state.guide) + pages[state.page](db, state);
  formatTaxa(main);
  footer.innerHTML = `<div class="footer-left">${icon('info', 15)} Study labels from ${external(db.hypothesis.catalogue, 'ORKG')}<span>·</span> Hypothesis from ${external(db.hypothesis.network, 'Hi Knowledge')}</div>
    <div class="footer-right"><a href="#/methods" class="link">Methods & sources</a><span>·</span>${external(repo, 'GitHub')}</div>`;
  if (nextFocus) {
    const { selector, y, mobileDetail } = nextFocus;
    if (mobileDetail && window.matchMedia('(max-width: 1039px)').matches) {
      main.querySelector('#details')?.focus({ preventScroll: true });
      main.querySelector('#details')?.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, y);
      document.querySelector(selector)?.focus({ preventScroll: true });
    }
  } else {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  nextFocus = null;
}

async function share() {
  if (location.protocol === 'file:')
    return notify('This offline copy is local. Share the HTML file to share the explorer.');
  try {
    await navigator.clipboard.writeText(location.href);
    notify('Link copied to clipboard');
  } catch {
    window.prompt('Copy the address of this view', location.href);
  }
}
function openSource(button) {
  const [id, key, claim] = button.dataset.source.split('/');
  opener = button;
  dialog.innerHTML = sourceContent(db, id, key, claim);
  formatTaxa(dialog);
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.addEventListener('close', () => {
  if (!dialog.open && document.activeElement === document.body && opener?.isConnected)
    opener.focus({ preventScroll: true });
  opener = null;
});
document.addEventListener('click', (event) => {
  if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
  const el = event.target.closest('button,a');
  if (!el || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const d = el.dataset;
  if (el.classList.contains('skip')) {
    event.preventDefault();
    main.focus();
    return;
  }
  if ('copy' in d) return share();
  if (d.source) return openSource(el);
  if ('close' in d) return dialog.close();
  if ('exit' in d) {
    changeParam('guide', null);
    document.querySelector('.guide').remove();
    state.guide = null;
    nextFocus = { selector: '#content', y: 0 };
    render();
  }
  if ('highlight' in d) {
    changeParam('focus', state.highlight ? 'no' : 'yes');
    nextFocus = { selector: '[data-highlight]', y: window.scrollY };
    render();
  }
  if (d.facet) {
    const expanded = el.getAttribute('aria-expanded') === 'true';
    for (const button of main.querySelectorAll('[data-facet]')) {
      const open = button === el && !expanded;
      button.setAttribute('aria-expanded', String(open));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    }
    changeParam('facet', expanded ? null : d.facet);
  }
  if (!el.hash || el.target || el.classList.contains('skip')) return;
  const stay = 'preserve' in d || d.study || d.step;
  if (stay) {
    const selector = d.study
      ? '[data-study="' + d.study + '"]'
      : d.step
        ? '[data-step="' + d.step + '"]'
        : '.tabs a[aria-current]';
    nextFocus = { selector, y: window.scrollY, mobileDetail: !!d.study };
  }
  if (el.hash === location.hash) {
    event.preventDefault();
    if (dialog.open) dialog.close();
    if (!('preserve' in d)) render();
    else nextFocus = null;
  }
});

async function start() {
  try {
    db = await loadData();
    render();
    window.addEventListener('hashchange', render);
  } catch (error) {
    console.error(error);
    main.innerHTML = `<section class="panel prose"><h1>Study data unavailable</h1>
      <p>Check your connection and retry. For a local copy, start the HTTP server described in the README.</p>
      <button class="btn primary" id="retry">Retry</button>
      <p>${external('https://doi.org/10.1007/s10750-012-1349-9', 'Brandner')} ·
      ${external('https://doi.org/10.1111/fwb.12647', 'Błońska')} ·
      ${external('https://doi.org/10.1186/s12898-016-0088-6', 'Beggel')}</p></section>`;
    document.querySelector('#retry').onclick = () => location.reload();
  }
}
start();
