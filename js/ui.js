import { icon } from './icons.js';

export const repo = 'https://github.com/ihcenebenaicha/ecoaire';
export const paper = (s) => 'https://doi.org/' + s.doi;
export const byId = (db, id) => db.studies.find((s) => s.id === id);
export const author = (s) => s.name + ' et al.';
export const external = (url, label, cls = 'link') =>
  `<a class="${cls}" href="${url}" rel="noopener noreferrer" target="_blank">${label} ${icon('external', 14)}</a>`;
export function status(study) {
  const label = study.annotation['stand of hypothesis'];
  return `<span class="status ${label.toLowerCase()}" title="ORKG catalogue label">${label}</span>`;
}
export function cite(db, id, key, label) {
  return `<button class="cite" data-source="${id}/${key}">${icon('paper', 15)} ${label || db.records[id][key].cite}</button>`;
}
export function heading(kicker, title, intro) {
  return `<div class="page-title"><div class="kicker">${kicker}</div><h1>${title}</h1><p>${intro}</p></div>`;
}
export function dimension(key, label) {
  return `<span class="dim dim-${key}">${key}</span> <strong>${label}</strong>`;
}
// All content interpolated into templates is curated local data. URL input is whitelisted first.
export function route(view, params = {}) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  return '#/' + view + (query.size ? '?' + query.toString() : '');
}
export function tabs(options, active, url, label) {
  return `<div class="tabs" role="group" aria-label="${label}">${options
    .map(
      ([id, text]) =>
        `<a data-preserve href="${url(id)}"${active === id ? ' aria-current="true"' : ''}>${text}</a>`,
    )
    .join('')}</div>`;
}
