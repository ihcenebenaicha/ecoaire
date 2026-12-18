# Data dictionary

The browser reads six JSON files once. Each study uses a stable ASCII ID. Its display name preserves diacritics. All source text rendered into the application is curated project material. Validate and review any additions before committing them. The viewer does not accept external JSON.

| File | Structure | Relation to the interface |
| --- | --- | --- |
| [hypothesis.json](../data/hypothesis.json) | Definition, scope, hierarchy reference, ORKG link, glossary, expert workbook fingerprint, record numbers and counts | Opening text, methods and catalogue provenance |
| [studies.json](../data/studies.json) | Ordered array of three publications, DOI, citation year, pagination, annotation, authors’ interpretation and assessment | Cards and three matrix columns, in the order brandner, blonska, beggel |
| [records.json](../data/records.json) | Study ID → dimension → summary, detail, short citation and locator list | One record per H, O, C and E. Every source button resolves to one of these 12 records. |
| [results.json](../data/results.json) | Study ID → design-specific results with a source dimension | The three interactive evidence pages |
| [comparisons.json](../data/comparisons.json) | Three pairs of study IDs, interpretive text, focus dimensions and five predictions | The graph edges, optional highlights and matrix. Each matrix cell stores a state, rationale and source dimension. |
| [story.json](../data/story.json) | Ordered stops, route, prompt and action | Short guided tour of ordinary views |

[The root schema](../data/schema.json) validates a dictionary keyed by file stem. The Python validator also checks links between files. The software is intentionally scoped to three studies. A fourth study would require revisiting the graph, scientific comparison rules and validation.

## Measurements

- **Brandner.** The denominator is all food importance assigned to an invasive or indigenous origin, by predator species. The inclusive view uses reported bounds. Unknown origins are never recoded as native.
- **Błońska.** Experiment 1 reports two prey-species F tests. Experiment 3 stores the reported F statistic and degrees of freedom for each three-diet comparison. Length uses millimetres and mass uses grams. The paper’s figure uses standard errors. Directional summaries follow the reported diet contrasts. No bar heights are inferred from the F statistics.
- **Beggel.** Group definitions describe species, trial type and starting number. Each shelter condition stores its own observations. The same native mixed group feeds two contrast definitions. Each contrast owns its tests and locator. The mean is a percentage and SD is in percentage points. A null p-value denotes a reported nonsignificant comparison without an exact p-value here. The interaction record refers to a separate test.

## Reading URLs

All routes start after the hash. For example, `#/explore/beggel?facet=O` opens the operationalization record. `#/compare/blonska/beggel?focus=yes` highlights the key dimensions. Evidence parameters are `contrast=species|trials`, `metric=mass|length` and `scope=all|known` for the appropriate study. `#/guide/3` opens the third stop. The browser’s Back button returns across views. Source popovers and open statistical detail tables are temporary reading states.
