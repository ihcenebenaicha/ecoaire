import { icon, emblem } from './icons.js';
import { cite, byId, dimension, recordText, paper, route } from './ui.js';
import { back } from './triangle.js';

export function compare(db, { pair: p }) {
  const names = p.ids.map((id) => byId(db, id).name);
  function side(type, title, summary) {
    return `<article class="compare-side panel"><h2>${icon(type === 'shared' ? 'compare' : 'swap', 22)}${title}</h2><p>${summary}</p>
   ${p[type].map(([name, value, ...refs], i) => `<div class="finding">${emblem(p.ids[i])}<div><b>${name}</b><p>${value}${refs.map((r) => cite(db, p.ids[i], r)).join('')}</p></div></div>`).join('')}</article>`;
  }
  return `<div class="trail">${back()}<a class="link" href="#/table/${p.ids.join('/')}">${icon('grid', 16)} H–O–C–E table</a></div>
 <div class="pair-title"><div class="kicker">${p.theme}</div><h1>${p.question}</h1></div>
 <section class="study-map panel pair-stage">
 <div class="hub pair-hub" data-hub>${names[0]} ${icon('swap', 20)} ${names[1]}</div>
 ${side('contrast', 'What changes', p.difference)}${side('shared', 'What they share', p.common)}
 </section>
 <div class="below pair-note"><p><b>What we can infer</b> · ${p.limit}</p>
 <a href="#/evidence/${p.next}" class="btn">See ${byId(db, p.next).name}’s data ${icon('arrow', 15)}</a></div>
 <details class="measure"><summary>How the measures differ</summary><p>${p.measurement}
 ${p.ids.map((id, i) => cite(db, id, p.measureRefs[i], byId(db, id).name)).join(' ')}</p></details>`;
}

const tableStudies = (db, pair) => (pair ? pair.ids.map((id) => byId(db, id)) : db.studies);

export function table(db, { pair }) {
  const studies = tableStudies(db, pair);
  return `<div class="trail">${pair ? back('#/compare/' + pair.ids.join('/'), 'Back to comparison') : back()}
 <button class="btn" data-export>${icon('download', 16)} Download CSV</button></div>
 <h1 class="table-title">H–O–C–E comparison</h1>
 <div class="table-wrap panel" role="region" aria-label="Comparison table" tabindex="0">
 <table><thead><tr><th scope="col" class="kicker-cell">Study</th>${studies.map((s) => `<th scope="col"><div>${emblem(s.id)}${s.name} · ${s.year}</div></th>`).join('')}</tr></thead>
 <tbody>${Object.entries(db.hypothesis.dimensions)
   .map(
     ([k, label]) =>
       `<tr><th scope="row"><div>${dimension(k, label)}</div></th>${studies.map((s) => `<td>${recordText(db, s.id, k)}</td>`).join('')}</tr>`,
   )
   .join('')}</tbody></table></div>`;
}

export function exportTable(db, pair) {
  const studies = tableStudies(db, pair);
  const rows = [['Study', ...studies.map((s) => s.name + ' ' + s.year)]];
  for (const [key, label] of Object.entries(db.hypothesis.dimensions)) {
    rows.push([
      key + ' — ' + label,
      ...studies.map((s) => db.records[s.id][key].parts.map(([text]) => text).join('\n')),
    ]);
    rows.push([
      key + ' — Sources',
      ...studies.map((s) =>
        db.records[s.id][key].parts
          .flatMap(([text, ...refs]) =>
            refs.map((ref) => {
              const loc = db.passages[s.id].refs[ref];
              const href = new URL(
                route('explore/' + s.id, { ref: s.id + '.' + ref }),
                location.href,
              ).href;
              return text.split(' · ')[0] + ' · p. ' + loc.printed + ' · ' + loc.title + ' ' + href;
            }),
          )
          .join('\n'),
      ),
    ]);
  }
  rows.push(['Publication', ...studies.map((s) => paper(s))]);
  const csv = rows
    .map((row) => row.map((cell) => '"' + cell.replaceAll('"', '""') + '"').join(','))
    .join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'EcoAIRE-HOCE-' + (pair?.ids.join('-') || 'all') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
