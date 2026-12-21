# Invasional meltdown

**[Open the explorer on GitHub Pages](https://ihcenebenaicha.github.io/ecoaire/)** · [Compare the laboratory studies](https://ihcenebenaicha.github.io/ecoaire/#/compare/blonska/beggel) · [Inspect the evidence](https://ihcenebenaicha.github.io/ecoaire/#/evidence/beggel)

Can an invasive prey species help an invasive fish? Can their interaction increase the risk to a native species? This interactive comparison of three freshwater studies separates those questions and traces the answers back to the publications.

[![Interactive triangle connecting three freshwater studies](docs/explore.jpg)](https://ihcenebenaicha.github.io/ecoaire/)

## A one-minute visit

1. Open [Brandner’s sampling paragraph](https://ihcenebenaicha.github.io/ecoaire/#/explore/brandner?ref=brandner.site). The highlighted lines describe where and when the team collected the fish.
2. Return to the study map and choose **Who is affected?** Both laboratory experiments found greater consumption of native prey. One follows the fish’s growth. The other follows the prey’s vulnerability.
3. In **Evidence → Beggel**, switch between trial types and species. The same 27.3% observation enters two different tests. [Read the reported means](https://ihcenebenaicha.github.io/ecoaire/#/evidence/beggel?ref=beggel.mixed).
4. In the [claim matrix](https://ihcenebenaicha.github.io/ecoaire/#/evidence/matrix), select a claim for its origin or a cell for the relevant result or study design.

[![Context citation with the relevant paragraph underlined in the original article](docs/reader.jpg)](https://ihcenebenaicha.github.io/ecoaire/#/explore/brandner?ref=brandner.site)

Each reference number belongs to one paper. The four colors identify hypothesis (green), operationalization (blue), context (purple) and evidence (gold). In the reader, change passages with the menu, zoom, use the link icon to share a highlighted passage, or press Escape to return. On phones the reader fills the screen.

The [five-step guide](https://ihcenebenaicha.github.io/ecoaire/#/guide/1) is optional. Open the [H–O–C–E table](https://ihcenebenaicha.github.io/ecoaire/#/table/all) from the map for all three studies or from a connection for just that pair. The CSV preserves the numbered entries and pairs each reference with its entry ID, direct passage link and the study DOI.

| Individual study | Pair comparison | Interactive evidence | On a phone |
| --- | --- | --- | --- |
| [![Four dimensions around the selected study](docs/study.jpg)](docs/study.jpg) | [![What changes and what the studies share](docs/compare.jpg)](docs/compare.jpg) | [![Native predation under two shelter conditions](docs/evidence.jpg)](docs/evidence.jpg) | [![Mobile study map](docs/mobile.jpg)](docs/mobile.jpg) |

## Methodology

**Selection.** The [Hi Knowledge hypothesis network](https://www.hi-knowledge.org/tools/hypothesis-networks) describes invasional meltdown as facilitation among introduced species that can improve invasion success or intensify ecological effects. Following the hierarchy of [Braga et al. (2018)](https://doi.org/10.1007/s10530-017-1582-2), the explorer distinguishes resource use, predator growth and impact on native prey. Three purposively chosen papers share a freshwater goby–amphipod system while varying the ecological question, predator and design. This selection cannot estimate overall support.

**Extraction.** Each study has four linked records. H distinguishes stated hypotheses from research questions (RQ), including aims restated as questions. H2a and H2b label mechanisms proposed within Beggel’s H2. O lists individual measurements and links them to figures and tables. C separates the conditions. E connects each finding to a hypothesis or question and distinguishes the authors’ interpretation of meltdown. First-pass AI notes were compared with the papers. Every record has precise source locations. The [ORKG comparison](https://orkg.org/comparisons/R2003304) and [Hi Knowledge workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Invasional_meltdown.xlsx) provide catalogue metadata. Their annotations were matched by title and year and kept separate from author conclusions and the explorer’s assessment.

**Comparison.** A measurement difference changes how a fixed ecological prediction is observed. A meaning difference changes the prediction, for example by changing who experiences the effect or which group serves as the baseline. Context can also change. The three pairs are interpreted individually. The matrix contains five claims formulated for this comparison. We used Brandner’s resource question to define a majority threshold, Błońska’s questions to define directional predictions about choice and growth, and Beggel’s second hypothesis to separate predation risk with and without shelter. The authors did not propose all five claims as written. Each judgment follows the original methods or results. *For* and *Against* indicate direction, *Inconclusive* leaves a tested contrast unresolved, and *Untested* indicates a missing comparison.

**Limits.** Only published summaries appear. The 92% and 93% food-importance estimates exclude unassigned origins. The growth analysis includes survivors. The predation trials hold total prey constant while changing native density. Population extinction, reciprocal benefit and community-wide meltdown remain outside the direct tests. There is no pooled score, new significance test or reconstruction of individual observations.

## Publications

- Brandner, J., Auerswald, K., Cerwenka, A. F., Schliewen, U. K. & Geist, J. (2013). [Comparative feeding ecology of invasive Ponto-Caspian gobies](https://doi.org/10.1007/s10750-012-1349-9). *Hydrobiologia*, 703, 113–131. Online first in 2012.
- Błońska, D., Grabowska, J., Kobak, J., Jermacz, Ł. & Bącela-Spychalska, K. (2015). [Feeding preferences of an invasive Ponto-Caspian goby for native and non-native gammarid prey](https://doi.org/10.1111/fwb.12647). *Freshwater Biology*, 60, 2187–2195.
- Beggel, S., Brandner, J., Cerwenka, A. F. & Geist, J. (2016). [Synergistic impacts by an invasive amphipod and an invasive fish explain native gammarid extinction](https://doi.org/10.1186/s12898-016-0088-6). *BMC Ecology*, 16, 32.

## Run locally

The site uses static HTML, CSS, ES modules, SVG and JSON. The site includes a local PDF.js reader and requires no build step. From the repository root run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). Use HTTP because browsers restrict loading modules and JSON from local file URLs. The browser stores only a flag recording that it has shown the guide invitation. No analytics, API keys or remote fonts are used. External links lead to the publications and related resources.

## Reproduce the checks

Python 3.12 was used for validation. Install the two validation dependencies in a virtual environment.

```sh
python -m pip install -r requirements.txt
python scripts/version.py --check
python scripts/validate.py
python scripts/test_validation.py
```

The optional workbook check accepts a local download of the linked Excel file. It compares all three rows and reproduces the habitat counts and weight arithmetic. The optional overlay check uses PyMuPDF. The Playwright test opens all 115 PDF targets, every matrix cell and all five guide stops, exercises the charts and CSV export, and checks nine viewport widths.

```sh
python scripts/verify_workbook.py Hi-K_Invasional_meltdown.xlsx
python -m pip install PyMuPDF==1.26.6 playwright==1.62.0
python scripts/locate.py --check
python -m playwright install chromium
python scripts/smoke.py
```

Use `--screenshots` to refresh the six README images. Use `--url https://ihcenebenaicha.github.io/ecoaire/` to test the hosted site. A local Chromium executable can also be selected through `CHROMIUM_PATH`.

## Publish updates

GitHub Pages serves the root of `gh-pages`. When the CSS, JavaScript or JSON changes, run `python scripts/version.py` and commit the updated `index.html`. This gives browsers fresh URLs for the whole module graph and the matching data. The command also prints a release link that bypasses a cached landing page. After testing a change on `main`, run `git push origin main:gh-pages` from the tested checkout to publish that revision. Check the [Pages deployment](https://github.com/ihcenebenaicha/ecoaire/actions) before sharing the link. Relative paths and hash navigation keep subpage links reloadable under the repository name.

## Where to look

| Location | Contents |
| --- | --- |
| [data](data/) | Processed hypothesis, citations, catalogue fields, twelve H–O–C–E records, observations, tests, comparisons, guide and JSON Schema |
| [papers](papers/) and [passage coordinates](data/passages.json) | Unmodified PDFs and the locations used for highlights |
| [Data dictionary](docs/data-dictionary.md) | Identifiers, units, relationships and URL parameters |
| [Verification log](docs/verification.md) | Source locations, workbook checks, discrepancies and exclusions |
| [js](js/) | Study map, pair comparisons, evidence, export and PDF reader |
| [css](css/) and [assets](assets/) | Responsive layout, fonts, SVGs and the decorative illustration |
| [scripts](scripts/) | Data validation, workbook verification and optional browser tests |

## AI assistance and attribution

Claude was used for preliminary H–O–C–E analyses and planning. ChatGPT and Codex assisted with architecture review, comparison of the notes with the supplied articles and annotations, interpretation, interface copy, implementation, documentation and tests. The illustration was generated with OpenAI image generation and is decorative. All scientific comparisons are prewritten and traceable. No AI model runs in the app. This is an AI-assisted synthesis and has not undergone independent expert review.

The [Brandner](papers/brandner.pdf) and [Błońska](papers/blonska.pdf) PDFs are included with permission confirmed by the project owner. Rights remain with their respective holders. [Beggel et al. (2016)](papers/beggel.pdf) is distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The PDFs are unchanged. The reader draws temporary highlights and displays individual panels from Błońska’s Figure 2. Private notes, AI reports and the Excel workbook are excluded.

The [PDF.js](https://github.com/mozilla/pdf.js) reader uses the legacy browser builds from `pdfjs-dist@5.4.624` under the [Apache 2.0 license](vendor/pdfjs/LICENSE). Inter and Source Serif 4 are distributed with their [Inter](assets/inter-OFL.txt) and [Source Serif](assets/serif-OFL.txt) font licenses.
