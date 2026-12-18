import { icon } from './icons.js';
import { byId, cite, heading, route, tabs, status } from './ui.js';

function matrix(db) {
  const values = {
    For: 'Supports this prediction',
    Against: 'Favors the opposite direction',
    Inconclusive: 'Tested, but unresolved',
    Untested: 'No matching comparison',
  };
  return `<section class="panel matrix">
    <h2>Which predictions were tested?</h2>
    <p>Select any cell to read its reasoning and locate the evidence. These judgments apply to each prediction, independently of the paper’s ORKG label.</p>
    <div class="matrix-row matrix-head"><strong>Prediction</strong>${db.studies.map((s) => `<strong>${s.name} · ${s.year}</strong>`).join('')}</div>
    ${db.comparisons.matrix
      .map(
        (row) => `<div class="matrix-row"><h3>${row.claim}</h3>
      ${row.cells
        .map(([verdict, , facet], n) => {
          const id = db.studies[n].id;
          return `<button data-source="${id}/${facet}/${row.id}" aria-label="${db.studies[n].name}. ${verdict}. ${row.claim}">
          <span class="mobile-label">${db.studies[n].name}</span><span class="result ${verdict.toLowerCase()}">${verdict}${icon('right', 14)}</span></button>`;
        })
        .join('')}</div>`,
      )
      .join('')}
    <div class="key">${Object.entries(values)
      .map(([v, t]) => `<div><b class="${v.toLowerCase()}">${v}</b><p>${t}</p></div>`)
      .join('')}</div>
  </section>`;
}
function reading(study, body, aside) {
  return `<div class="reading evidence-reading"><article class="panel prose">${body}</article>
    <aside><div class="panel prose explanation">${aside}</div>
      <div class="panel prose assessment"><div class="between"><div class="kicker">ORKG label</div>${status(study)}</div>
        <h3>Authors’ interpretation</h3><p>${study.authorsView}</p>
        <h3>Explorer assessment</h3><p>${study.assessment}</p>
        <button class="cite" data-source="${study.id}/E">${icon('paper', 15)} Check sources and labels</button>
      </div>
    </aside></div>`;
}
function bar(label, value, cls = '', places = 1) {
  return `<div class="bar ${cls}"><span>${label}</span>
    <div class="rail" aria-hidden="true"><div style="width:${value}%"></div></div><b>${value.toFixed(places)}%</b></div>`;
}
function field(db, state) {
  const r = db.results.brandner;
  const known = state.scope === 'known';
  return reading(
    byId(db, 'brandner'),
    `
    <div class="kicker">Brandner et al. · Upper Danube</div><h2>How much of the diet came from invaders?</h2>
    ${tabs(
      [
        ['known', 'Known origin'],
        ['all', 'All prey'],
      ],
      state.scope,
      (id) => route('evidence/brandner', { scope: id }),
      'Diet denominator',
    )}
    <p>${known ? r.metric + ' among prey of known origin.' : r.inclusive}</p>
    ${
      known
        ? `<div class="bar-group">${r.data.map((d) => bar(d.name, d.value, '', 0)).join('')}</div>`
        : `<div class="thresholds"><div><b>&gt;45%</b>Invasive prey</div><div><b>&lt;5%</b>Indigenous prey</div></div>
    <p class="muted">Reported bounds for both goby species. The remaining items include prey of unassigned origin.</p>`
    }
    <p class="muted">${r.locator}</p>${cite(db, 'brandner', 'E', 'Inspect source')}
    <h3>Did the gobies select prey by origin?</h3>
    <p>The relative importance of invasive prey in the diet reflected its importance in the river bottom samples. Particular prey types varied by season, but the study found no selection by geographical origin.</p>
    ${cite(db, 'brandner', 'O', 'See how the indices work')}`,
    `<h2>What changed?</h2><p>${known ? 'Removing unassigned prey narrows the denominator. The large percentage refers to the food importance index among items whose origin could be classified.' : 'Including unknown origins changes the denominator. The article provides bounds here, so the exact percentages from the other view cannot be reused.'}</p>
    <p>These are shares of an index combining occurrence and volume. They cannot tell us which diet promotes growth.</p><a class="link" href="#/compare/brandner/blonska">Compare with the growth test ${icon('arrow', 15)}</a>`,
  );
}
function growth(db, state) {
  const r = db.results.blonska,
    m = r.endpoints[state.metric];
  const options = Object.entries(r.endpoints).map(([id, e]) => [id, e.label + ' · ' + e.unit]);
  return reading(
    byId(db, 'blonska'),
    `
    <div class="kicker">Błońska et al. · Experiment 3</div>
    <h2>Which diet supports better growth?</h2>
    <p>Keep the diets and four-week period fixed. Switch the measure of growth among surviving racer gobies.</p>
    ${tabs(options, state.metric, (id) => route('evidence/blonska', { metric: id, guide: state.guide }), 'Growth measure')}
    <section class="metric callout" aria-live="polite">
      <div class="kicker">Figure ${m.figure} · ${m.unit}</div><h3>${m.label}</h3><p>${m.reading}</p>
      <strong>Three-diet test · F(${m.df.join(', ')}) = ${m.f}, p ${m.p}</strong>
    </section>
    <p>The F test compares all three diets. The specific difference between the two gammarids comes from the authors’ comparisons in Fig. 2 and the Results text.</p>
    ${cite(db, 'blonska', 'E', 'Fig. ' + m.figure + ' · pp. 2191–2192')}
    <details class="expanded"><summary>Survivor counts and uncertainty</summary>
      <p>Each diet began with ${r.initialPerDiet} fish. Only survivors were included in the growth analysis. The figure reports standard errors. Its bar heights have not been digitized.</p>
      <table><thead><tr><th>Diet</th><th>Survivors</th></tr></thead><tbody>${Object.entries(r.survivors)
        .map(([name, n]) => `<tr><td>${name}</td><td>${n}</td></tr>`)
        .join('')}</tbody></table>
      <p class="muted">${r.locator}</p></details>
    <details class="expanded"><summary>Separate test of prey choice</summary>
      <p>In Experiment 1, the native gammarid was eaten more often in both native–invasive pairings. The prey species effects from Table 1, p. 2190, are shown below.</p>
      ${r.choice.map((test) => `<p><i>G. fossarum</i> vs. <i>${test.prey}</i> · F(1, 57) = ${test.f}, p &lt; 0.001</p>`).join('')}
      ${cite(db, 'blonska', 'O')}</details>`,
    `<h2>Same question, two measures</h2><p>Length and mass capture different aspects of growth. Both favor the native diet. Their units differ, so their numerical changes cannot share a scale.</p><a class="link" href="#/evidence/matrix">View the claim matrix ${icon('arrow', 16)}</a>`,
  );
}
function predation(db, state) {
  const r = db.results.beggel,
    trials = state.contrast === 'trials';
  const c = r.comparisons[state.contrast],
    interaction = r.interaction;
  const keys = Object.keys(r.conditions);
  const label = (id) => r.groups[id][trials ? 'trial' : 'species'] + ' · ' + r.groups[id].start;
  const test = (t) => (t.p ? `F(${t.df.join(', ')}) = ${t.f}, p ${t.p}` : 'Difference not significant');
  return reading(
    byId(db, 'beggel'),
    `
    <div class="kicker">Beggel et al. · Figure 2</div>
    <h2>One value, two questions</h2>
    ${tabs(
      Object.entries(r.comparisons).map(([id, v]) => [id, v.label]),
      state.contrast,
      (id) => route('evidence/beggel', { contrast: id, guide: state.guide }),
      'Comparison baseline',
    )}
    <h3>${c.question}</h3>
    <p>Mean percentage eaten over ${r.duration}. Each label gives the starting number of ${trials ? 'native G. pulex' : 'that species in the mixed tank'}. All bars run from 0 to 100%.</p>
    ${keys
      .map((k) => {
        const condition = r.conditions[k],
          t = c.tests[k];
        return `<div class="bar-group">
        <div class="between"><strong>${condition.title}</strong><span>${t.p ? 'p ' + t.p : 'Inconclusive'}</span></div>
        ${c.groups.map((id, i) => bar(label(id), condition.observations[id].mean, i ? 'alt' : '')).join('')}</div>`;
      })
      .join('')}
    <p>${c.reading}</p>
    ${cite(db, 'beggel', 'E', 'Fig. 2 · Results, pp. 6–8')}
    <details class="expanded"><summary>Data table and statistical tests</summary>
      <p>Each entry gives the published mean percentage ± SD in percentage points. The figure itself shows boxplots. Values here come from the Results text.</p>
      <table><thead><tr><th>Condition</th>${c.groups.map((id) => `<th>${label(id)}</th>`).join('')}</tr></thead>
      <tbody>${keys
        .map(
          (k) =>
            `<tr><td>${r.conditions[k].title}</td>${c.groups
              .map((id) => {
                const ob = r.conditions[k].observations[id];
                return `<td>${ob.mean.toFixed(1)} ± ${ob.sd}</td>`;
              })
              .join('')}</tr>`,
        )
        .join('')}</tbody></table>
      ${keys.map((k) => `<p><b>${r.conditions[k].title}.</b> ${test(c.tests[k])}</p>`).join('')}
      <p class="muted">${c.locator}</p>
      ${trials ? `<p><b>Separate interaction test.</b> Trial type × substrate has F(1, 100) = ${interaction.f}. The paper gives p = ${interaction.tableP} in Table 3 and p = ${interaction.textP} in the Results text. Both are retained.</p>` : ''}
    </details>`,
    `<h2>What changed?</h2><p>The first sheltered bar stays at <b>${r.conditions.shelter.observations.nativeMixed.mean}%</b>. It is the same group of native prey in mixed tanks. The second bar now represents ${trials ? 'native prey in native-only tanks' : 'invasive prey in those same mixed tanks'}.</p>
    <p>${c.caveat}</p>${cite(db, 'beggel', 'O', 'Inspect trial design')}`,
  );
}
export function evidence(db, state) {
  const views = { matrix, brandner: field, blonska: growth, beggel: predation };
  const items = [['matrix', 'Claim matrix'], ...db.studies.map((s) => [s.id, s.name + ' · ' + s.year])];
  return (
    heading(
      'Evidence',
      'What do the findings support?',
      'Choose a prediction or examine a study’s measurements and statistical comparisons.',
    ) +
    `<div class="toolbar">${tabs(items, state.id, (id) => route('evidence/' + id), 'Evidence views')}</div>` +
    views[state.id](db, state)
  );
}
