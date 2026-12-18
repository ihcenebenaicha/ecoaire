import { icon } from './icons.js';
import { byId, author, status, external, paper, repo, heading } from './ui.js';

export function reference(s) {
  return `<h3>${s.title}</h3><p>${s.authors} (${s.year}). <i>${s.journal}</i>.</p>
    ${external(paper(s), s.doi)}`;
}

export function sourceContent(db, id, key, claimId) {
  const s = byId(db, id),
    record = db.records[id][key];
  const claim = db.comparisons.matrix.find((c) => c.id === claimId);
  const cell = claim?.cells[db.studies.indexOf(s)];
  return `<div class="source-body">
    <div class="between"><div class="kicker">${icon('paper', 16)} Source details</div>
    <button class="square" data-close aria-label="Close source">${icon('close')}</button></div>
    <h2 id="source-title">${author(s)} (${s.year})</h2>
    ${claim ? `<aside class="callout"><strong>${claim.claim}</strong><p><b>${cell[0]}.</b> ${cell[1]}</p></aside>` : ''}
    <h3>${db.hypothesis.dimensions[key]}</h3><p>${record.summary}</p><p>${record.detail}</p>
    <div class="locators"><b>Where to look</b><ul>${record.locators.map((l) => `<li>${l}</li>`).join('')}</ul><p>${s.pagination}</p></div>
    ${
      key === 'E'
        ? `<h3>Authors’ interpretation</h3><p>${s.authorsView}</p><p class="muted">${s.conclusion}</p>
      <h3>Explorer assessment</h3><p>${s.assessment}</p>`
        : ''
    }
    <div class="catalogue">${status(s)} ${external(db.hypothesis.catalogue, 'ORKG · R2003304')}<p>Catalogue outcome · ${s.annotation['Outcome of interaction']}</p><p>${external(db.hypothesis.workbook.url, 'Expert workbook · XLSX')}<br>Relevant papers · row ${db.hypothesis.workbook.rows[id]} · columns E–I</p></div>
    <div class="reference">${reference(s)}</div>
    <a class="btn primary" href="#/evidence/${id}">Explore evidence ${icon('arrow', 16)}</a>
  </div>`;
}

function workbookPanel(w) {
  const counts = [
    ['All records', w.counts.all],
    ['Freshwater including mixed habitat', w.counts.fresh],
    ['Freshwater only', w.counts.exclusive],
  ];
  return `<details class="expanded">
    <summary>How the three papers fit into the expert workbook</summary>
    <p>The <b>${w.sheet}</b> sheet contains 208 records. Filtering for any freshwater habitat includes one mixed-habitat study (row 206). Restricting the field to Freshwater alone removes it.</p>
    <table class="counts"><thead><tr><th>Set</th><th>Supported</th><th>Questioned</th><th>Undecided</th></tr></thead><tbody>
    ${counts.map(([name, c]) => `<tr><th scope="row">${name} (${c.Supported + c.Questioned + c.Undecided})</th><td>${c.Supported}</td><td>${c.Questioned}</td><td>${c.Undecided}</td></tr>`).join('')}
    </tbody></table>
    <p>These are unweighted catalogue counts. We chose the three papers for comparison, so their distribution of labels does not estimate overall support. The workbook and ORKG describe the same studies.</p>
    ${external(w.url, 'Hi Knowledge workbook · XLSX')}
  </details>`;
}

export function methods(db) {
  const h = db.hypothesis;
  return (
    heading('Methods & sources', 'How to read the evidence', h.scope) +
    `<div class="reading">
    <section class="panel prose">
      <h2>From the hypothesis to three tests</h2>
      <p>${external(h.network, 'Hi Knowledge')} supplies the hypothesis network. The hierarchy described by ${external(h.framework, 'Braga et al. (2018)')} distinguishes interaction type, ecological level and outcome. We chose three freshwater studies of Ponto-Caspian gobies and amphipods because they examine different outcomes in related systems.</p>
      <p>The ${external(h.catalogue, 'ORKG comparison')} classifies all three at the individual level. Its outcome fields distinguish a resource, survival or growth, and ecological impact. Its labels describe catalogue judgments. We read the papers separately to identify each prediction and its limits.</p>
      ${workbookPanel(h.workbook)}<h2>Four questions for every paper</h2>
      ${[
        'What did the researchers predict? Which part of the link to meltdown is inferred?',
        'What was measured or manipulated? Which unit, denominator, duration and comparison were used?',
        'Which populations, habitats and conditions define where the result applies?',
        'What did the authors find, and how far does that finding support the specific prediction?',
      ]
        .map((t, i) => {
          const k = Object.keys(h.dimensions)[i];
          return `<p><b>${k} · ${h.dimensions[k]}.</b> ${t}</p>`;
        })
        .join('')}
      <h2>Meaning or measurement?</h2>
      <p>Hold the ecological prediction fixed. If a new measure addresses the same question, such as using mass or length to assess growth, mark a measurement difference. If the organism affected, the comparison or the predicted outcome changes the question itself, mark a meaning difference. Context can also change. Several differences can coexist.</p>
      <p>For each prediction in the <a href="#/evidence/matrix">matrix</a>, a result can favor it, favor the opposite, leave it unresolved or fall outside the study design. We do not pool labels or rank studies by weight.</p>
      <h2>How the data were prepared</h2>
      <p>AI-assisted extraction with Claude produced preliminary notes. ChatGPT and Codex helped review the evidence against the papers, write the summaries and build and test this interface. The artwork is an AI-generated illustration. It is decorative and does not encode data.</p>
      <p>Labels come from the supplied ORKG comparison. We matched the labels to the Hi Knowledge workbook by title and year. See rows 123 (Brandner), 182 (Błońska) and 207 (Beggel). Numerical results are published summaries. No animal counts were reconstructed from percentages. See the ${external(repo + '/blob/main/docs/verification.md', 'verification notes')}.</p>
      <p>${external(repo + '/tree/main/data', 'Browse processed data')} &nbsp; ${external(repo, 'Source code')}</p>
    </section>
    <div><section class="panel prose"><h2>Publications</h2>
    ${db.studies.map((s) => `<div class="reference">${reference(s)}<p class="muted">${s.pagination}</p></div>`).join('')}</section>
    <section class="panel prose glossary"><h2>Glossary</h2>${Object.entries(h.glossary)
      .map(([k, v]) => `<details><summary>${k}</summary><p>${v}</p></details>`)
      .join('')}</section></div>
  </div>`
  );
}
