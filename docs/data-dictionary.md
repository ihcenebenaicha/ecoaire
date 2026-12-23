# Data dictionary

The browser reads seven JSON files once. Each study uses a stable ASCII ID. Its display name preserves diacritics. All source text rendered into the application is curated project material. Validate and review any additions before committing them. The viewer does not accept external JSON.

| File | Structure | Relation to the interface |
| --- | --- | --- |
| [hypothesis.json](../data/hypothesis.json) | Definition, scope, hierarchy reference, ORKG link, glossary, expert workbook fingerprint, record numbers and counts | Opening text and background metadata |
| [studies.json](../data/studies.json) | Ordered array of three publications, DOI, citation year, pagination, annotation, authors’ interpretation and assessment | Cards and three matrix columns, in the order brandner, blonska, beggel |
| [records.json](../data/records.json) | Study ID → dimension → summary, parts, detail, citation and locators | Each numbered item in parts has one or more keys from the same paper. The cards, comparison table and CSV use the same items. Source rows repeat the item identifiers. |
| [passages.json](../data/passages.json) | Study ID → page count and named references | Each entry has a stable key, display number, dimension, PDF and printed page, locator, explanatory note and geometry. |
| [results.json](../data/results.json) | Study ID → design-specific results with a source dimension | The three interactive evidence pages |
| [comparisons.json](../data/comparisons.json) | Three pairs of study IDs, interpretive text, focus dimensions and five predictions | Pair cards contain the study, finding and supporting keys. Each claim identifies its origin and an ordered array of reference targets for the three cells. Each cell has a state, rationale and source dimension. |
| [story.json](../data/story.json) | Ordered stops, route, prompt and action | Short guided tour of ordinary views |

The [optional checker](../scripts/validate.py) follows references from the study panels, comparisons and matrix to the passage records. It also checks selected units, percentages and baselines. Assessing whether a passage supports an interpretation requires reading the paper. The map and comparison logic are specific to these three studies.

## Measurements

- **Brandner.** The denominator is all food importance assigned to an invasive or indigenous origin, by predator species. The inclusive view uses reported bounds. Unknown origins are never recoded as native.
- **Błońska.** Experiment 1 reports two prey-species F tests. Experiment 3 stores the reported F statistic and degrees of freedom for each three-diet comparison. Length uses millimetres and mass uses grams. The paper’s figure uses standard errors. Directional summaries follow the reported diet contrasts. No bar heights are inferred from the F statistics.
- **Beggel.** Group definitions describe species, trial type and starting number. Each shelter condition stores its own observations. The same native mixed group feeds two contrast definitions. Each contrast owns its tests and locator. The mean is a percentage and SD is in percentage points. A null p-value denotes a reported nonsignificant comparison without an exact p-value here. The interaction record refers to a separate test.

## Locating a passage

For a link such as `#/explore/brandner?ref=brandner.site`, the part before the dot identifies the PDF and the part after it selects a reference. The PDF page is one-based. Błońska’s printed page is the PDF page plus 2186. For Brandner, page numbers refer to the supplied online-first edition.

Each box records left, top, width and height as percentages of the original page. The coordinate origin is the upper left. Text references follow the first and last selected glyph on each line. An area reference outlines a figure panel or table. The viewer scales the boxes with the displayed page. It centers the selection, with a second-column jump for a passage split across columns.

Brandner references 30 and 31 use a lossless render of the full PDF page 15. The viewer falls back to PDF.js if the render fails to load. The original paper remains available from the reader. To regenerate this page with PyMuPDF 1.26.6 and FFmpeg, run the following from the repository root.

```sh
python -c 'import pymupdf, sys; doc = pymupdf.open("papers/brandner.pdf"); sys.stdout.buffer.write(doc[14].get_pixmap(matrix=pymupdf.Matrix(4, 4)).tobytes("png"))' | ffmpeg -y -i pipe:0 -c:v libwebp -lossless 1 assets/brandner-p15.webp
```

The [source map](../scripts/anchors.json) stores figure rectangles in PDF points. For text, each interval specifies the first and last extraction line (zero-based) and optional inclusive start and end strings. [locate.py](../scripts/locate.py) uses the PDF’s character coordinates to trim lines to those boundaries. To compare the stored coordinates with the supplied editions, run these commands from the repository root.

```sh
python -m pip install PyMuPDF==1.26.6
python scripts/locate.py --check
```

After editing the source map, run `python scripts/locate.py` to regenerate `data/passages.json`. Check the affected passages visually in the reader, especially if the PDF edition changed.

## Reading URLs

All routes start after the hash. Use `#/explore` for the map, `#/explore/beggel` for a study, `#/compare/blonska/beggel` for a pair, and `#/table/all` or `#/table/blonska/beggel` for an exportable table. The former `#/compare/all` link also reaches the table. Evidence parameters are `contrast=species|trials`, `metric=mass|length` and `scope=all|known` for the appropriate study. A matrix link can include `origin` for the authors’ question or `claim` for a specific judgment. Use `#/guide/3` for the third guide stop.

## Publishing a revision

GitHub Pages serves the root of `gh-pages`. When changing CSS, JavaScript or JSON, replace the version after every `?v=` in [index.html](../index.html) with the same new value. The data loader reuses that value to request fresh JSON. Test the updated site locally and commit the changes on `main`. Publish the tested revision with `git push origin main:gh-pages` and check the [deployment](https://github.com/ihcenebenaicha/ecoaire/actions).
