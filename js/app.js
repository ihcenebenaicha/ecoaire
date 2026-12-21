import { icon } from './icons.js';
import { route, external, repo } from './ui.js';
import { explore } from './triangle.js';
import { compare, table, exportTable } from './compare.js';
import { evidence } from './evidence.js';
import { sourceReader, renderFigure } from './sources.js';

const main = document.querySelector('main');
const dialog = document.querySelector('#source');
const header = document.querySelector('header');
const footer = document.querySelector('footer');
const pages = { explore, compare, table, evidence };
let db, state, timeout, reader, moveFrom, nextFocus;
const files = ['hypothesis', 'studies', 'records', 'comparisons', 'results', 'story', 'passages'];

async function loadData() {
  // Keep the data and the importing JS on the same release after deployment.
  const revision = new URL(import.meta.url).search;
  const values = await Promise.all(
    files.map(async (name) => {
      const response = await fetch('./data/' + name + '.json' + revision);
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

  if (page === 'compare' && (!id || id === 'all')) {
    page = 'table';
    id = 'all';
  }
  if (!page || page === 'content' || page === 'methods') {
    page = 'explore';
    id = null;
  }
  if (page === 'evidence') id ||= 'matrix';
  const study = db.studies.some((s) => s.id === id);
  const pair = db.comparisons.pairs.find((p) => p.ids.join('/') === id + '/' + other);
  const paths = {
    explore: (!id || study) && !other,
    compare: !!pair,
    table: !!pair || (id === 'all' && !other),
    evidence: (study || id === 'matrix') && !other,
  };
  if (extra || !Object.hasOwn(paths, page) || !paths[page]) {
    history.replaceState(null, '', '#/explore');
    return parseRoute();
  }
  return {
    page,
    id,
    pair,
    guide: step?.route === path ? guide : null,
    ref: q.get('ref'),
    claim: q.get('claim'),
    origin: q.get('origin'),
    metric: q.get('metric') === 'mass' ? 'mass' : 'length',
    scope: q.get('scope') === 'all' ? 'all' : 'known',
    contrast: q.get('contrast') === 'species' ? 'species' : 'trials',
  };
}
function changeParam(k, v) {
  const url = new URL(location.href);
  if (!url.hash || url.hash === '#content') url.hash = '#/explore';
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
      ${n > 1 ? `<a class="square" href="#/guide/${n - 1}" aria-label="Previous step">${icon('left')}</a>` : ''}
      <a class="btn primary" href="${n === db.story.length ? '#/explore' : '#/guide/' + (n + 1)}">${step.next}${icon('arrow', 16)}</a>
      <button class="square" data-exit aria-label="Leave guide" title="Leave guide">${icon('close')}</button>
    </div></section>`;
}
function formatTaxa(root) {
  const pattern =
    /\b(?:D(?:ikerogammarus|\.) villosus|G(?:ammarus|\.) (?:pulex|fossarum)|P(?:ontogammarus|\.) robustoides|Neogobius melanostomus|Babka gymnotrachelus|Dikerogammarus(?= spp\.)|Ponticola kessleri)\b/g;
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

const welcomeKey = 'ecoaire-tour-v2';
let offered = false;
function invite() {
  if (offered || state.guide || state.page !== 'explore' || state.id || state.ref) return '';
  offered = true;
  try {
    if (localStorage.getItem(welcomeKey)) return '';
    localStorage.setItem(welcomeKey, '1');
  } catch {}
  return `<aside class="invite" aria-label="Tour invitation">
 <button class="dismiss" data-dismiss aria-label="Dismiss invitation">${icon('close', 17)}</button>
 <a class="link" href="#/guide/1">First visit? Take a quick tour ${icon('arrow', 15)}</a><p>Follow a result back to the paper in five steps.</p></aside>`;
}
function render() {
  reader.close(false);
  state = parseRoute();
  const nav = ['explore', 'evidence']
    .map((page) => {
      const current = page === (state.page === 'evidence' ? 'evidence' : 'explore');
      return `<a href="#/${page}" ${current ? 'aria-current="page"' : ''}>${icon(page, 18)}${page === 'explore' ? 'Explore' : 'Evidence'}</a>`;
    })
    .join('');
  header.innerHTML = `<div class="wrap top"><a class="logo" href="#/explore"><img src="assets/mark.svg" height="41" width="41" alt="">EcoAIRE</a>
 <nav aria-label="Main">${nav}</nav><div class="tools">
 <button class="share" aria-label="Copy link to this view" title="Copy link" data-copy>${icon('share', 19)}</button>
 <a class="btn" href="#/guide/1">${icon('play', 18)} ${state.guide ? 'Restart guide' : 'Start guide'}</a>${invite()}</div></div>`;
  document.title =
    state.page[0].toUpperCase() + state.page.slice(1) + ' · Invasional meltdown | EcoAIRE';
  main.innerHTML = guideBar(state.guide) + pages[state.page](db, state);
  formatTaxa(main);
  renderFigure(db, main.querySelector('[data-crop]'));
  footer.innerHTML = `<div class="footer-left">${icon('waves', 17)} Hypothesis from ${external(db.hypothesis.network, 'Hi Knowledge')}</div><div class="footer-right">${external(repo + '#methodology', 'Methodology')}${external(repo, 'GitHub')}</div>`;
  if (nextFocus) {
    window.scrollTo(0, nextFocus.y);
    const target = [...main.querySelectorAll('a')].find((a) => a.hash === nextFocus.hash);
    target?.focus({ preventScroll: true });
  } else {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  nextFocus = null;
  const hub = main.querySelector('[data-hub]');
  if (hub && moveFrom && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const b = hub.getBoundingClientRect();
    const dx = moveFrom.x + moveFrom.width / 2 - b.x - b.width / 2;
    const dy = moveFrom.y + moveFrom.height / 2 - b.y - b.height / 2;
    hub.animate(
      [
        { translate: dx + 'px ' + dy + 'px', scale: 0.84 },
        { translate: '0px 0px', scale: 1 },
      ],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.25,1)' },
    );
  }
  moveFrom = null;
  if (state.ref) {
    const button = [...main.querySelectorAll('[data-source]')].find(
      (b) =>
        b.dataset.source === state.ref &&
        (b.dataset.claim || null) === state.claim &&
        (b.dataset.origin || null) === state.origin,
    );
    if (button?.closest('details')) button.closest('details').open = true;
    reader.show(state.ref, button, state.claim, state.origin);
  }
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

function dismiss() {
  const intro = document.querySelector('.invite');
  if (intro?.contains(document.activeElement)) document.querySelector('.tools>.btn').focus();
  intro?.remove();
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dismiss();
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('button,a');
  if (!e.target.closest('.invite') || el?.hasAttribute('data-dismiss')) dismiss();
  if (!el || dialog.contains(el) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const d = el.dataset;
  if (el.classList.contains('skip')) {
    e.preventDefault();
    main.focus();
    return;
  }
  if ('copy' in d) return share();
  if ('export' in d) return exportTable(db, state.pair);
  if (d.source) return reader.show(d.source, el, d.claim, d.origin);
  if ('exit' in d) {
    reader.close();
    changeParam('guide', null);
    render();
    return;
  }
  if (!el.hash || el.target) return;
  if ('move' in d) moveFrom = el.getBoundingClientRect();
  if (el.closest('.guide-actions') && el.classList.contains('primary') && state.guide === 1)
    moveFrom = main.querySelector('[data-study=beggel]').getBoundingClientRect();
  if ('preserve' in d) nextFocus = { hash: el.hash, y: window.scrollY };
  if (el.hash === location.hash) {
    e.preventDefault();
    if (!('preserve' in d)) render();
    else nextFocus = null;
  }
});
async function start() {
  try {
    db = await loadData();
    reader = sourceReader(db, changeParam, formatTaxa, share);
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
