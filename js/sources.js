import { icon } from './icons.js';
import { byId, external, paper, dimension } from './ui.js';

// Load the local PDF renderer only when a source or an original plot is requested.
const documents = new Map();
const pdfPath = (id) => 'papers/' + id + '.pdf';

// Brandner 30 and 31 share a page. Use its lossless full-page render so
// neither passage depends on a PDF worker, a canvas or embedded font loading.
async function brandnerPage15() {
  const image = new Image();
  image.src = 'assets/brandner-p15.webp';
  let timeout;
  try {
    await Promise.race([
      image.decode(),
      new Promise((_, reject) => {
        timeout = setTimeout(reject, 4500);
      }),
    ]);
    return image;
  } catch {
    return null; // Fall back to the original PDF if the page image is unavailable.
  } finally {
    clearTimeout(timeout);
  }
}

async function openPDF(id) {
  if (!documents.has(id)) {
    const request = import('../vendor/pdfjs/pdf.min.mjs').then((pdf) => {
      pdf.GlobalWorkerOptions.workerSrc = new URL(
        '../vendor/pdfjs/pdf.worker.min.mjs',
        import.meta.url,
      ).href;
      return pdf.getDocument({ url: pdfPath(id), isEvalSupported: false, useSystemFonts: true })
        .promise;
    });
    documents.set(id, request);
    request.catch(() => documents.delete(id));
  }
  return documents.get(id);
}

export async function renderFigure(db, container) {
  if (!container) return;
  const key = container.dataset.crop;
  const ref = db.passages.blonska.refs[key];
  try {
    const page = await (await openPDF('blonska')).getPage(ref.page);
    if (!container.isConnected) return;
    const [x, y, w, h] = ref.boxes[0].map((v) => v / 100);
    const viewport = page.getViewport({ scale: 3 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width * w);
    canvas.height = Math.ceil(viewport.height * h);
    canvas.setAttribute('aria-label', db.results.blonska.endpoints[key].reading);
    await page.render({
      canvas,
      viewport,
      transform: [1, 0, 0, 1, -x * viewport.width, -y * viewport.height],
    }).promise;
    container.replaceChildren(canvas);
  } catch (e) {
    console.error(e.name, e.message, e.details);
    container.textContent = 'Open the original plot in the paper';
  }
}

function resolve(db, code) {
  const [id, key, extra] = code.split('.');
  if (
    extra !== undefined ||
    !db.studies.some((s) => s.id === id) ||
    !Object.hasOwn(db.passages[id].refs, key)
  )
    return;
  return { id, key, s: byId(db, id), loc: db.passages[id].refs[key], doc: db.passages[id] };
}

export function sourceReader(db, changeParam, format, share) {
  const dialog = document.querySelector('#source');
  const mobile = matchMedia('(max-width: 860px)');
  const wrap = document.querySelector('#workspace');
  const defaultZoom = (r) => {
    const widest = Math.max(...r.boxes.map((b) => b[2]));
    return Math.min(widest > 56 ? 1.15 : mobile.matches ? 2.25 : 1.75, Math.floor(360 / widest) / 4);
  };
  let opener,
    active,
    pageNo,
    zoom,
    renderTask,
    revision = 0,
    timer,
    portWidth,
    portHeight;
  function continuation() {
    // A line near the top after a line at the foot of the same PDF page
    // is the second column of the marked passage.
    return active.loc.boxes.findIndex((b, i, boxes) => i > 0 && b[1] < boxes[i - 1][1] - 30);
  }
  function layout() {
    const modal = mobile.matches;
    wrap.inert = modal;
    dialog.setAttribute('aria-modal', String(modal));
  }
  mobile.addEventListener('change', () => {
    if (dialog.open) layout();
  });
  function close(restore = true) {
    if (!dialog.open) return;
    observer.disconnect();
    revision++;
    renderTask?.cancel();
    clearTimeout(timer);
    dialog.close();
    wrap.inert = false;
    document.body.classList.remove('inspecting');
    opener?.removeAttribute('aria-expanded');
    if (restore) {
      for (const k of ['ref', 'claim', 'origin']) changeParam(k, null);
      opener?.focus({ preventScroll: true });
      if (opener) {
        const b = opener.getBoundingClientRect();
        if (b.bottom > innerHeight || b.top < 0) opener.scrollIntoView({ block: 'center' });
      }
    }
    dialog.replaceChildren();
    opener = null;
  }
  function sync() {
    const { s, loc, doc, id } = active;
    const here = pageNo === loc.page;
    dialog.querySelector('[data-prev]').disabled = pageNo <= 1;
    dialog.querySelector('[data-next]').disabled = pageNo >= doc.pages;
    dialog.querySelector('[data-page]').textContent = 'Page ' + pageNo + ' / ' + doc.pages;
    dialog.querySelector('[data-original]').href = pdfPath(id) + '#page=' + pageNo;
    dialog.querySelector('[data-return]').hidden = here;
    dialog.querySelector('[data-continue]').hidden = !here || continuation() < 0;
    dialog.querySelector('[data-zoom]').textContent = Math.round(zoom * 100) + '%';
    dialog.querySelector('[data-out]').disabled = zoom <= 0.75;
    dialog.querySelector('[data-in]').disabled = zoom >= 3;
    dialog
      .querySelector('.pdf-stage')
      .setAttribute('aria-label', s.name + ' · PDF page ' + pageNo + (here ? ' · ' + loc.title : ''));
  }
  async function paint(reset = true) {
    if (!dialog.open) return;
    const step = ++revision;
    renderTask?.cancel();
    sync();
    const view = dialog.querySelector('.pdf-stage');
    portWidth = view.parentElement.clientWidth;
    portHeight = view.parentElement.clientHeight;
    const sheet = view.querySelector('.sheet');
    const { id, loc } = active,
      page = pageNo,
      onTarget = page === loc.page;
    const xCentre = (view.scrollLeft + view.clientWidth / 2) / view.scrollWidth;
    const yCentre = (view.scrollTop + view.clientHeight / 2) / view.scrollHeight;
    const message = dialog.querySelector('.pdf-message');
    message.textContent = 'Opening page ' + page + '…';
    if (sheet.dataset.page !== String(page)) sheet.replaceChildren();
    try {
      let surface = id === 'brandner' && page === 15 ? await brandnerPage15() : null;
      if (step !== revision) return;
      const width = Math.max(200, view.clientWidth - 24) * zoom;
      if (!surface) {
        const pdf = await openPDF(id);
        if (step !== revision) return;
        const source = await pdf.getPage(page);
        if (step !== revision) return;
        const viewport = source.getViewport({ scale: width / source.getViewport({ scale: 1 }).width });
        const canvas = document.createElement('canvas');
        const density = Math.min(
          Math.max(1.65, devicePixelRatio),
          2,
          Math.sqrt(10000000 / (viewport.width * viewport.height)),
        );
        canvas.width = Math.ceil(viewport.width * density);
        canvas.height = Math.ceil(viewport.height * density);
        renderTask = source.render({ canvas, viewport, transform: [density, 0, 0, density, 0, 0] });
        await renderTask.promise;
        if (step !== revision) return;
        renderTask = null;
        surface = canvas;
      }
      surface.setAttribute('role', 'img');
      surface.setAttribute('aria-label', onTarget ? loc.note : 'Full PDF page ' + page);
      message.textContent = '';
      sheet.style.width = width + 'px';
      sheet.dataset.page = page;
      sheet.replaceChildren(surface);
      if (onTarget) {
        for (const [x, y, w, h] of loc.boxes) {
          const mark = document.createElement('span');
          mark.className = loc.area ? 'marked figure-mark' : 'marked line-mark';
          mark.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
          sheet.append(mark);
        }
      }
      if (reset) {
        // Center on a single column. A two-column reference starts at its first line.
        const marks = [...sheet.querySelectorAll('.marked')];
        const start = marks[0];
        const bottom = marks.at(-1);
        const focusLine = marks
          .filter((m) => m.offsetTop >= start.offsetTop - 4)
          .sort((a, b) => b.offsetWidth - a.offsetWidth)[0];
        const span = start ? bottom.offsetTop + bottom.offsetHeight - start.offsetTop : 0;
        view.scrollLeft = start
          ? sheet.offsetLeft + focusLine.offsetLeft + focusLine.offsetWidth / 2 - view.clientWidth / 2
          : 0;
        view.scrollTop = start
          ? sheet.offsetTop +
            start.offsetTop -
            (span > 0 && span < view.clientHeight - 60 ? (view.clientHeight - span) / 2 : 28)
          : 0;
      } else {
        view.scrollLeft = xCentre * view.scrollWidth - view.clientWidth / 2;
        view.scrollTop = yCentre * view.scrollHeight - view.clientHeight / 2;
      }
    } catch (e) {
      if (step !== revision || e.name === 'RenderingCancelledException') return;
      console.error(e.name, e.message, e.details);
      message.innerHTML =
        'Could not display this page. ' + external(pdfPath(id) + '#page=' + page, 'Open PDF directly');
    }
  }
  const observer = new ResizeObserver(([{ target }]) => {
    clearTimeout(timer);
    // The initial observation used to cancel an in-flight first render.
    if (!dialog.open || !target.isConnected) return;
    if (target.clientWidth !== portWidth || target.clientHeight !== portHeight)
      timer = setTimeout(() => paint(), 160);
  });
  function show(code, button, claimId, originId) {
    const found = resolve(db, code);
    if (!found) return;
    active = found;
    const { s, id, loc, doc } = found;
    const row = db.comparisons.matrix.find((r) => r.id === (claimId || originId));
    const idx = db.studies.indexOf(s);
    const judgement = claimId && row?.targets[idx] === found.key ? row.cells[idx] : null;
    const origin = originId && row?.source === code ? row : null;
    if (button) {
      opener?.removeAttribute('aria-expanded');
      opener = button;
      opener?.setAttribute('aria-expanded', 'true');
    }
    changeParam('ref', code);
    changeParam('claim', judgement ? row.id : null);
    changeParam('origin', origin ? row.id : null);
    pageNo = loc.page;
    zoom = defaultZoom(loc);
    dialog.className = 'tint-' + loc.facet;
    clearTimeout(timer);
    observer.disconnect();
    dialog.innerHTML = `
   <div class="paper-top"><div><div class="kicker">${dimension(loc.facet, db.hypothesis.dimensions[loc.facet])} · Ref. ${loc.n}</div>
   <h2 id="source-title">${s.name} et al. · ${s.year}</h2></div>
   <div class="reader-tools">
   <button class="square" data-copyref title="Copy link to passage" aria-label="Copy link to passage">${icon('share', 17)}</button>
   <a class="square" data-original href="${pdfPath(id)}#page=${pageNo}" target="_blank" rel="noopener" title="Open PDF in new tab" aria-label="Open PDF in new tab">${icon('external', 16)}</a>
   <button class="square" data-close aria-label="Close paper">${icon('close')}</button></div></div>
   <select aria-label="Jump to highlighted passage" class="location">
   ${Object.entries(db.hypothesis.dimensions)
     .map(
       ([k, label]) =>
         `<optgroup label="${k} · ${label}">${Object.entries(doc.refs)
           .filter(([, r]) => r.facet === k)
           .map(
             ([key, r]) =>
               `<option value="${id}.${key}" ${loc === r ? 'selected' : ''}>${r.n} · p. ${r.printed} · ${r.title}</option>`,
           )
           .join('')}</optgroup>`,
     )
     .join('')}</select>
   <div class="reader-bar"><div><button data-prev aria-label="Previous PDF page">${icon('left')}</button>
   <span data-page></span><button data-next aria-label="Next PDF page">${icon('right')}</button></div>
   <div><button data-out aria-label="Zoom out">−</button><button data-zoom title="Fit page width" aria-label="Fit page width"></button><button data-in aria-label="Zoom in">+</button></div></div>
   <div class="paper-port">
   <div class="pdf-stage" tabindex="0" role="region"><div class="sheet"></div></div>
   <div class="pdf-message" role="status"></div>
   <button class="btn primary" data-return hidden>Return to highlight</button></div>
   <div class="paper-note" aria-live="polite">
    ${origin ? `<p><b>How we formed this claim</b> · ${origin.origin}</p>` : judgement ? `<p><b>${judgement[0]}</b> · ${judgement[1]}</p>` : ''}
    <p><b>p. ${loc.printed} · ${loc.title}</b><br>${loc.note}</p>
    <div class="note-bottom">${external(paper(s), 'DOI · ' + s.doi)}
    <button class="link" data-continue hidden>Next column</button><button class="link" data-reset>Locate again</button></div></div>`;
    format(dialog);
    if (!dialog.open) dialog.show();
    document.body.classList.add('inspecting');
    layout();
    dialog.querySelector(button ? '[data-close]' : '.location').focus({ preventScroll: true });
    if (button && !mobile.matches) {
      const b = opener.getBoundingClientRect();
      if (b.top < 20 || b.bottom > innerHeight - 20 || b.right > wrap.clientWidth || b.left < 0)
        opener.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
    observer.observe(dialog.querySelector('.paper-port'));
    paint();
  }
  dialog.addEventListener('change', (e) => {
    if (e.target.matches('.location')) {
      opener?.removeAttribute('aria-expanded');
      show(e.target.value, null);
    }
  });
  dialog.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('close' in d) return close();
    if ('copyref' in d) return share();
    if ('continue' in d) {
      const target = dialog.querySelectorAll('.marked')[continuation()];
      target?.scrollIntoView({ block: 'center', inline: 'center' });
      return;
    }
    if ('prev' in d || 'next' in d) {
      pageNo += 'prev' in d ? -1 : 1;
      zoom = 1;
    }
    if ('reset' in d || 'return' in d) {
      pageNo = active.loc.page;
      zoom = defaultZoom(active.loc);
    }
    if ('in' in d || 'out' in d || 'zoom' in d) {
      zoom = 'zoom' in d ? 1 : Math.min(3, Math.max(0.75, zoom + ('in' in d ? 0.25 : -0.25)));
      return paint(false);
    }
    paint();
  });
  document.addEventListener('keydown', (e) => {
    if (!dialog.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
    if (e.key === 'Tab' && mobile.matches) {
      const controls = [
        ...dialog.querySelectorAll('button:not(:disabled),[href],select,[tabindex="0"]'),
      ].filter((el) => el.offsetWidth);
      if (e.shiftKey && document.activeElement === controls[0]) {
        e.preventDefault();
        controls.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === controls.at(-1)) {
        e.preventDefault();
        controls[0].focus();
      }
    }
  });
  return { show, close };
}
