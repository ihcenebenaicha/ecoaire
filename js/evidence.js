import { icon } from './icons.js';
import { byId, cite, route, tabs } from './ui.js';

function matrix(db) {
  return `<section class="panel matrix">
 <p>We turned the papers’ questions into five claims. Select a claim for its origin, or a cell for the evidence.</p>
 <div class="matrix-row matrix-head"><strong>Claim & origin</strong>${db.studies.map((s) => `<strong>${s.name} · ${s.year}</strong>`).join('')}</div>
 ${db.comparisons.matrix
   .map(
     (row) => `<div class="matrix-row">
 <button class="claim" data-source="${row.source}" data-origin="${row.id}"><span class="statement">${row.claim}</span><span>${icon('paper', 13)} ${byId(db, row.source.split('.')[0]).name} · ${db.passages[row.source.split('.')[0]].refs[row.source.split('.')[1]].title}</span></button>
 ${row.cells
   .map(
     (
       [verdict],
       i,
     ) => `<button data-claim="${row.id}" data-source="${db.studies[i].id}.${row.targets[i]}" aria-label="${db.studies[i].name} · ${verdict}. ${row.claim}">
 <span class="mobile-label">${db.studies[i].name}</span><span class="result ${verdict.toLowerCase()}">${verdict}${icon('right', 13)}</span></button>`,
   )
   .join('')}</div>`,
   )
   .join('')}
 <p class="matrix-key"><b>Untested</b> means the comparison was absent. <b>Inconclusive</b> means the test left it unresolved.</p>
 </section>`;
}
const test = (t) =>
  t.p
    ? `F<sub>${t.df.join(', ')}</sub> = ${t.f}, p ${t.p.replace('<', '&lt;')}`
    : 'No significant difference reported';
function interpretation(db, id, key) {
  const s = byId(db, id);
  const scope = { brandner: 'limits', blonska: 'aim', beggel: 'groups' };
  return `<details class="measure"><summary>Authors’ interpretation and limits</summary><p>${s.authorsView}${cite(db, id, key)}</p>
 <p><b>Our reading</b> · ${s.assessment}${cite(db, id, scope[id])}</p></details>`;
}

function field(db, state, link) {
  const r = db.results.brandner;
  const known = state.scope === 'known';
  return `<article class="panel result-page">
 <h2>How much of the diet came from invaders?</h2>
 ${tabs(
   [
     ['known', 'Known origin'],
     ['all', 'All prey'],
   ],
   state.scope,
   (id) => link({ scope: id }),
   'Which prey count toward the total',
 )}
 <div class="field-plot">
 ${
   known
     ? r.data
         .map(
           (
             d,
           ) => `<div class="ring-group"><div class="ring"><svg viewBox="0 0 124 124" aria-hidden="true">
 <circle cx="62" cy="62" r="52" fill="none" stroke="#e6d5aa" stroke-width="12"/>
 <circle cx="62" cy="62" r="52" fill="none" stroke="#247b71" stroke-width="12" pathLength="100" stroke-dasharray="${d.value} 100" transform="rotate(-90 62 62)"/></svg><strong>${d.value}%</strong></div><b>${d.name}</b><i>${d.taxon}</i></div>`,
         )
         .join('')
     : `<div class="bounds"><span>Both goby species · share of food importance</span>
 <svg viewBox="0 0 430 94" role="img" aria-label="Introduced prey above 45 percent. Native prey below 5 percent. No exact shares reported.">
 <path d="M22 48H408" stroke="#c6d6d1" stroke-width="3"/><path d="M41.3 48H22" stroke="#ad7729" stroke-width="8"/><path d="M195.7 48H408" stroke="#247b71" stroke-width="8"/>
 <g fill="#fff" stroke-width="2.5"><circle cx="41.3" cy="48" r="5" stroke="#ad7729"/><circle cx="195.7" cy="48" r="5" stroke="#247b71"/></g>
 <text x="12" y="24" fill="#835a20">Native &lt;5%</text><text x="188" y="24" fill="#196a61">Introduced &gt;45%</text><g font-size="12" fill="currentColor"><text x="17" y="77">0</text><text x="400" y="77">100%</text></g></svg>
 <small>Each line shows the possible range for that group.</small></div>`
 }
 </div>
 ${known ? '<div class="legend"><span>Introduced prey</span><span>Native prey</span></div>' : ''}
 <p class="takeaway">${known ? 'Introduced prey dominate when the origin is known. The calculation excludes unassigned prey.' : 'Including unassigned prey changes the denominator. The paper reports bounds for both species.'}${cite(db, 'brandner', known ? 'known' : 'all', 'p. 11')}</p>
 <div class="plot-links">${cite(db, 'brandner', 'fig6', 'Figure 6')}${cite(db, 'brandner', 'diet', 'Food importance')}${cite(db, 'brandner', 'selection', 'Prey selection')}</div>
 ${interpretation(db, 'brandner', 'resource')}</article>`;
}

function growth(db, state, link) {
  const r = db.results.blonska,
    t = r.endpoints[state.metric],
    length = state.metric === 'length';
  return `<article class="panel result-page"><h2>How did racer gobies grow on each diet?</h2>
 ${tabs(
   [
     ['length', 'Length gain · mm'],
     ['mass', 'Mass change · g'],
   ],
   state.metric,
   (id) => link({ metric: id }),
   'Growth measure',
 )}
 <div class="growth-plot">
 <button class="figure-view" data-source="blonska.${state.metric}" aria-label="Open Figure ${t.figure} in the paper">
 <span class="original-plot" data-crop="${state.metric}">Loading Figure ${t.figure}…</span>
 <span class="muted">${icon('paper', 14)} Błońska et al. · Fig. ${t.figure} · p. 2191</span></button>
 <div class="diets"><div class="kicker">Four weeks · mean change</div>
 ${Object.entries(r.survivors)
   .map(
     ([name, n], i) =>
       `<div class="diet"><span class="swatch sw-${i}"></span><span><b>${name}</b><small>${['Invasive', 'Native', 'Reference diet'][i]} · ${n} survivors</small></span><strong class="${i === 0 && !length ? 'loss' : ''}">${i === 0 && !length ? '↘ Loss' : '↗ Gain'}</strong></div>`,
   )
   .join('')}
 <p class="muted">Bars show means ± standard error. Matching letters indicate no detected difference.${cite(db, 'blonska', 'caption')}</p></div></div>
 <p class="takeaway">${t.reading}${cite(db, 'blonska', length ? 'length' : 'loss')}</p>
 <details class="measure"><summary>Growth and preference tests</summary>
 <p>Overall diet effect on ${t.label.toLowerCase()} · ${test(t)}.${cite(db, 'blonska', 'tests')}${length ? '' : cite(db, 'blonska', 'massTest')}${cite(db, 'blonska', 'gains')} Each diet began with 24 fish. Only survivors were analyzed.${cite(db, 'blonska', 'growth')}${cite(db, 'blonska', 'survivors')}</p>
 <p>In the separate choice experiment, fish preferred G. fossarum to both invaders. The prey species effects were F = ${r.choice[0].f} against D. villosus and F = ${r.choice[1].f} against P. robustoides.${cite(db, 'blonska', 'table1', 'Table 1')}${cite(db, 'blonska', 'fig1', 'Figure 1')}</p></details>
 ${interpretation(db, 'blonska', 'limits')}</article>`;
}

function risk(db, state, link) {
  const r = db.results.beggel,
    trials = state.contrast === 'trials',
    c = r.comparisons[state.contrast];
  const labels = trials
    ? ['Native in mixed tanks', 'Native only']
    : ['Native in mixed tanks', 'Invasive in mixed tanks'];
  const target = (k) =>
    trials ? (k === 'shelter' ? 'mixed' : 'open') : k === 'shelter' ? 'pairCover' : 'pairOpen';
  return `<article class="panel result-page"><h2>${c.question}</h2>
 ${tabs(
   Object.entries(r.comparisons).map(([id, t]) => [id, t.label]),
   state.contrast,
   (id) => link({ contrast: id }),
   'Reference group',
 )}
 <p class="axis-label">Mean share eaten in three hours · % of each species offered${cite(db, 'beggel', 'time')}${cite(db, 'beggel', 'ratio')}</p>
 <div class="legend">${labels.map((v, i) => `<span>${v} · ${r.groups[c.groups[i]].start} offered</span>`).join('')}</div>
 <div class="dumbbell">
 ${Object.entries(r.conditions)
   .map(([k, cond]) => {
     const [a, b] = c.groups.map((g) => cond.observations[g].mean);
     return `<div class="range-row"><div><b>${cond.title}</b>${cite(db, 'beggel', target(k))}</div>
 <div class="scale" role="img" aria-label="${labels[0]} ${a} percent, ${labels[1]} ${b} percent">
 <div class="segment" style="left:${b}%;width:${a - b}%"></div>
 <div class="dot one" style="left:${a}%"><strong>${a.toFixed(1)}%</strong></div>
 <div class="dot two" style="left:${b}%"><strong>${b.toFixed(1)}%</strong></div></div>
 <div class="outcome">${c.tests[k].p ? 'p ' + c.tests[k].p.replace('<', '&lt;') : 'Inconclusive'}</div></div>`;
   })
   .join('')}
 <div class="range-row ticks"><div></div><div>${[0, 25, 50, 75, 100].map((n) => `<span>${n}%</span>`).join('')}</div></div></div>
 <p class="takeaway">${c.reading}</p>
 <div class="plot-links">${cite(db, 'beggel', 'fig2a', 'Figure 2a')}${cite(db, 'beggel', 'fig2b', 'Figure 2b')}${cite(db, 'beggel', 'groups', 'Trial design')}</div>
 <details class="measure"><summary>Means, variation and statistical tests</summary>
 <p>${c.caveat}${cite(db, 'beggel', 'groups')}</p>
 ${Object.entries(r.conditions)
   .map(
     ([k, cond]) =>
       `<p><b>${cond.title}</b> · ${c.groups
         .map((g, i) => {
           const v = cond.observations[g];
           return labels[i] + ' ' + v.mean.toFixed(1) + ' ± ' + v.sd + '%';
         })
         .join(' vs. ')} (mean ± SD). ${test(c.tests[k])}.${cite(db, 'beggel', target(k))}</p>`,
   )
   .join('')}
 ${trials ? `<p>For the separate interaction test, Table 3 gives p = 0.016${cite(db, 'beggel', 'table3')} and the text gives p = 0.03.${cite(db, 'beggel', 'interaction')}</p>` : ''}</details>
 ${interpretation(db, 'beggel', 'conclusion')}</article>`;
}
export function evidence(db, state) {
  const opts = [['matrix', 'Claim matrix'], ...db.studies.map((s) => [s.id, s.name])];
  const link = (params = {}) => route('evidence/' + state.id, { ...params, guide: state.guide });
  return `<div class="evidence-top"><h1>Evidence</h1>
 ${tabs(opts, state.id, (id) => route('evidence/' + id), 'Evidence views')}</div>
 ${{ matrix, brandner: field, blonska: growth, beggel: risk }[state.id](db, state, link)}`;
}
