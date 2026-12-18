# Invasional meltdown

**[Open the explorer on GitHub Pages](https://ihcenebenaicha.github.io/ecoaire/)** · [Compare the laboratory studies](https://ihcenebenaicha.github.io/ecoaire/#/compare/blonska/beggel) · [Inspect the evidence](https://ihcenebenaicha.github.io/ecoaire/#/evidence/beggel)

Can an invasive prey species help an invasive fish? Can their interaction increase the risk to a native species? This interactive comparison of three freshwater studies separates those questions and traces the answers back to the publications.

![Study map showing Błońska above Brandner and Beggel, with the selected hypothesis alongside](docs/explore.jpg)

## A one-minute visit

1. Choose **Who is affected?** on the study map. Both laboratory studies found greater consumption of native prey. Check why their catalogue labels differ.
2. Open **Evidence → Beggel**. Find the 27.3% sheltered group. Switch between trial types and species. The same observation enters two different tests.
3. Choose **Błońska** and switch from length to mass. The diets stay fixed while the measure of growth changes.
4. In the **Claim matrix**, select an *Untested* cell. A missing comparison and an inconclusive result have different meanings.

Select any page or figure reference for a source note, a precise locator and a DOI. Press Escape to return. The link icon copies the current view. An optional four-step tour is available throughout.

| Comparing the two lab studies | Changing the comparison group | On a phone |
| --- | --- | --- |
| [![Matched dimensions for two studies](docs/compare.jpg)](docs/compare.jpg) | [![Native predation under two shelter conditions](docs/evidence.jpg)](docs/evidence.jpg) | [![Mobile study map](docs/mobile.jpg)](docs/mobile.jpg) |

## Methodology

**Selection.** The [Hi Knowledge hypothesis network](https://www.hi-knowledge.org/tools/hypothesis-networks) describes invasional meltdown as facilitation among introduced species that can improve invasion success or intensify ecological effects. Following the hierarchy of [Braga et al. (2018)](https://doi.org/10.1007/s10530-017-1582-2), the explorer distinguishes resource use, predator growth and impact on native prey. Three purposively chosen papers share a freshwater goby–amphipod system while varying the ecological question, predator and design. This selection cannot estimate overall support.

**Extraction.** Each study has four linked records. H identifies the stated hypothesis and any inferred connection to meltdown. O identifies the measurement, comparison, unit, duration and denominator. C specifies species, population, place and conditions. E records what the observations support and where the inference stops. First-pass AI notes were compared with the papers. Every record has precise source locations. The [ORKG comparison](https://orkg.org/comparisons/R2003304) and [Hi Knowledge workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Invasional_meltdown.xlsx) provide catalogue metadata. Their annotations were matched by title and year and kept separate from author conclusions and the explorer’s assessment.

**Comparison.** A measurement difference changes how a fixed ecological prediction is observed. A meaning difference changes the prediction, for example by changing who experiences the effect or which group serves as the baseline. Context can also change. The three pairs are interpreted individually. The matrix evaluates explicit predictions under stated conditions. *For* and *Against* indicate direction, *Inconclusive* leaves a tested contrast unresolved, and *Untested* indicates a missing comparison.

**Limits.** Only published summaries appear. The food-importance percentages exclude unassigned origins. The growth analysis includes survivors. The predation trials hold total prey constant while changing native density. Population extinction, reciprocal benefit and community-wide meltdown remain outside the direct tests. There is no pooled score, new significance test or reconstruction of individual observations.

## Publications

- Brandner, J., Auerswald, K., Cerwenka, A. F., Schliewen, U. K. & Geist, J. (2013). [Comparative feeding ecology of invasive Ponto-Caspian gobies](https://doi.org/10.1007/s10750-012-1349-9). *Hydrobiologia*, 703, 113–131. Online first in 2012.
- Błońska, D., Grabowska, J., Kobak, J., Jermacz, Ł. & Bącela-Spychalska, K. (2015). [Feeding preferences of an invasive Ponto-Caspian goby for native and non-native gammarid prey](https://doi.org/10.1111/fwb.12647). *Freshwater Biology*, 60, 2187–2195.
- Beggel, S., Brandner, J., Cerwenka, A. F. & Geist, J. (2016). [Synergistic impacts by an invasive amphipod and an invasive fish explain native gammarid extinction](https://doi.org/10.1186/s12898-016-0088-6). *BMC Ecology*, 16, 32.

## Run locally

The site uses static HTML, CSS, ES modules, SVG and JSON. There is no build step or runtime dependency. From the repository root run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). Use HTTP because browsers restrict loading modules and JSON from local file URLs. The app has no API keys, analytics or remote font requests. External links lead to the publications and related resources.

## Reproduce the checks

Python 3.12 was used for validation. Install the two validation dependencies in a virtual environment.

```sh
python -m pip install -r requirements.txt
python scripts/validate.py
python scripts/test_validation.py
```

The optional workbook check accepts a local download of the linked Excel file. It compares all three rows and reproduces the habitat counts and weight arithmetic. The optional interface test uses Playwright.

```sh
python scripts/verify_workbook.py Hi-K_Invasional_meltdown.xlsx
python -m pip install playwright==1.62.0
python -m playwright install chromium
python scripts/smoke.py
```

Use `--screenshots` to refresh the four README images. Use `--url https://ihcenebenaicha.github.io/ecoaire/` to test the hosted site. A local Chromium executable can also be selected through `CHROMIUM_PATH`.

## Publish updates

GitHub Pages serves the root of `gh-pages`. After testing a change on `main`, run `git push origin main:gh-pages` from the tested checkout to publish that revision. Check the [Pages deployment](https://github.com/ihcenebenaicha/ecoaire/actions) before sharing the link. Relative paths and hash navigation keep subpage links reloadable under the repository name.

## Where to look

| Location | Contents |
| --- | --- |
| [data](data/) | Processed hypothesis, citations, catalogue fields, twelve H–O–C–E records, observations, tests, comparisons, guide and JSON Schema |
| [Data dictionary](docs/data-dictionary.md) | Identifiers, units, relationships and URL parameters |
| [Verification log](docs/verification.md) | Source locations, workbook checks, discrepancies and exclusions |
| [js](js/) | Navigation, study map, comparisons, evidence, methods and source inspection |
| [css](css/) and [assets](assets/) | Responsive layout, fonts, SVGs and the decorative illustration |
| [scripts](scripts/) | Data validation, workbook verification and optional browser tests |

## AI assistance and attribution

Claude was used for preliminary H–O–C–E analyses and planning. ChatGPT and Codex assisted with architecture review, comparison of the notes with the supplied articles and annotations, interpretation, interface copy, implementation, documentation and tests. The illustration was generated with OpenAI image generation and is decorative. All scientific comparisons are prewritten and traceable. No AI model runs in the app. This is an AI-assisted synthesis and has not undergone independent expert review.

The article PDFs, private working notes, AI reports and original workbook are excluded. Article rights remain with their respective holders. The accompanying records contain paraphrases, reported summary statistics and precise locators. Inter and Source Serif 4 are distributed with their [Inter](assets/inter-OFL.txt) and [Source Serif](assets/serif-OFL.txt) font licenses.
