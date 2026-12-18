import { icon, emblem } from './icons.js';
import { byId, dimension, external, paper, recordText } from './ui.js';

export function studyCard(s) {
  return `${emblem(s.id)}<span><span class="node-name">${s.name} <span>${s.year}</span></span><span class="node-topic">${s.setting} · ${s.topic}</span></span>`;
}
function map(db, guide) {
  return `<section class="study-map panel" aria-label="Study map">
  <div class="map-head"><h2>Study map</h2><a href="#/table/all" class="link">${icon('grid', 16)} H–O–C–E table</a></div>
  <div class="map-inner">
    <svg class="connections" preserveAspectRatio="none" viewBox="0 0 1000 500" aria-hidden="true">
     <path vector-effect="non-scaling-stroke" d="M500 78 Q812 153 808 361 Q500 477 192 361 Q188 153 500 78Z"/>
     <path class="spokes" d="M500 80 V255 L197 361 M500 255 L803 361" vector-effect="non-scaling-stroke"/>
    </svg>
    ${db.studies.map((s) => `<a href="${guide && s.id === 'beggel' ? '#/guide/2' : '#/explore/' + s.id}" class="node node-${s.id}" data-study="${s.id}" data-move>${studyCard(s)}</a>`).join('')}
    ${db.comparisons.pairs.map((p, i) => `<a class="edge edge-${i}" href="#/compare/${p.ids.join('/')}" data-move aria-label="Compare ${p.ids.map((id) => byId(db, id).name).join(' and ')} · ${p.label}">${icon('swap', 15)}${p.label}</a>`).join('')}
    <a class="map-story" aria-label="${guide ? 'Open Beggel' : 'Follow the story'}" href="#/guide/${guide ? 2 : 1}">${icon(guide ? 'arrow' : 'play', 22)}<span>${guide ? 'Open Beggel' : 'Follow the story'}</span></a>
  </div>
  <p class="map-help">${icon('cursor', 17)} Choose a study to read it, or a connection to compare two studies.</p>
 </section>`;
}
export function back(href = '#/explore', label = 'Study map') {
  return `<a class="link" href="${href}">${icon('left', 16)} ${label}</a>`;
}
export function explore(db, state) {
  if (!state.id)
    return `<div class="hero"><div class="hero-copy"><div class="kicker">${icon('waves', 21)} Freshwater ecology</div><h1>${db.hypothesis.title}</h1><p>${db.hypothesis.definition}</p></div>
 <img class="illustration" src="assets/goby.webp" alt="" width="2172" height="724"></div>${map(db, state.guide)}`;
  const s = byId(db, state.id);
  return `<div class="trail">${back()}${external(paper(s), 'Publication')}</div>
 <h1 class="study-title">${s.title}</h1>
 <section class="constellation study-map panel" aria-label="Study details">
  <div class="hub" data-hub>${studyCard(s)}</div>
  ${Object.entries(db.hypothesis.dimensions)
    .map(
      ([k, label]) => `<article class="facet panel tint-${k}" id="facet-${k}">
    <h2>${dimension(k, label)}</h2><p>${recordText(db, s.id, k)}</p></article>`,
    )
    .join('')}
 </section>
 <div class="below"><span class="muted">${icon('paper', 15)} Select a number to see the highlighted passage.</span>
 <a class="btn primary" href="#/evidence/${s.id}">Explore evidence ${icon('arrow', 16)}</a></div>`;
}
