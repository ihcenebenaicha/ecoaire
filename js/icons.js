// Small line drawings use the foreground color. Labels live on the controls.
const paths = {
  explore:
    '<path d="m6 16 5-10m2 0 5 10M8 18h8"/><circle cx="12" cy="5" r="2.8"/><circle cx="5" cy="18" r="2.8"/><circle cx="19" cy="18" r="2.8"/>',
  compare:
    '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/>',
  evidence: '<path d="M4 3v17h17M9 15V9m5 6V4m5 11v-4"/>',
  methods: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  play: '<circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z" fill="currentColor" stroke="none"/>',
  external: '<path d="M9 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M10 14 21 3m-8 0h8v8"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  share:
    '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.8 1.8M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.8-1.8"/>',
  paper: '<path d="M14 2H5v20h14V7l-5-5v5h5M8 12h8m-8 4h6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  cursor: '<path d="m8 8 13 5-5 2-2 6ZM4 4 2 2m7 2V1m-5 8H1"/>',
  swap: '<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
  waves: '<path d="M2 6q5-3 10 0t10 0M2 12q5-3 10 0t10 0M2 18q5-3 10 0t10 0"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
  download: '<path d="M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5"/>',
};
export function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

// Emblems distinguish settings and subjects, independent of evidence labels.
const drawings = {
  brandner: `<path d="M4 28h36M2 33q8-2 17 0t23 0M10 38q6-1 13 0t11 0M6 28l7-10 5 6 9-14 12 18M22 18l4 1 2-3 5 3"/><circle cx="13" cy="11" r="4"/><path d="M20 28q4 3 12 0"/>`,
  blonska: `<path d="M7 22Q14 12 25 15q5 1 9 6l7-5-1 7 1 6-7-5q-14 10-27-2Zm8-7q4-6 11-4l-1 4M18 15q6 8 0 13M24 28l3 5 4-7M21 23l7-2-3 4M8 23h4"/><circle cx="14" cy="20" r="1.5" fill="currentColor" stroke="none"/><path d="M5 31h6m-2 4h11m12-23h5"/>`,
  beggel: `<path d="M11 16C17 3 36 7 38 20q1 9-9 13l-4-6q7-4 3-8-5 4-13 3-6-1-4-6Zm6-6 4 11m2-13 3 11m5-9-3 9m9-3-7 5m7 4-8-1m4 7-6-5M25 28l-8 1 7 3-4 5 9-4M12 16Q4 14 3 7m9 12Q6 16 2 25m13-3-6 6m5 2 5-8m3 0-3 4"/><circle cx="15" cy="16" r="1.6" fill="currentColor" stroke="none"/>`,
};
export function emblem(id) {
  return `<span class="emblem ${id}"><svg width="37" height="37" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${drawings[id]}</svg></span>`;
}
