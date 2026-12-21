# Verification notes

These checks describe the data used in this release. They distinguish published results from catalogue annotations and the explorer’s interpretations. The original articles were read from the supplied PDFs. Each reader reference maps to an original page in the supplied edition. See the [coordinate conventions](data-dictionary.md#locating-a-passage). Private AI reports are excluded.

## Sources checked

| Claim or issue | Source locator | Treatment |
| --- | --- | --- |
| Field hypothesis and sampling | Brandner, 19-page online-first PDF, p. 3, end of Introduction and Field sampling | The stated prediction concerns generalist feeding. The authors collected 235 bighead and 283 round gobies and 190 bottom samples in two periods in 2010. The issue year is 2013. |
| Relative diet contribution | Brandner, PDF p. 6, IFI and IEI formulas, p. 11, Invasive species as prey items, p. 12, Fig. 6 | Invasive prey represent 92% and 93% of food importance for bighead and round goby after excluding unassigned origin. Including unassigned origins, the text gives bounds. Neither percentage measures growth. |
| Facilitation | Brandner, PDF p. 15, Discussion, The role of invasive prey species | Retain facilitation as an interpretation. The field study did not run an equal-offer feeding trial. |
| Stated prediction and species effects | Błońska, Summary point 2 on p. 2187, Introduction p. 2188, Table 1 p. 2190, Fig. 1 p. 2191 | The paper predicts that prey origin matters. A directional advantage of introduced prey is a narrower question. The native species was preferred in both relevant pairings. |
| Growth outcomes | Błońska, Experiment 3, pp. 2189–2192, Fig. 2a–b, Discussion p. 2193 | Of 24 fish assigned per diet, 14, 15 and 18 survivors contributed. The two omnibus F tests concern all three diets. The growth inference is limited to surviving fish. |
| Trial design | Beggel, pp. 3–4, Predation experiments, Fig. 2 p. 7 | Single-species tanks start at 40 and mixed tanks at 20 per species. The interactive percentages use matched sizes. O6 links to the separate unequal-size experiment. The Methods distinguish higher replication in sheltered single-species treatments than the general Fig. 2 caption. A common replicate count is not assumed. |
| Baselines | Beggel, Results p. 6, between-subject G. pulex, and pp. 7–8, within-subject mixed trials | The sheltered native mixed mean is reused across two contrasts. The means and SDs are from the Results text. A boxplot median is not a mean. |
| Interaction discrepancy | Beggel p. 6, Table 3 and Results | Table 3 reports p = 0.016 for F(1,100) = 6.031. The prose gives p = 0.03. Both are shown in the trial details. This is separate from the sheltered comparison, p < 0.001. |
| Mechanism and scale | Beggel, Background p. 2 and Conclusions pp. 11–12 | Native density changes with prey composition. The experiment alone cannot isolate every mechanism or demonstrate field extinction. |
| Raw counts | [Dryad record](https://doi.org/10.5061/dryad.c5m0r), raw-data.xlsx, tab 2 | Raw tank observations were not verified or used. Percentages were not back-converted to counts. A change in the starting number makes individual risk and total loss distinct quantities. |

## Interpreting the comparisons

- Brandner’s RQ1 and RQ2 restate aims (ii) and (iii) on PDF page 3. The possible benefit of invasive prey appears in the discussion on page 15. Seasonal overlap compares diets within a species. The study also examined isotope and morphological evidence.
- Błońska’s question about profitability concerns the predator. Only D. villosus represented invasive prey in the growth trial. Differences among prey species limit generalization about origin alone. The discussion on page 2193 explicitly considers availability in Brandner’s study.
- Beggel’s H2a and H2b refer to mechanisms within a single hypothesis. The swimming experiment used separate species tanks, which limits inference about competition. Figure 4 reports transformed electivity. The text on page 8 and the significance markings in Figure 4b on page 9 are difficult to reconcile for unequal sizes. The comparisons use the matched-size results in Figure 4a.

## Catalogue cross-check

The source is [Hi Knowledge, invasional meltdown workbook](https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Invasional_meltdown.xlsx), retrieved 18 December 2026 via the [invasion biology network](https://hi-knowledge.org/invasion-biology/). The file fingerprint is recorded in [hypothesis.json](../data/hypothesis.json). The **Relevant papers** sheet uses rows 4–211. The comparison is [ORKG R2003304](https://orkg.org/comparisons/R2003304), supplied as a one-page export. These sources contain related annotations and are not independent replications.

| Row | Paper | Code in column F | Outcome in I | Stance in E |
| --- | --- | --- | --- | --- |
| 123 | Brandner 2013 | Multi species interaction | Resource | Supported |
| 182 | Błońska 2015 | A - B | Survival, Growth and or Reproduction | Questioned |
| 207 | Beggel 2016 | A = B | Impact | Supported |

The source transposes “an” as “na” in two titles. Matching normalizes that isolated spelling and whitespace and checks year. The script compares the original codes without inferring reciprocal benefit. The numbers 6, 3 and 2 are catalogue values in column Z. They are not sample sizes. The paper-level records give actual treatments.

Across 208 workbook records, 132 were Supported, 52 Questioned and 24 Undecided. A literal Freshwater filter gives 46 entries. Including row 206, tagged Terrestrial/Freshwater, gives 47 (24 Supported, 18 Questioned, 5 Undecided). These unweighted counts apply to the downloaded sheet. They are not a confidence score.

The optional script checks the stored total in AP for each row as the product of the three weights AM–AO and the square root of the species count capped at 100. This tests arithmetic only. We omit weights from the graph and evidence assessments. See [Braga et al.](https://doi.org/10.1007/s10530-017-1582-2) for the analytical framework.
