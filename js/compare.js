import { icon, emblem } from './icons.js';
import { byId, author, status, dimension, cite, heading, route } from './ui.js';

export function compare(db, state) {
  const { pair, highlight } = state;
  const ids = pair?.ids || db.studies.map((s) => s.id);
  const studies = ids.map((id) => byId(db, id));
  const select = db.comparisons.pairs
    .map(
      (p) =>
        `<a href="${route('compare/' + p.ids.join('/'), { focus: highlight ? 'yes' : '' })}" ${p === pair ? 'aria-current="true"' : ''}>
      ${p.ids.map((id) => byId(db, id).name).join(' × ')}</a>`,
    )
    .join('');
  return (
    heading(
      'Compare studies',
      pair?.question || 'Three studies, three questions',
      pair?.common ||
        'Follow the same four questions across the papers. Each catalogue label applies to a different aspect of invasional meltdown.',
    ) +
    `<div class="toolbar"><nav class="tabs pairs" aria-label="Study comparisons">
      <a href="#/compare/all" ${!pair ? 'aria-current="true"' : ''}>All three</a>${select}</nav>
      ${pair ? `<button class="toggle" data-highlight aria-pressed="${highlight}"><span></span>Highlight differences</button>` : ''}</div>
    ${pair ? `<aside class="callout insight"><span class="tag">${pair.theme}</span><p>${pair.difference}</p></aside>` : ''}
    <section class="comparison panel cols-${ids.length}" aria-label="H O C E comparison">
      <div class="compare-row col-head"><div class="small-caps">Study</div>
        ${studies.map((s) => `<div><a href="#/explore/${s.id}">${emblem(s.id)}<span>${s.name} · ${s.year}</span></a>${status(s)}</div>`).join('')}</div>
      ${Object.entries(db.hypothesis.dimensions)
        .map(
          ([key, label]) =>
            `<div class="compare-row ${highlight && pair?.focus.includes(key) ? 'highlight' : ''}">
          <h2>${dimension(key, label)}${highlight && pair?.focus.includes(key) ? '<small>Key difference</small>' : ''}</h2>
          ${studies
            .map(
              (s) => `<div><b class="mobile-label">${author(s)} · ${s.year}</b>
            <p>${db.records[s.id][key].summary}</p>${cite(db, s.id, key)}</div>`,
            )
            .join('')}
        </div>`,
        )
        .join('')}
    </section>
    ${
      pair
        ? `<div class="two notes"><section><h2>How the measures differ</h2><p>${pair.measurement}</p>
      <a class="link" href="#/evidence/${pair.next}">Inspect the evidence ${icon('arrow', 16)}</a></section>
      <section><h2>What remains open</h2><p>${pair.limit}</p>
      <a class="link" href="#/evidence/matrix">Open evidence matrix ${icon('arrow', 16)}</a></section></div>`
        : `<div class="notes"><h2>What the labels leave out</h2><p>Diet, growth and predation risk have different units, baselines and beneficiaries. Choose a pair above to see which aspects change together.</p><a class="link" href="#/evidence/matrix">Inspect each prediction ${icon('arrow', 16)}</a></div>`
    }`
  );
}
