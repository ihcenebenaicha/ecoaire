import { icon } from './icons.js';
export const repo = 'https://github.com/ihcenebenaicha/ecoaire';
export const paper = (s) => 'https://doi.org/' + s.doi;
export const byId = (db, id) => db.studies.find((s) => s.id === id);
export const external = (url, label, cls = 'link') =>
  `<a class="${cls}" href="${url}" rel="noopener noreferrer" target="_blank">${label} ${icon('external', 14)}</a>`;
export function route(view, params = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return '#/' + view + (query.size ? '?' + query.toString() : '');
}
export function tabs(options, active, url, label) {
  return `<div class="tabs" role="group" aria-label="${label}">${options.map(([id, text]) => `<a data-preserve href="${url(id)}"${active === id ? ' aria-current="true"' : ''}>${text}</a>`).join('')}</div>`;
}
export function dimension(key, label) {
  return `<span class="dim dim-${key}">${key}</span> <strong>${label}</strong>`;
}
export function cite(db, id, ref, caption = '') {
  const r = db.passages[id].refs[ref];
  const label = `${byId(db, id).name} · ${db.hypothesis.dimensions[r.facet]} · p. ${r.printed} · ${r.title}`;
  return `<button class="cite tint-${r.facet}" data-source="${id}.${ref}" title="${label}" aria-label="Reference ${r.n}. ${label}" aria-controls="source"><span>${icon('paper', 13)}${r.n}</span>${caption ? ' ' + caption : ''}</button>`;
}
export function recordText(db, id, key) {
  return db.records[id][key].parts
    .map(([text, ...refs]) => `${text}${refs.map((ref) => cite(db, id, ref)).join('')}`)
    .join(' ');
}
