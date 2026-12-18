import { icon, emblem } from './icons.js';
import { author, status, cite, dimension, external, paper, route, byId } from './ui.js';

function studyNode(s, active, guide) {
  return `<a href="${route('explore/' + s.id, { guide })}" class="node node-${s.id}" ${active ? 'aria-current="true"' : ''} data-study="${s.id}">
    ${emblem(s.id)}
    <span class="node-name">${s.name} <span>${s.year}</span></span>
    <span class="node-topic">${s.setting} · ${s.topic}</span>
    ${status(s)}
  </a>`;
}
function edge(pair, n) {
  return `<a class="edge edge-${n}" href="#/compare/${pair.ids.join('/')}" aria-label="${pair.label}. Compare ${pair.ids.map((id) => (id === 'blonska' ? 'Błońska' : id)).join(' and ')}">${icon('swap', 15)}${pair.label}</a>`;
}

function map(db, current, guide) {
  return `<section class="study-map panel" aria-label="Study map">
    <div class="map-head">
      <h2>Study map</h2>
      <a class="link" href="#/compare/all">Compare all three ${icon('arrow', 16)}</a>
    </div>
    <div class="map-inner">
      <svg class="connections" preserveAspectRatio="none" viewBox="0 0 1000 500" aria-hidden="true">
        <path d="M500 95 Q810 162 803 399 Q500 477 197 399 Q190 162 500 95Z" class="large-lines"/><path class="small-lines" d="M500 80 Q175 107 230 333 Q500 593 770 333 Q825 107 500 80Z" vector-effect="non-scaling-stroke"/>
      </svg>
      ${db.studies.map((s) => studyNode(s, s.id === current, guide)).join('')}
      <span class="pair-hint">Compare two studies</span>
      ${db.comparisons.pairs.map(edge).join('')}
    </div>
    <p class="map-help">${icon('cursor', 17)} Choose a study to read it, or a connection to compare two studies.</p>
  </section>`;
}
function detail(db, current, facet, guide) {
  const s = byId(db, current);
  const position = db.studies.indexOf(s);
  function step(n, direction) {
    const next = db.studies[(position + n + 3) % 3];
    return `<a href="${route('explore/' + next.id, { guide })}" data-step="${direction}" aria-label="${n > 0 ? 'Next' : 'Previous'} study, ${next.name}" class="square">${icon(direction, 17)}</a>`;
  }
  return `<article id="details" tabindex="-1" class="study-detail panel">
    <div class="between"><div class="kicker">${icon('paper', 16)} Study details</div>
      <div class="pager">${step(-1, 'left')}<span>${position + 1} / 3</span>${step(1, 'right')}</div></div>
    <div class="study-name"><h2>${author(s)} <span>(${s.year})</span></h2>${status(s)}</div>
    <p class="paper-title">${s.title}</p>
    <div class="facets">${Object.entries(db.hypothesis.dimensions)
      .map(([key, title]) => {
        const r = db.records[current][key],
          open = key === facet;
        return `<div class="facet">
        <h3><button data-facet="${key}" aria-expanded="${open}" aria-controls="facet-${key}">${dimension(key, title)}${icon('down', 17)}</button></h3>
        <div id="facet-${key}" class="facet-body" ${open ? '' : 'hidden'}>
          <p>${r.summary}</p>${cite(db, current, key)}
        </div></div>`;
      })
      .join('')}</div>
    <div class="detail-actions"><a class="btn primary" href="#/evidence/${current}">Explore evidence ${icon('arrow', 17)}</a>
    ${external(paper(s), 'View paper')}</div>
    <a class="mobile-back link" href="#/explore/${current}">Back to study map</a>
  </article>`;
}
export function explore(db, state) {
  const h = db.hypothesis;
  return `<div class="hero">
    <div class="hero-copy"><div class="kicker">${icon('waves', 21)} Freshwater ecology</div>
    <h1>${h.title}</h1><p>${h.definition}</p></div>
    <img class="illustration" src="assets/goby.webp" alt="" width="2172" height="724">
  </div>
  <div class="workspace">${map(db, state.id, state.guide)}${detail(db, state.id, state.facet, state.guide)}</div>`;
}
