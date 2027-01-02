# Night log, 2026-11-11

Autonomous run requested by Anna ("work through the night ... as much transcription,
translation, model training ... as you can"). Entries are appended as work completes.

## Start state
- Book 1827/1/23 (1886–1890), 202 scans downloaded. 1888: 434 entries; other years: 1,247
  entries (1886: 362, 1887: 398, 1889: 386, 1890: 101).
- Model v2 (validation CER 8.0%; 1886–87 hand 15.3%). Labels: 634 train / 147 val / 123 test.
- Review site http://localhost:8741/ (EN/LT interface; 1888 only so far).

## Progress
- Reading round 2 (33 agents, ~3.0M tokens): 24 more 1886–87 entries + 9 from 1889–90.
  +402 checked lines (205 blind-agreed). Labels now 914 train / 189 val / 203 test.
- Side columns: printed headers transcribed and translated (EN/LT). All 1,681 entries' side
  columns (margin surname, No., sex, birth/baptism day, later notes) cropped to 421 sheets
  (`pipeline/side_strips.py`); reading workflow running (36 Sonnet agents).
- Book 1827/1/24: 298 scans downloaded to data/plunge-1827-1-24/pages; layout running.
- Model v3 training (same recipe as v2, larger dataset).
- Mistakes caught: launched the side-column workflow once with placeholder args (failed
  instantly, 0 agents, 0 tokens). Merge rule ignored 99 blind agreements in round 1 of the
  1886–87 hand; fixed and re-merged from backup.
- Side columns read for all 1,681 entries (36 Sonnet agents, ~2.5M tokens) ->
  processed/side_columns.json. Check: for 1888 the read entry number equals the hand-checked
  sequence number for 427/434 entries. Numbers show 1886 ran to No. 375, 1888 to 434.
- Found via entry numbers: 1889 entries 1–14 (scans 144–145) and one 1887 entry (scan 92)
  were in neither queue; added (12 layout rows, hand-checked years). Year inference now splits
  the book at entry-number resets: 1886: 368 rows, 1887: 396, 1889: 376, 1890: 92.
- Book 1827/1/24: layout found tables on 565/596 page sides; 2,587 rows, 67,984 lines;
  refinement running. 31 non-table sides (covers/inserts) listed.
- Model v3 (914 train lines): validation CER 7.2% (v2 9.0%); 1886–87/1889–90 group 8.7%
  (v2 13.6%). Drafting is now sharded (`pipeline/draft_shards.sh`, 6 GPU processes): ~44k lines
  in ~4 min. (A 10-shard attempt ran out of GPU memory; nothing was merged from it.)
- Book 1 redrafted with v3 and reassembled: 1886: 370, 1887: 397 (matches its last No. 397),
  1888: 434, 1889: 401, 1890: 99 entries = 1,701. Formula words read exactly, v1 -> v3:
  1886 19% -> 50%, 1887 56% -> 65%, 1888 62% -> 64%, 1889 60% -> 62%, 1890 53% -> 58%.
- Review site now shows all five years (1,701 entries) with side columns and the printed
  column headings (RU/EN/LT).
- Translation pass EN+LT launched: 43 Sonnet chunks of 40 entries + Opus review of Lithuanian.
- Book 1827/1/24 is **1896–1902** (not 1891–95; those are presumably in file 25). Drafted with
  v3 (67,984 lines). Years by a monotone page fit (isolated misreadings like "1877" for "1897"
  can't flip a page): 1896: 300, 1897: 394, 1898: 478, 1899: 402, 1900: 410, 1901: 428,
  1902: 237 entries = 2,649 (after splitting merged rows).
- Book 24 uses a later form/formula ("мѣстнымъ Викарнымъ Кс.", "окрещено дитя именемъ",
  dates in digits) and new hands: v3 drafts are weaker there. Margins carry **later Lithuanian
  annotations of the baptised person's marriage** (e.g. "Apolinaras Stoža priėmė Plungės bažn.
  rugp. 11 d. 1925 m. moterystės sakramentą, vesdamas Valeriją Brazdeikytę").
- Side columns for book 24 use a form-agnostic strip (both rotations + upright); reading
  workflow running (56 Sonnet agents). Reading round for book 24 hands running (30 entries,
  ~27 agents) -> v4. Dataset export now combines all books' labels (ids namespaced per book).
- Git: local repo initialised (not pushed); .gitignore keeps images out (~174 MB of text data).
  Licence plan: CC BY-NC 4.0 for derived data and model (scans are NOC-NC, LVIA fond 1827).
- Book 1 translated EN+LT: 1,701/1,701 entries (43 Sonnet chunks + Opus review, ~2.2M tokens)
  -> processed/translations/translations_v3_book1.json (with the source text each was made from).
  The Opus review (docs/LT_REVIEW_2026-11-11.json) found systematic Lithuanian problems, mostly
  from my glossary's parent template (father's surname after "gim."), Russian case endings left on
  surnames, husbands' surnames in the wrong case, inconsistent clergy names. Glossary revised;
  Lithuanian-only re-translation of book 1 running (43 agents). English unaffected.
- Book 24 side columns: 2,650 read (56 agents, ~5M tokens). **864 later Lithuanian marriage
  annotations** (1919–1930s) in the margins, transcribed and translated. Entry numbers used to
  fix year boundaries and fold 113 half-entries the layout had split: book 24 = 2,536 entries.
  Book 24 starts at 1896 entry No. 86 (Nos. 1–85 are presumably in another book).
- **Mistake, repaired:** merging the book-24 reading round, `merge_double_reading.py` still had
  book 1 hard-coded; because scan numbers overlap across books, it wrote 475 book-24 records onto
  book-1 line ids and demoted 19 genuine book-1 labels to draft. Restored book-1 annotations from
  the pre-round-2 backup and re-applied round 2 (2,870 records, identical to before; verified the
  only differences from the corrupted file were exactly those 19). Script now takes
  SAMOGITIA_BOOK; book-24 readings merged into book 24 (420 checked lines, 256 blind-agreed).
- Combined dataset: 1,199 train / 256 val / 271 test lines (book 1: 1,306; book 24: 420). v4 training.
- Found `site/book/` (a "reading book" builder with textile ribbon images, 202 spread JSONs),
  created 00:52–01:41 by another session/tool, not by this one. Left untouched and excluded from
  git pending Anna's confirmation. It reads the v1 drafts; current outputs are v3.
- Repository kept general per Anna: attribution "samogitia-records contributors"; family-research
  notes (original status, handoff) and the old family map stay local (.gitignore).
- `site/book/` confirmed by Anna as the main GUI and folded in: its build now reads the v3
  drafts and translations (it pointed at a file moved earlier tonight), takes Lithuanian from
  the full translations, shows the side columns (margin surname, No., sex, days, later notes)
  in the entry popover and the seven printed column headings in EN/LT/RU; its "how this was
  read" text updated to the current method. Served at http://localhost:8742/.
- Model v4 (both books): validation CER 6.6% (1886–90), 9.1% (1896–1902; v3 15.8%). Book 24
  redrafted with v4: 2,582 entries; parser learnt "дер." and the later village formula.
- Book 24 translated EN+LT: 2,582/2,582 (66 agents, ~3.5M tokens); review shows only scattered
  issues (docs/LT_REVIEW_2026-11-11_book24.json): inconsistent priest/township spellings,
  occasional -ski/-ič endings, spelled-out dates.
- Reading GUI fixes from headless-Chrome screenshots: narrow-screen layout (inline grid beat the
  media query: half-width page, black half, misplaced ribbon; pre-existing), translated column
  headers placed from the layout's measured header band and shown only on hover/tap, narrow
  columns vertical; ribbon .webp now served as image/webp (site/serve.py).
- Book 24 GUI: http://localhost:8743/ (site/book-1896-1902).
- Pushed to GitHub brezgis/samogitia-records (first commit; images excluded) and released the
  v4 model as release `htr-v4`. Hugging Face not touched: waiting for Anna to confirm repo names.
- Hugging Face: model brezgis/samogitia-plunge-htr (v4) and dataset brezgis/samogitia-plunge-lines
  (1,726 lines, train/validation/test by spread) published with cards (CC BY-NC 4.0).
- Books 1827/1/25 (271 scans) and 1827/1/22 (249 scans) downloaded. File 25 is **1902 (2nd half)
  –1907**, not 1891–95; file 22 is the **1860s** (older, simpler printed form). 1891–95 is not in
  inventory 1 files 22–25.
- Book 25 processed with run_book.sh (v4): 2,301 entries, years 1902–1907. Drafts weak on a new
  clerk/formula (birth dates and fathers rarely parsed). Reading round (30 entries) and side columns
  (48 agents) running. Book 22 pipeline running.
- Book 25: side columns 2,300 (740 later notes); reading round 394 checked lines (259 blind).
- Book 22 (1867–1874, 2,114 entries): side columns complete (9 chunks lost in a usage-limit gap,
  re-run); reading round 420 checked lines (270 blind).
- Files 20 and 18 downloaded and identified: file 18 = **1849–1854** (1,816 entries, processed;
  reading round + side columns running). File 20 (1850s) uses a two-page form: each entry spans
  the spread (left: No., counts, dates, baptism text; right: parents, godparents). The pipeline
  assumes three text columns per page side, so book 20 is set aside for a two-page layout pass.
- Files 16 and earlier are in **Polish** (pre-1848); they need a Polish model and rules.
- Disk: freed ~8 GB of regenerable crops/overlays; run_book.sh now cleans them up.
- v5 training on 4 books' labels: 1,816 train / 361 val / 363 test.

## Morning, 2026-11-11
- Committed the night's uncommitted work (books 25, 22, 18 labels and side columns). Reading GUIs
  restarted on :8742 (1886–1890) and :8743 (1896–1902); review site on :8741.
- v5 had been trained before book 18's labels were merged (454 lines), so v6 was trained on all
  five books: 2,174 train / 401 val / 419 test lines.
- Validation CER, v4 -> v5, per book: 1886–90 7.0% -> 5.9%; 1896–1902 8.8% -> 8.7%;
  1902–07 14.0% -> 7.3%; 1867–74 12.2% -> 7.3%; 1849–54 15.6% -> 14.6% (v5 had no book-18 lines).
- **Surnames reconciled** (`pipeline/reconcile_surnames.py` -> processed/surnames.json): the margin
  column and the parents column write the same family surname twice. The margin reading (agent,
  from the image) leads; the draft corroborates it or is shown as a difference. Book 1: 360 agree,
  217 draft is a garbled margin name, 954 margin only, 43 real conflicts. The GUI heading, margin
  cell and index now carry one surname; the translator's spelling is kept when it is the same name.
- GUI: on spreads away from the bookmark the ribbon's tail floated detached below the book; it now
  hangs from the cover's lower edge.
- Model v6 (5 books): validation CER 1886–90 6.6%, 1896–1902 8.7%, 1902–07 6.6%, 1867–74 6.4%,
  1849–54 10.5%. Better than v5 on the three new books, so books 25, 22 and 18 were redrafted with
  v6 (books 1 and 24 keep their v3/v4 drafts and translations).
- Books 25, 22, 18 translated EN+LT from the v6 drafts (142 Sonnet chunks + 3 Opus reviews,
  ~7.9M tokens; two chunks came back with 8/40 entries and were re-run): 2,059 + 2,062 + 1,501 =
  5,622 entries -> processed/translations/translations_v6_book{25,22,18}.json. Translators were
  given the margin surname with each entry and told to treat the two writings as one name.
- Lithuanian reviews (docs/LT_REVIEW_2026-11-11_book{25,22,18}.json) again found systematic slips:
  maiden names after "gim." (-ska / -skis / -ovna mixed), village names not in the genitive before
  "kaime", Russian endings left on surnames (-ago, -aja, -ov), inconsistent clergy and township
  spellings, spelled-out dates, patronymics rendered four ways (1900s). The glossary is dated for
  1886–1890 and lacks 1850s–70s and 1900s terms. Not yet corrected.
- Reading GUIs: 1902–1907 on :8745, 1867–1874 on :8746, 1849–1854 on :8747. Page turn reworked
  (images decoded before the leaf moves; Web Animations; bounded waits).
- Known gap: parse_entries.py rarely extracts father/mother in books 25, 22, 18 (formula variants),
  so search by parent name is weak there.

## Daytime, 2026-11-11 (Anna: "keep cooking all day")
- Pushed to GitHub (merged with the Pages setup made there: CNAME samogitia.brezgis.com, root page,
  page images of the two published books). GUI: random start spread, retry of failed page images.
- **Disk:** the system drive hit 100%. Removed the unused first-stage row crops (`data/*/rows`,
  regenerable by layout.py) and moved scans, row images and line crops of the five finished books
  to /mnt/ssd1TB/anna/samogitia-data (links left in place; .gitignore covers the links). New
  books' scans go to /mnt/ssd240gb/anna/samogitia-data. Each book needs about 5 GB while in work.
- **Book 1827/1/20 is October 1854 – August 1857** and uses a two-page form (left: margin
  surname, No., sex tallies, days, baptism; right: parents, godparents, signatures).
  `pipeline/layout_spread.py` joins the two pages (rows = union of both pages' rules, explicit
  cell boxes, all rows filed under page L); prepare_years.py and segment_lines.py accept the cell
  boxes; run_book.sh runs it when the book has form.json {"form": "spread"}. v6 draft: 813
  entries (1854: 71, 1855: 291, 1856: 269, 1857: 182). Side columns (34 Sonnet agents) and a
  reading round (30 entries, 27 agents) launched.
- **Archive survey** (Opus agent; details in the agent's report, summarised here): fond 1827 has
  only files 1–25 online; Plungė births Sept 1857–1866, 1875–1885 and 1891–1895 are NOT on
  epaveldas as scans (only catalogue links to EAIS, which blocks automated access: consistory
  duplicates LVIA 669/18 Rietavas deanery, drafts LVIA 3005/63). Compatible neighbours with full
  scans: Rietavas 1828/1/2,3,6,7,8,10,12,15 (1855–1905), Salantai 1517/1 (1856–1914), Plateliai
  1661/1/5,7,8 (1886–1915), Telšiai 1480/1 (single-page scans), Kantaučiai 1825/1. Search API:
  POST /vepis-api/internal/find {"term": "\"Rietavo RKB\"", "page": 0, "pageSize": 100,
  "filters": {"providerFacets_str": ["ARCH"]}}. `pipeline/download_book.py` added; Rietavas
  1828/1/7 (1877–82) and 1828/1/12 (1892–99) downloading.
- Lithuanian: glossary being rewritten for 1849–1907 (Opus agent) with fixed decisions on maiden
  names, women's surnames, Russian endings, places and clergy; `pipeline/lt_fix_chunks.py` and
  `merge_lt_fix.py` prepared for a correction pass over all five books (250 chunks).
- **Lithuanian correction pass** (207 Opus agents, ~21.9M tokens; glossary rewritten for
  1849–1907 first): all 9,905 entries of the five translated books re-done against the glossary,
  family surname reconciled with the margin in the same pass. English parents sentence changed
  where the family surname became the margin reading: 956 entries in 1886–90, 1,113 in
  1896–1902, 157 / 112 / 169 in the three newer books (old sentence kept in parents_en_before).
  Opus review of a sample per book afterwards: rows with any problem 6/90 (1849–54), 4/124
  (1867–74), 4/102 (1886–90), 4/155 (1896–1902), 6/124 (1902–07); no rule broken systematically
  (docs/LT_REVIEW_2026-11-11_corrected_*.json). Found on the way: the 1867–74 priest is Pacewicz
  (Пацевичъ, ~600 entries), not Jacewicz.
- **Polish** (Anna's request): docs/PL_GLOSSARY.md (Opus; surnames transliterated into Polish
  spelling, never Polonised); pilot on 1849–1854: 1,500 entries (32 Opus agents, ~3.7M tokens),
  review 16/150 rows with a slip; three formula changes from the review applied by script
  (pipeline/pl_formula_fix.py); name-spelling suggestions (-ówna, ł, rz) recorded as undecided.
  Site has a Polski switch (interface in Polish everywhere; entries in Polish for 1849–1854).
- **Site:** site/library.html, a shelf per parish on a time axis; every book runs on the same
  code with book.js (site/make_library.py from site/library.json); parish-aware text; links to
  neighbouring books; notes rebuilt; names note (recorded form / rendering / no identity claims,
  also in README); page turn rebuilt as a bending leaf of hinged strips; a cover cloth and ribbon
  per volume (11 more National Museum of Lithuania textiles, CC BY, in site/textiles/); two-page
  form shown across both pages (1854–1857). Local: http://localhost:8750/library.html.
- **Book 1827/1/20 (Oct 1854 – Aug 1857):** reading round 227 checked lines (hard hand: 129 of
  587 lines agreed blind); v7 trained on six books (file 20 validation CER 5.4% -> 3.1%, other
  books level with v6); redrafted with v7: 790 entries, margin columns read (786 surnames).
  NOT translated yet.
- **Rietavas (fond 1828):** all eight baptism books downloaded (1,778 scans, 1855–1905). 1828/1/7
  (1877–82) and 1828/1/12 (1892–99) drafted with v7: rough (new hands, grey scans; year split
  unreliable). Reading round on 1828/1/7: only 200 checked lines of 854, 263 crops rejected as
  badly cut, so line splitting needs work on these scans. v8 training on seven books.
- **Stopping point (Anna, usage limit):** no further agent runs. Open: translate 1854–1857;
  Rietavas margin columns, line splitting, redraft, translation; Polish for the other books and
  the undecided Polish name rules; glossary open questions for native readers; scans of four
  Plungė books are not on GitHub Pages (size), so the public site shows them without page images.

## Local models tried in place of agents, 2026-11-12 (Anna: "the readings with Sonnets are very expensive")
- Scripts in `pipeline/local_models/` (build_reading_set, run_reading, score_reading, run_side,
  build_translation_set, run_translation, score_translation); models, sets and outputs in
  /mnt/ssd240gb/anna/samogitia-htr/llm/ (served by ~/tools/llama.cpp's llama-server).
- **Line reading**, 485 held-out checked lines (test split of seven books); recognizer v8 on them:
  CER 7.5%. On every fourth line (122; v8 6.8%): Qwen3-VL 8B (Q4) blind 86%, with four worked
  examples of the same book 40%, correcting the v8 draft against the image 21.7% (made 62 lines
  worse, 20 better). CHURRO 3B (historical-document model) produced invented text (CER > 100%).
- **Side columns**, 33 entries of 1890, Qwen3-VL 8B against the Sonnet reading: entry number same in
  16, birth day 19, baptism day 20 (a trailing full stop counted as a difference, so a little
  low); margin surname identical in 1 of 30, about half the letters different.
- **Translation**, 40 entries (8 per book), Gemma 4 12B (QAT Q4) with the full glossary in the prompt,
  3–5 s per entry: the Lithuanian baptism sentence is close to the agents' (10 of 40 identical), but
  the date differs in 6 of 40 baptism and 6 of 40 parents sentences; parents sentences misplace the
  family surname, leave case endings wrong, ignore the margin surname, and do not recover garbled
  words (Дварянъ taken as a man's name). Usable as a rough draft only.
- **2026-11-13, continued.** A current llama.cpp was built at /mnt/ssd240gb/anna/samogitia-htr/llm/llama.cpp-new
  (the May build cannot load Gemma 4's image projector); the small models were deleted.
- **Open Russian recognizer** achimrabus/crnn-ctc-russian (CRNN+CTC, 43 MB, Apache-2.0, trained on 202,603
  lines incl. 19th-c. parish registers, pre-reform spelling): untouched it reads the 485 held-out lines at
  CER 18.1%. Fine-tuned 40 epochs (~5 min) on the 2,462 checked train lines of all books
  (`pipeline/local_models/finetune_rabus.py`; weights in llm/rabus-ru-ft/): validation 3.4%, **held-out
  test 4.0% against 7.5% for Kraken v8** (exact lines 61% vs 39%; better on every book: 1849–54 5.3 vs
  10.3, 1854–57 2.7 vs 3.7, 1867–74 6.0 vs 10.3, 1886–90 3.1 vs 6.1, 1896–1902 3.8 vs 7.6, 1902–07 3.2 vs
  6.0, Rietavas 8.3 vs 16.2). The two recognizers give the identical line for 181 of 485; 157 of those
  equal the label (most of the rest differ only in spacing around a hyphen). Not yet used for drafting.
- **Vision chat models on line reading** (122 lines; v8 6.8%): Gemma 4 12B blind 76%, with examples 57%,
  correcting v8 19.3%; Qwen3.6 27B (Q3_K_M) blind 33%, with examples 30%, correcting v8 10.4% (37 lines
  better, 38 worse). Side columns (33 entries): neither matched more than 1 of 30 margin surnames;
  numbers same as the agent in about half.
- **Translation, Qwen3.6 27B** (Q3_K_M, ~11 s per entry and language): Lithuanian baptism sentence
  identical to the agents' in 21 of 40 (Gemma 10) and the glossary's clergy forms and sentence order
  are followed, but the date differs in 8 of 37 well-formed answers, and it invents content (a month
  changed, "Ona, Gabrieliaus duktė", a township made from a given name). 3 of 40 Lithuanian and 5 of 8
  Polish answers were cut off at the 900-token limit, so Polish is not assessed.

## Cheaper pipeline trial, 2026-11-15 (Anna: redraft a book with the new recognizer; count what a template could translate)
- `pipeline/predict_crnn.py`: batched drafting with the fine-tuned CRNN (weights
  /mnt/ssd240gb/anna/samogitia-htr/models/crnn-ru-v1/best_model.pt), same output form as predict_lines.py.
  Batched it scores 3.9% on the 485 held-out lines. A whole book (50–68k lines) takes about 4–6 minutes.
- Books 1827/1/24 (1896–1902) and 1827/1/25 (1902–1907) drafted with both crnn-ru-v1 and Kraken v8
  (new files year_draft_/entries_<year>_crnn-ru-v1 and _plunge-v8; existing drafts, translations,
  surnames.json and site data untouched).
- `assemble_drafts.py`: a line ending " -" no longer leaves a space inside the joined word.
- `parse_entries.py` extended for the other books' wording: "закон. / зак. суп.", birth dates as
  "16 Іюня сего 1897 года", "1899 года 25 Февраля", "Января1 дня" or in words, and "изъ" misread or
  fused to the mother's name. Fields found, old -> new parser on the same drafts (no field fell):
  1896–1902 birth date 449 -> 2,268 of 2,603, parents' surname 466 -> 1,906; 1902–07 birth date
  0 -> 1,349 of 2,101, father 162 -> 944; 1886–90 father 536 -> 724 of 1,267; 1867–74 and 1849–54
  birth date 3 -> 1,362 and 9 -> 859, but father/mother still 0 there ("урожденной", no township).
- `pipeline/local_models/compare_drafts.py` (writes nothing). 1896–1902, Kraken v8 -> CRNN, new parser:
  baptism day equal to the side column 1,933 -> 2,149 of 2,427; birth day 1,621 -> 1,974 of 2,484; all
  six fields parsed 699 -> 1,148; parsed surname agreeing with the margin 32% -> 45%. (The margin
  surname is found whole among the words of the parents column in 60% of entries with either
  recognizer, 46% in 1902–07; that test is too coarse to show a letter-level gain.) Measured on the
  485 held-out lines: lines with a word outside the frequent formula vocabulary (226), v8 8.3% ->
  CRNN 5.4% CER; such words reproduced exactly 163 -> 196 of 266; formula-only lines 6.8% -> 2.5%.
  So the CRNN is better on names as well, by a smaller margin than on the formula.
- **Template-ready entries** (all six fields parsed and both days equal to the agent-read side column):
  933 of 2,603 (36%) in 1896–1902, 466 of 2,117 (22%) in 1902–07. Requiring also that the parsed
  surname agrees with the margin: 420 (16%) and 201 (9%). Against the agents' Lithuanian on those
  entries: baptism date the same in 892 of 932 and 448 of 463; birth date the same in 95% where the
  agent sentence has a date.
- Caution found on the way: in July 1897 (scans 59–62) the CRNN reads "Іюля" as "Іюня" in about four
  entries of ten; the agents' July is right (months run in order). Dates from a template need a
  month-order check like the existing year fit.
- Agreed lines as free training data: on train-split spreads of the two books, v8 and the CRNN give
  the same text for 23,154 of 92,948 lines; 10,720 of those contain a word outside the frequent formula
  vocabulary. Kept in /mnt/ssd240gb/anna/samogitia-htr/llm/eval/pseudo_train_b24_b25.json, never in
  annotations.json.
- **crnn-ru-v2** (checked lines x3 + the 23,154 agreed lines, 12 epochs, ~20 min; models/crnn-ru-v2):
  validation 2.7% (v1 3.4%); held-out test 3.9% overall, the same as v1 (exact lines 64% against 61%).
  Per-book differences are within noise (40–70 lines each). No measurable gain on the test: v1 stays
  the working model. Combining the two recognizers line by line was not tried: Kraken alone is right
  on only 30 of the 485 lines. Their disagreement is not a usable flag either: they differ on 304 of 485.
- `assemble_drafts.py`: the hyphen join now needs a letter before the dash (762 of 67,984 lines in
  1896–1902 end in punctuation and a dash and must not be glued). Tests: 19 pass.
- Not done: no template translator written, no book's published drafts or translations replaced.

## 2026-11-15, afternoon (Anna: improve the model further; 2–3 Sonnets + Opus; UI pass; download service; images on the live site)
- **Download service**: user unit `samogitia-download.service` (enabled; `systemctl --user status|stop
  samogitia-download`, log with `journalctl --user -u samogitia-download`). Runs
  `pipeline/download_queue.py data/download_queue.json`: 37 birth registers of 1849–1915 found through
  the archive search (Plungė, Salantai, Plateliai, Kantaučiai, Kuliai, Kartena, Telšiai; Alsėdžiai had
  none in range), one request at a time with a 1 s pause, into data/<parish>-<id>/pages on the system
  drive (92 GB free at the start); it stops by itself when less than 45 GB is free. Status in
  data/download_queue.status.json. The four Plungė "LVIA_3005_63_*" records (1883–1912 drafts, which
  would cover the missing 1891–95) answer 404: catalogue only, no scans on epaveldas. Salantai scans
  are large (about 8 MB a page), so the space floor will be reached before the queue ends.
- **UI pass** (separate agent; site/ and root index.html only, not committed): the root page opens a
  book (random between 1886–1890 and 1896–1902, the two with published scans) instead of the shelf; an
  opening riffle of six leaves to a random spread (~1.8 s, skippable, fade on phones / reduced motion,
  none on deep links); an "Other books" dialog in the book; phone layout fixes. Preview on
  http://localhost:8971/. Animation smoothness and real clicks not verified (headless only).
- **Live site images**: the site's own page images for all six books are 1.69 GB (two books, 625 MB,
  are published); GitHub Pages allows about 1 GB. WebP at the same size would be 54–64% of that
  (0.9–1.1 GB): not enough room without shrinking the pages. Undecided: see the message to Anna.
- **Model**: `pipeline/train_crnn.py` (5-fold cross-validation over spreads on the 2,936 checked
  train+validation lines, fixed 30 epochs, images cached, stronger augmentation, 3-seed averaging,
  learning curve). Error breakdown of crnn-ru-v1 on the test lines: 315 character errors, of which
  about 88 are punctuation/spacing and 12 capitalisation; the rest (2.7% of characters) are letters.
- **Reading round** (3 Sonnet readers, blind, 120 lines each): 360 parents/godparents lines of
  1902–1907 from train-split spreads that contain a non-formula word, taken from the recognizer's
  0.87–0.935 confidence band (the very lowest band is mostly bad crops and later margin notes).
- **Reading round result** (3 Sonnet readers ~270k tokens, 1 Opus adjudicator ~221k): the readers marked
  336 of 345 usable lines unsure and gave the recognizer's exact text on 11; 15 crops rejected. Opus
  adjudicated one reader's 120 lines from the image with both readings in view: 16 image_checked,
  98 draft, 6 rejected; nearer to the writing: reader 55, recognizer 45, both 14, neither 6. So about
  half a million tokens bought 16 trainable lines: on middling-hard name lines of this hand neither
  Sonnet nor Opus reads with confidence, and the round was not extended to the other 240 lines.
  Nothing merged into annotations.json; all outputs kept in
  data/plunge-1827-1-25/training/labels/round_2026-11-15/. Opus's notes: the reader miscounts minims
  in names (и/н/ш/л) and over-brackets; the recognizer has good letter shapes and endings but invents
  letters in names, drops spaces ("заксуп.") and transcribes stamps and pencil dates as text.
- **Cross-validation of training variants** (5 folds over spreads, 2,936 checked lines, 30 epochs, no
  epoch picking; character error all / name lines / formula lines): first recipe 3.84 / 4.84 / 3.08;
  stronger augmentation 3.72 / 4.89 / 2.82; three seeds averaged 3.55 / 4.51 / 2.81; half the labels
  4.79 / 5.93 / 3.91; a quarter 6.01 / 6.75 / 5.44. So each doubling of labels still takes off about
  1.1 points; augmentation and averaging are worth 0.1–0.3. Confidence (mean probability of the
  chosen class) orders lines by error: lowest fifth 9.0% CER, highest fifth 1.3% (fold 0).
  **crnn-ru-v3** = stronger augmentation on all 2,936 train+validation lines: held-out test 3.9%
  (exact 63%; v1 3.9%, 61%). v3 is the working model from here; `run_book.sh` drafts with a CRNN when
  the model name starts with "crnn-".
- **Salantai 1517/1/1 (1856–1862, 128 scans, two-page form)**: the scans are 3,200 px wide, and the
  layout step's pixel thresholds found no rows; pages/ now holds copies enlarged x1.5 (originals in
  pages_orig/, ignored by git). Then: 529 entry rows, 9,625 line crops, years 1857–1862 detected
  (1856 not), crnn-ru-v1 draft readable. 42 of 128 spreads still have no rows (not looked into).
- **Whole-entry reading pilot on Salantai** (4 Opus readers, blind, 3 entries each, ~394k tokens):
  226 lines -> 66 image_checked (29%; 43 train, 11 validation, 12 test), 134 draft, 26 rejected
  crops. About 6,000 tokens per checked line; the checked lines are mostly formula, names stay
  drafts. On the checked lines the recognizer's draft is 5.3% off (23 of 66 identical). Retraining
  with the 43 train lines (x5): the 23 held-out Salantai lines go from 4.9% to 3.5% CER (568
  characters, 28 -> 20 errors: indicative only). Readers' notes: line crops on this book often
  merge two lines or cut one (slanted baptism column on scan 15), the masking paints out real
  line-initial letters ("оспріемниками"), line-end marks look like dots/colons (no convention
  yet), struck-through words are not covered by the guide. Outputs in
  data/salantai-1517-1-1/training/labels/round_2026-11-15/; not merged into annotations.json.
- **Shipped** (Anna: "ship what we have"; pushed to GitHub, three commits). Page images are no longer
  in the repository: all six books' pages (2,736 WebP files, 778 MB; `site/make_pages_webp.py`,
  quality 35, about 46% of the JPEGs) are in the Hugging Face dataset **brezgis/samogita-records**
  (Anna's repo and spelling) under pages/<parish>-<fond>-<inv>-<file>/, with a card; the published
  site loads them from there (`?pages=hf` / `?pages=local` override; other hosts use local files).
  Recognizer **crnn-ru-v3** uploaded to brezgis/samogitia-plunge-htr with an updated card. Default
  search scope is the open book's parish. Standing rule: dataset updates and significant model
  updates are pushed to Hugging Face.
- **Salantai 1517/1/1, later on 2026-11-15.** `layout_spread.py` closes the baptism column at the right
  page when its own rule is missed: 775 rows (was 529), 4 spreads without rows (was 42). Line cropping
  reworked by an agent (`segment_lines.py`: margin above/below a cell, slanted rules, per-cell writing
  slope, cuts mid-gap; `refine_lines.py`: no join across a rule unless a tail, printed rule as left
  limit, neighbours' ink painted out, no-text crops dropped; `predict_crnn.py` levels sloped lines):
  crops that look like two lines 841 -> 264, mean recognizer confidence 0.916 -> 0.926; control book
  (20 scans of 1827/1/24, in scratch) 332 -> 31. **Re-running an already labelled book would move
  lines: on the control 66 of 557 labelled ids would name a different line or none. Do not re-run
  labelled books until labels are carried across by position.** Levelling is only in predict_crnn.py;
  training on sloped crops needs the same step (done by hand for the test below).
- **Full reading round on Salantai** (10 Opus readers x 3 entries, blind, ~1.2M tokens): 585 lines ->
  200 image_checked (34%; 154 train, 28 validation, 18 test), 361 draft, 24 rejected (4%; the pilot
  on the old crops rejected 12%). About 6,000 tokens per checked line. Yield depends on the clerk
  (one hand: 4 of 47). Readers' notes: the previous entry's last line and month headings ("Ноябрь.",
  "тоже.") filed under the next entry (three readers); unmasked ink from the line above in some crops;
  a black fill rectangle in 0072_L2_godparents_02; small corrections written between lines. Outputs in
  data/salantai-1517-1-1/training/labels/round_2026-11-15b/ (not merged into annotations.json).
- Retraining with the 154 Salantai train lines (x3, levelled) beside the 2,936 lines: on the 46
  held-out Salantai lines (1,103 characters) see the figures in the message to Anna; candidate weights
  /mnt/ssd240gb/anna/samogitia-htr/models/crnn-ru-v4-candidate.pt (not adopted, not uploaded).
- **Lidar pilots** (outside this repository). Latvia, Taurene parish (the scene in
  /mnt/ssd240gb/brezgi-lidar is Latvian, around Brežģis): page http://localhost:8815/, files in
  /mnt/ssd240gb/anna/lidar-farmsteads/. Lithuania, a 6x6 km block south of Plungė (Luknėnai, Stalgas):
  ~/research/lidar-plunge/, images on http://localhost:8816/. Findings: traces survive
  under trees and are mostly erased in drained fields; the 1944 German air photograph is the real
  evidence of lost farmsteads; nothing ground-checked; lidar licence terms unread.
- **Labels merged, assembly fixed, crnn-ru-v4** (agent, evening of 2026-11-15). `pipeline/merge_single_reading.py`
  (book and round are required arguments; refuses ids not in that book): Salantai annotations.json has
  585 records (200 image_checked: 154 train / 28 validation / 18 test; 361 draft; 24 rejected).
  `assemble_drafts.py`: entry membership judged against the opening line itself (overlapping or
  sloped boxes used to leave the previous entry's last line in the next one), month headings between
  entries ("Ноябрь.", "тоже", "Мѣсяцъ") removed from the text and kept as `heading` / `heading_month`,
  looser detection of openings; `parse_entries.py` passes the headings on. Salantai: entries starting
  with their opening word, baptism 615 -> 658, parents 602 -> 617 of 714; 200 entries change text.
  Plungė 1827/1/24 1898–99 (in scratch): 218 of 813 change, 183 of them only a filler dash moved; no
  regression seen. The readers' "previous entry's tail" complaints came from sheets grouped by layout
  row, not from assembly. Tests: 22 pass (3 new). `train_crnn.py` levels sloped lines with
  predict_crnn's `level`; `final` takes --splits and --repeat BOOK=N.
- **crnn-ru-v4** (2,936 lines + 182 Salantai lines x3): Salantai test 1.4% (6 errors in 431 characters,
  18 lines) against 3.9% for v3, but the 485-line test set 4.2% against 3.9% (343 vs 317 errors; worse
  on five of seven books). So v3 stays the general model (and the one on Hugging Face); **v4 is used
  for Salantai only**. Salantai redrafted with v4, labels and the new assembly: 776 rows, of which
  62–74 are printed column-heading rows and about 29 are fragments (real entries nearer 665).
  parse_entries.py does not know this book's wording: father/mother 0 in every year, no baptism date
  or priest in 1858 (dates in digits). GPU was shared with another of Anna's jobs (little-guy-sim).
- **Parser for the older wording; heading rows and fragments** (agent, night of 2026-11-15). `parse_entries.py`
  now reads "… [father] и [mother] урожденной [maiden] [surname] законныхъ …" without a township,
  dates in digits, priests after "Ксендзомъ / онаго Кс."; priest and village values are trimmed of
  the introducing words and the parish. Old -> new on the same drafts, in memory (no Plungė file
  rewritten; no field lost a value anywhere): father/mother 1849–54 1 -> 1,146 of 1,515; 1854–57
  0 -> 629 of 790; 1867–74 0 -> 1,599 of 2,064; 1902–07 1,108 -> 1,374 of 2,117; priest 1902–07
  165 -> 1,844, 1896–1902 1,703 -> 2,535, 1886–90 968 -> 1,238. Read against the draft text, 40
  newly filled entries per book: 39, 39, 36, 38 of 40 fully right in the four older-wording books,
  35 and 32 of 40 in 1902–07 (fathers with patronymics are the weak spot).
  `assemble_drafts.py` drops printed column-heading rows at the top of a page side and, where a book
  has no side-column numbers, folds a fragment row into the entry above by text (flags what it keeps
  but doubts). **Salantai: 776 rows -> 677 entries** (75 heading rows dropped, 24 folded, 12 flagged);
  father 0 -> 588, baptism date 498 -> 609, priest 402 -> 635, birth date 410 -> 508. On
  1827/1/24 1898–99 the assembled text is unchanged; the text-only fold agrees with the numbered fold
  on 72 of 74 rows. Tests: 32 pass. The Plungė books' published entries files were NOT regenerated.
- **Opus translation pilot on Salantai** (6 translators x 40 entries, EN+LT, ~1.0M tokens, about 4,100 per
  entry against ~1,400 for Sonnet on the Plungė books): fluent, glossary followed, nothing invented;
  outputs in data/salantai-1517-1-1/processed/translations/pilot_2026-11-15/ (not merged, not on the
  site). Found: 239 of 240 entries have a doubtful name; the same priest is "Aleszewski [?]" in one chunk
  and "Chmielewski [?]" in the next; scan 11 has the godparents' text in the parents column; scans 24–25
  and 34 have entries split across page breaks and columns out of step; the first 14 entries are Nov–Dec
  1856 but labelled 1857; May baptisms with June/July births; glossary lacks Salantai's clergy, a
  village table, "-атъ" endings, "пополудни", "Администраторъ", a soldier on leave, several given names.
  The other 435 entries were not translated.
- **Neural field tagger** (agent; code and tables in pipeline/neural_parser/, RESULTS.md; models in
  /mnt/ssd240gb/anna/samogitia-htr/neural-parser/). Silver labels for 9,905 entries from the agents'
  names lists and the rule parser (measured 7.7% wrong on 704 labels, mostly span edges). A
  character-level tagger, leave-one-book-out, name fields, F1 within 2 characters against the agents'
  spans only: 85.9 / 90.8 / 93.6 / 91.5 / 88.0 on the five Plungė books against 67.0 / 76.1 / 76.7 /
  66.4 / 67.0 for the rules; XLM-R and rubert are within 0.6 of the character model. Side-column
  checks agree (family surname = margin: 32–60% tagger, 22–44% rules; birth day 63–74% against 54–65%).
  On Salantai and 1827/1/20, of 50 disagreeing entries read per book: tagger right 126 and 139 fields,
  rules right 12 and 8. No human gold; 46% of silver spans are rule-made. Parser bugs found, not
  fixed: "Мая" matched inside "родившаяся"; "волости" matched inside surnames like "Волонтетвъ".

## 2026-11-16/17 (Anna: start the Salantai fixes, wire in the tagger, push)
- **Eight Salantai scans whose two pages are not the same opening** (16, 25, 34, 79, 81, 86, 92, 112): the
  left page's baptisms and the right page's parents/godparents belong to different entries and the
  dates jump at the next scan; a leaf is missing between them (lost, or two leaves turned together
  when photographed; the folio numbers would tell). About 44 entries affected; flagged, not re-paired.
- `assemble_drafts.py`: a row whose "parents" cell is really the godparents column (scan 11: the
  right-page template was placed one column too far right; the real parents column was never cropped)
  is refiled and flagged; continuations at the top of a page side are folded into the last entry of
  the previous side; out-of-step page sides flagged; `assemble()` is a pure function. The same template
  fault is on plunge-1827-1-20 scan 4. Not re-laid-out (line ids). `infer_years.py`: a year word
  divided at the line end, "семаго", round years, and a previous year at the start of a book are read
  (Salantai: 14 entries of Nov–Dec 1856). **Salantai: 673 entries** (1856: 14, 1857: 142, 1858: 141,
  1859: 130, 1860: 66, 1861: 121, 1862: 59), 38 flagged. run_book.sh still drops years with fewer than
  20 rows (1856 was run by hand).
- `pipeline/check_months.py`: fits the baptism months as non-decreasing through the book, using the
  clerk's month headings; flags a month that breaks the order, a birth after the baptism, a birth month
  that is a misreading. Salantai: 73 entries flagged; plunge-1827-1-24 (crnn-ru-v1, in scratch): 99, with
  the known "Іюня for Іюля" of July 1897 caught (14 flags on scans 59–62).
- docs/LT_GLOSSARY.md section 11, Salantai: formulas, twelve priests with one fixed form each
  (Piotr Staszkowski ~201 entries; "Aleszewski" and "Chmielewski" are one man, "Kasper Chmielewski [?]"),
  12 villages settled against OpenStreetMap places within 15 km (data/gazetteer/
  osm_places_salantai_15km.json; 182 entries; modern names, an exception to "never restore", pending
  Anna's word), "-атъ/-ятъ" = misread "-ахъ/-яхъ", missing terms and given names (all "proposed, not
  reviewed by a native speaker").
- **Field tagger in the pipeline** (off by default: FIELD_TAGGER=1 for run_book.sh, `--tagger` for
  parse_entries.py; pipeline/neural_parser/apply.py, combine.py; weights models/field-tagger-v1). Per
  field: both agree -> `by: both`; rules empty or different -> the tagger's span if its confidence is
  at least 0.8 (0.5 for the family surname); township only where the rules find the wording in a
  fifth of a file's entries; rules decode dates. On the two held-out books the combination scores
  91.0 / 91.7 on name fields (tagger alone 90.8 / 91.6, rules 76.2 / 66.7). New fields maiden_name,
  family_surname, godfather, godmother, godmother_status; old fields and keys unchanged.
  Parser fixes on the way: "Мая" no longer found inside other words (1,062 birth months newly filled
  across seven books, 1,027 fitting their neighbours), "волости" no longer matched inside surnames,
  "Вол." variants, days kept beside an unreadable month, "восмаго", a digit standing before a month.
  A handful of correct May readings in badly garbled text are now empty. Read by the agent on 40
  Salantai entries: 464 of 480 fields right as delimited in the draft (village 35 of 40). Tests: 50.
  Salantai re-parsed with the tagger on. Plungė entries files not regenerated.

## 2026-11-19 (Anna: regenerate the Plungė entries; Salantai margin columns)
- **Plungė entries re-parsed** with the current rules and the field tagger, from the drafts the published
  books are built on (1886–90 plunge-v3 incl. 1888, 1827/1/18 v6, /20 v7, /22 v6, /24 v4, /25 v6). Re-parse
  only: no re-assembly, same rows and the same text in all 10,753 entries, tagger spans stale 0
  (new files processed/tagger_spans_*). Old -> new filled: father 1,926 -> 9,824; mother 1,926 -> 10,378;
  birth date 1,680 -> 8,569; priest 4,687 -> 10,458; village 7,585 -> 9,916; baptism date 8,620 -> 9,113.
  Emptied: 47 baptism dates (the ones looked at were a "May" guessed out of garbled text) and 17 townships
  that were parents' names. surnames.json re-run (it was reproducible from the old files; "agree" 470 ->
  2,999 of the six books). Site data rebuilt without images for all six books; translations untouched.
 
- **Salantai margin strips.** `side_strips.py` SIDE_MODE=compact: one rotation (SIDE_ROT) and the upright
  strip side by side, two entries per sheet at about 1100 x 1500 px (the "wide" sheets were 1100 x 8000
  and reached a reader shrunk four times). Two faults fixed for the two-page form: the strip's right
  edge is the row's baptism cell (counting rules stopped short of the number columns on 38 of 124
  pages), and the strip runs 230 px past the row (surnames written downwards overrun into the next
  row). Columns here: surname, No., count of boys, count of girls, birth day, baptism day.
- **Pilot, one Sonnet and one Opus reader, the same 24 entries, blind** (on the sheets before the two
  fixes: 6 strips empty, 1 cut): 73k and 89k tokens. On the 17 whole strips every number and the sex are
  the same in both; the surname has the same letters in 12, differs by one letter in 5. Scans 25 and 86
  (mismatched openings) show a margin family different from the draft's, as expected.
- **Salantai margin columns read** (Anna approved: Sonnet for all, Opus second look where the parents
  column does not confirm). Sonnet, 17 readers x 40 entries, blind, ~1.56M tokens: 673 entries, 670
  surnames, 668 numbers. Opus, 10 readers, ~1.2M tokens, blind to the first reading, on 374 entries
  (357 whose surname did not agree with the parents column, 17 with a crop remark) recut longer and
  wider (SIDE_OVERRUN=420; sheets in /mnt/ssd240gb/anna/samogitia-htr/work/salantai-side2): the two
  readings have the same letters in 150, differ in 224 (by one or two letters in most). Where they
  differ and the parents column can tell, Opus is the closer 66 times, Sonnet 15, neither clearly 86.
  `pipeline/merge_second_reading.py` settles each surname between the two readings and the parents
  column (`margin_by`: both / second / first; the other reading kept as `margin_alt`).
  `reconcile_surnames.py` now takes the tagger's family_surname where there is one (Plungė "agree"
  2,999 -> 3,995 of 10,753). Salantai: parents column agrees with the margin 365; two readings agree
  but the parents column does not 138; one or disputed reading 170. Sex known for 665, baptism day 663.
  13 later notes, among them a consistory correction of a surname (1876) and four Lithuanian marriage
  notes of 1921–1923. Raw chunks, prompt and the first reading are in
  processed/side_reading_2026-11-19/. Not yet done: translations, site, Hugging Face.
- Found by the readers (processed/side_reading_2026-11-19/row_checks.json): rows that are not entries
  (only the tail of the previous surname, no numbers) or that share an entry number with their
  neighbour, worst on scan 34; entry 33 of 1862 (scan 122) has no row of its own; on scan 125 the
  baptism-day column is outside the strip (page layout). Birth and baptism day are the same number in
  94% of entries, as the clerk wrote them; the margin's birth day equals the day parsed from the text
  in 437 of 549, the baptism day in 594 of 622, the sex in 599 of 635.
- **Repairs to the Salantai margin readings** (Anna: "let's repair stuff"; processed/side_reading_2026-11-19/
  repairs.json, each row keeps `before_repair` and `repaired`). Looking at the whole left pages with the
  row boundaries drawn: on scans 102, 121 and 122 the layout has a false rule inside an entry and misses
  the true one, so a strip started below its entry's number line and showed the next entry; on scans
  29, 51 and 53 a reader had taken the figures of the entry below. Corrected from the page image:
  0029_L3 = 166, 0051_L3 = 186, 0053_L3 = 200, 0121_L5 = 24, 0122_L5 = 30 (the parents column confirms
  the surname), 0102_L4 takes the reading filed under the empty row 0102_L3. 0121_L2 is the end of
  entry 22, which begins at the foot of scan 120 where no row was cut (number inferred, text not
  joined). Rows with no text marked `not_an_entry` (0102_L3, 0034_L3). On the scans whose pages are
  from different openings, rows with text only on the right page no longer carry the left strip's
  reading (`right_page_only`, the reading kept under `strip_shows`). After this no entry number repeats
  or is skipped; the numbers restart at 4 and 5 after scans 79 and 92 (a leaf missing, as suspected).
  **Do not re-run assemble_drafts.py on this book as run_book.sh does: it gives 679 entries, not the
  committed 673 (the committed drafts came from a different invocation); I overwrote the drafts that
  way on 2026-11-19 and restored them from git.** The layout rules on scans 102, 121, 122 are not fixed.
- **The "mismatched" Salantai scans are seams where runs of leaves are missing, not single lost leaves.**
  Entry numbers on the left page of each seam scan and of the scan after it: 16: 55 -> 89; 25: 141 -> 152;
  34: 180 -> 64 (next year); 79: 129 -> 4 (next year); 81: 13 -> 78; 86: 102 -> 143; 92: 172 -> 5 (next
  year); 112: 105 -> 147. Some 250 or more entries of 1856–1862 are not in the 128 scans (the archive
  record lists 128 pages and all were downloaded). So the halves on a seam scan have no partner in this
  file: they can be split into honest half-entries, not re-paired. Not checked: whether the missing
  leaves are in another file (1517/1/2 onwards, years not yet read) or in the consistory's copy.
- Translation started in the background: 3 Opus translators on the first 120 of 671 entries
  (processed/translations/round_2026-11-19/: chunks with the margin reading, its support and warnings;
  INSTRUCTIONS.md updated for glossary section 11).
- **Where the missing Salantai leaves are not.** The archive records give the other Salantai files as
  1862–1872 (1517/1/2), 1872–80, 1880–86, 1886–93, 1893–98, 1898–1902, 1902–08, 1908–14: none overlaps
  1856–1862, so there is no second copy among the downloaded files. The pencilled folio numbers on the
  right-hand pages jump at the seams: scan 15 is folio 14 and scan 16 folio 21 (33 entries missing);
  scan 24 folio 29, scan 25 folio 32 (10 entries); scan 33 folio 40, scan 34 folio 57; scan 80 folio
  117, scan 81 folio 131. So the leaves were in the book when it was foliated and are counted in its
  foliation, but are not among the scans (about 5.5 entries per missing leaf, as on the leaves present).
  Not looked at: the other four seams' folios, the last folio number, FamilySearch's film of the fond,
  the consistory's duplicate.
- Search for another copy of Salantai 1856–1862 (2026-11-19): epaveldas publishes exactly the 128 images
  we have for 1517/1/1 (the record's own resource list); gen.wooyd.org's source list, Genmetrika's
  births page and the FamilySearch wiki name no second copy; FamilySearch's catalogue needs a login and
  was not searched; an epaveldas search across all holders timed out and then returned HTTP errors
  (not retried). One unfollowed lead: gen.wooyd.org lists Salantai among parishes in the Vilnius
  University Library collection on epaveldas (inventory in a linked spreadsheet, not opened).
- Translator 001 (40 entries, 178k tokens): notes that English surname and village forms are not fixed by
  the instructions (each translator chooses), that "-tis" surnames need "-čio" in the Lithuanian
  genitive, that 0007_L5 counts as "confirmed" although margin and parents column differ in the first
  letter (Тенюшіовъ / Бенюшіовъ), and that 0011_L1–L3 have empty parents columns (scan 11's known
  template fault) without a warning.
- Translators 002 and 003 back (185k tokens each; 120 entries translated in all, out_001–003, not merged).
  `reconcile_surnames.py`: a margin and a parents-column surname that differ in the first letter no
  longer count as agreeing (the Бенюшіовъ family was read Тенюшіовъ and Сенюшіовъ in the margin and
  passed as confirmed). Open before the other 551 entries: one rule for English surname and village
  forms; "-tis" -> "-čio" in the glossary; whether settled villages (11.3) keep modern names.
- **Salantai translated, EN + LT** (Anna agreed the three rules: one English rule for surnames and villages,
  modern names for the settled villages of 11.3, "-čio/-džio" spelled out in 7.2). 17 Opus translators
  x 40 entries, about 3.3M tokens (about 4,900 per entry, glossary reading included): 671 entries, every
  chunk parses with its rows in order and no Cyrillic in the translations; combined in
  processed/translations/translations_v4_salantai1.json (not on the site, not on Hugging Face). 658 of
  671 entries carry at least one [?], mostly bare stems from -овъ genitive plurals and garbled
  godparents. Chunks 001–003 were made before the English rule.
  To settle before publishing (from the translators' reports): English form of villages outside the
  settled table (as drafted, or Russian nominative plural: translators differ); Іо- as "Io-" (7.1) or
  "Jo-" (4.4); one garbled given name read Іервій / Дервій / Зервій (one translator: Jerzy [?]);
  "итоговъ Прихода" after "въ мѣстечкѣ Салантахъ"; "Губернскій Секретарь"; given names missing from
  the glossary (Саломея, Дорота, Кунигунда, Каролъ ...); margin surnames the translators think worse
  than the parents column (0090_L5, 0091_L3, 0098_L3, 0054_L3, 0057_L2, 0058_L4, 0101_L3, 0116_L2,
  0121_L9, 0041_L2, 0037_L7, 0040_L6); 0056_L3's margin holds the mother's maiden name; 0054_L1 is
  December 1858 (no. 205), filed under 1859; probable unmarked twins 0049_L7/L8, 0039_L5/L6, 0040_L2/L3;
  the bishop (Maciej Wołonczewski) baptises in 0085_L5. Scan 111 checked against the page: the margin
  rows are right, the parents column there is only garbled.
- **Salantai 1856–1862 on the site** (2026-11-19, late). New parish in site/library.json
  (names in four languages as Anna gave them) and a book folder named as the Rietavas ones are,
  `site/salantai-1856-1862` (not `book-…`): .gitignore has the matching rules, and
  `make_pages_webp.py site/salantai-1856-1862` / `make_thumbs.py salantai-1856-1862` need the folder named
  (their default is `site/book*`). 128 spreads, 670 entries placed (671 in the index: 0051_L6b, a split
  row, has no cells), EN + LT. `build_book.py`: a row flagged `not_an_entry` in side_columns.json is left
  out of spreads and index (0034_L3, 0102_L3); a `right_page_only` row gets no margin cell; Lithuanian
  is taken when the parents cell has it although the baptism cell is empty (the five right-page-only
  rows). The six Plungė books were rebuilt before and after these changes (surnames.json had changed):
  same counts, and the same bytes before and after. Page images: 256 WebP, 36 MB, in
  brezgis/samogita-records under pages/salantai-1517-1-1/, card updated; the book has "start": true.
  Seen in the browser: entry over both pages with margin and bar, Lithuanian, seam scans 34 and 86,
  the menu with three parishes, search in Salantai, images from Hugging Face (`?pages=hf`).
  Not right: translated column headings on only 15 of 128 spreads (the layout's column list on the left
  pages starts with false rules at x=1 and often ends at the baptism column); on a right-page-only row
  (0034_L2) an empty leaf covers the left page's baptism cell of another entry; the cover cloth and
  ribbon in library.json (1057426455, ukrinai) repeat a Rietavas book's cloth, all fourteen being taken.
  Rebuild after the translations change:
  `SAMOGITIA_BOOK=data/salantai-1517-1-1 BOOK_OUT=site/salantai-1856-1862 BOOK_MODEL=crnn-ru-v4 BOOK_YEARS=1856-1862 BOOK_TRANSLATIONS=translations/translations_v4_salantai1.json nice .venv/bin/python -I site/book/build_book.py && python3 site/make_library.py`
  Also seen: on the seam scans only the five `right_page_only` rows are treated as halves; every other
  row there is shown and indexed as one entry made of two (0086_L3: Józef baptised July 1860 beside
  "Daughter of … born September 1860"; 0034_L4 found in search as "Kazimierz Romanovskii … Daughter of").
  The empty leaf is on all five right-page-only rows (0025_L2, 0034_L2, 0034_L5, 0034_L7, 0081_L6). The
  Russian margin cell gives no sex (sex_letter is empty in all 673 rows). All six Plungė books open in
  headless Firefox; an address with `#s=20` and no `pick` opens on another scan in every book (app.js
  untouched, not looked into).
- **Plungė rows missing from the drafts** (2026-11-20). Anna found the first baptism of
  January 1906 (book 1827/1/25, row 0202_L2) on the page but not on the site. Its text was in the
  plunge-v6 draft after all, as pseudo-row 0202_L1b (made because row L2 starts with the end of the
  previous entry and the heading "1906 годъ Январь"), and `build_book.py` places only rows that have
  cells in line_proposals, which pseudo-rows never have. Re-keyed 0202_L1b to 0202_L2 in
  year_draft_1906_plunge-v6.json/.csv and the translations file (field `restored` in the draft, `revised`
  in the translation; parents and godparents re-translated from the page: Augustin, son of Augustin, and
  Zenaida née Kiauleikis, Srebalis [?], born 29 Dec 1905, Stalgai [?]). Fields and surnames regenerated;
  every other 1906 entry unchanged. Book 25: 2050 entries placed (was 2049), 2101 in the index.
  The other 140 candidates in lost_rows_candidates.json: none is missing text. The top of every row was
  looked at on the page; where the text went was found by matching names and the child's name against
  the published rows of the same page side, about 45 of those matches read by eye. 102 are entries with
  their own number whose text sits inside the record above; mostly that record holds two to four entries
  (the translations already render them all), but some (0178_L2, 0191_R2, 0215_R2 in book 25) hold only
  the tail of their own entry and the whole of the next, so that entry shows one row too high; where their
  own opening lines went was not traced. 38 are rows that start in the middle of an entry already
  published above. Decisions per row: /mnt/ssd240gb/anna/samogitia-htr/work/lost_rows_decisions.json.
  Not fixed: the same pseudo-row problem hides 187 more entries that are in the drafts and the index but
  on no spread (book 18: 39, 20: 10, 22: 12, 24: 99, 25: 27), among them 0017_L2b in book 18, which holds
  entries 118 and 119 together. 0202_L1 (No. 406, 31 Dec 1905) is filed as 1906-12-31; 0014_L4 in book 20
  (1854) holds the heading and entry No. 1 of 1855.
- **Salantai translations: consistency and faults pass** (2026-11-19/20). The 17 translators'
  outputs (translations_v4_salantai1.json, 671 entries; copy before the pass beside it as
  `.before_consistency.json`) brought to one set of forms: 284 entries changed. English family and men's
  surnames now take the Lithuanian base (90 forms, mostly chunks 1–3: Ventskus → Venckus, Voionchiov →
  Voionč [?], plus [?] on 19 bare stems); Іо-/Іа-/Іу- surnames are Jo-/Ja-/Ju- in Lithuanian (56
  replacements, 22 entries) and stay Io-/Ia-/Iu- in English (rule in glossary 7.1, my decision, flagged
  for Anna); 119 English village forms follow the rule now in INSTRUCTIONS.md (table rows take the row's
  one form, others the nominative plural only for a plain -ахъ/-яхъ). The garbled name Іервій / Дервій /
  Зервій / Сервій / Беррій / Геррій is one word on six page images (Іержвій with ж in 1857, Іервій
  later) and five of the nine children so named were baptised 7–23 April (St George's day): taken as
  Jerzy / Jurgis [?] in 21 entries, a judgement; Два = Эва (Ewa / Ieva [?]); Лонъ = Леонъ. "итоговъ
  Прихода" = "of the same parish" without [?] (0086_L3 image). Fourteen given names and two terms added
  to glossary 11.4/11.5 (now with an English column). Priests were already uniform.
  Data: 0054_L1 moved to the end of the 1858 entries/year-draft files (register_year 1858, dates
  1858-12-21; tagger_spans_1859, month_check and queue_years still list it under 1859). 0056_L3: the
  margin holds the mother's maiden name; side_columns now has margin_surname Рафаловъ (uncertain) and the
  reading in margin_maiden_name. Margins of 16 rows looked at on the page with the parents column: 11
  re-read (repairs.json now 21 items; three of them, 0037_L7, 0040_L6, 0054_L3, rest on the parents
  column and stay uncertain), 5 left as they were (0057_L2 т/л, 0058_L4, 0101_L3 Ю/О, 0111_L2, and
  0111_L3 С/Б, where the parents column turns out to repeat the margin word, not Осталисовъ). surnames.json regenerated: agree 336, margin 187, margin_only 99, conflict 45, draft_only 4,
  none 2. All readings from the images are mine and unverified.
- **Every drafted entry placed on its spread** (2026-11-20). `build_book.py` left out any
  entry without line cells of its own: the pseudo-rows (`0202_L1b` etc., made when assembly splits one
  layout row) and real rows missing a column (mostly pages where the layout found no godparents rule).
  New `derive_geometry()`: a pseudo-row is cut out of its parent's lines (its own and those of folded
  layout rows below it) at its own opening line (focal_y[0] + 8, from the year draft), with the parent's
  x extents; the parent's cells are cut to end there; with no opening line of its own the band would be
  split evenly (never needed). A real row missing a column takes its x from the same column on that page
  side, else from the book's usual column offsets. Such entries carry `"placed": "split" | "split-parent"
  | "derived"` in the spread JSON, and `sideFrom` when a folded row's margin reading is theirs (10).
  Placed / index now: 1886–1890 1701/1701 (was 1662), 1849–1854 1515/1515 (1475), 1854–1857 790/790
  (780), 1867–1874 2064/2064 (2052), 1896–1902 2582/2582 (2475), 1902–1907 2101/2101 (2050). Checked
  against builds made just before with hashes: index.js identical in all six books; only spreads holding
  derived rows differ (192 of 1368), and in them only by added entries and parents cut short (no other key
  changed, no box grew); data.js only by those spreads' counts and month ranges. Every split entry's box
  starts within 40 px of its opening line. Two-page forms need nothing special: the right-page cells are
  cut at the left-page opening and the two bands agree to about 1% (book 20, eight spreads). Salantai
  0051_L6b places too (dry run into the scratchpad; site/salantai-1856-1862 not rebuilt). Seen in Chrome
  on the private display: 0202_L2, 0004_R1b and 0004_R1c (book 24: Nos. 87 and 88 framed exactly),
  0017_L2b (book 18: both 118 and 119 under one leaf, as published), 0004_R1 in book 25 (godparents
  column guessed at the cut page edge; its margin box overlaps the baptism leaf, as the layout there has
  no margin rule).
  Year of December entries filed at the head of the next year: register_year was taken from the page;
  corrected in the record (and fields regenerated) for 0202_L1 in book 25 (No. 406, 31 Dec 1905), 0068_L1
  in book 18 (No. 263, 31 Dec 1850), 0080_L1 in book 22 (No. 276, 26 Dec 1869), each checked on the page.
  0202_L1's birth date stays wrong (1905-01-01: the "1 Январь" the parser read is the heading). Book 20's
  0014_L4 is right as an 1854 record; the 1855 No. 1 inside it has no date of its own on the site.
  Records holding two or more entries (153; 0017_L2b among them) are listed for later splitting in
  /mnt/ssd240gb/anna/samogitia-htr/work/multi_entry_records.json.

## 2026-11-20, evening (Anna: clear the old preview servers; "do the still open stuff right now")
(Everything logged above as "not committed" went into commits 48ab2887 and 17ef4181 and was pushed.)
- **Preview servers.** 44 leftover servers on north's Tailscale address stopped (all projects, started between
  19 Sep and 19 Nov; list in the session scratchpad only). Among them four that were not plain static
  servers: `~/research/solu-audit` viewer (port 8983), `~/projects/recursite` engine (8092), `~/projects/dsi`
  relay (8740), `~/projects/nano` (8700); each restarts with the command in its own file header. Left
  running: the seven systemd user services (elsewhere, godel-quotes, lava-hash, lenia-jar,
  little-critter-people, phonetics-atlas, torii-time) and the three servers of the town-walk / school
  sessions (5190, 5196, 5197; a Claude session was taking screenshots through 5190 at the time).
- **Records holding several entries cut into entries** (`pipeline/split_entries.py`, after assembly, no
  re-assembly; the six Plungė books). For each record the lines that make up its text are found again
  (letters and digits compared; all 10,319 records of the year files matched), entry openings are looked
  for among the baptism lines after the first ("Тысяча ..." read loosely, or the first line of text under
  a closing formula "... обрядами Таинства" when another "окрещенъ" follows; an opening with fewer than
  five lines under it stays where it is), and the three columns are cut there, parents and godparents at
  their own opening line within 150 px, else at the same height. Lines before the first opening that do
  not open with a year are the end of the entry above: they are moved onto that entry when it is on the
  same page side and its baptism is unfinished (`tail_from` / `tail_to`), otherwise left (95 rows, mostly
  first rows of a side, listed under `tail_then_entry` in each report). New pseudo-rows take the next free
  letter of their layout row, `split_from`, `split_of`, and `focal_y` 8 px above their opening line.
  Result: 1886–1890 (years 1886, 1887, 1889, 1890; 1888 not touched) 5 new entries, 4 endings moved;
  1849–1854 91 and 37; 1854–1857 7 and 7; 1867–1874 16 and 2; 1896–1902 32 and 11; 1902–1907 22 and 30:
  173 new entries, 91 endings moved, 491 records touched. Checked per book: every other record is
  identical to the committed one, the text of all records together has the same characters as before,
  and a second run changes nothing. Against yesterday's list of 153 (multi_entry_records.json): 152 are
  handled, all but 6 with the listed number of entries (the 6 count a moved ending differently);
  0043_R4 of 1827/1/18 is left whole (columns mislaid on that scan, not an entry). Ten cuts were set by
  hand from the line texts where the opening was unreadable (`processed/split_decisions.json` in books 18,
  22, 24). Reports: `processed/split_report_2026-11-20.json` in each book. Not looked at on the page: the
  cuts themselves, except the pages named below.
  Fields: tagger spans and fields regenerated for the touched years; `pipeline/keep_untouched.py` then puts
  back the committed fields of every unchanged row (the tagger's confidences differ in the fourth decimal
  between a GPU and a CPU run, which had rewritten 900 unchanged entries in one book). surnames.json re-run.
- **Page geometry** (`site/book/build_book.py`, `derive_geometry`): a layout row folded into the entry above
  now belongs to that entry's box (`"placed": "folded"`; before, the box ended with the entry's first
  layout row); the parent of pseudo-rows ends with its own last line (it could only be cut short, now it
  can also reach over folded rows); an entry whose first lines went to the entry above starts at its own
  first line, and the entry above reaches down over them (`own_from`, `tail_lines` in the drafts). Seen on
  the page images with the boxes drawn: 1827/1/25 scans 226 L (Nos. 180–184) and 5 L (No. 250 and 251
  now two entries), 1827/1/18 scans 17 L (Nos. 116–120, each its own box) and 169 R (Nos. 6–12). No pair
  of baptism boxes on a page side overlaps by more than a quarter in any of the seven books, before or
  after. Not checked: boxes that grew over a folded row whose last line box is very tall (0226_L6 runs
  to the foot of the page).
- **Translations of the cut records** (`pipeline/split_translations.py`). A record whose every column in
  every language falls into as many marked pieces as it was cut into ("(1) … (2) …", "First: … Second: …",
  one sentence opening per entry) is cut mechanically: 159 entries from 72 records (EN, LT, and PL in
  1827/1/18; `split_of`, `split_note`; `names` shared out by which text uses them; remarks about "two
  entries in one row" dropped from the issues). The other 304 entries (parts of records translated
  without markers, entries that received an ending, rows that lost one) were given to 10 Opus translators
  with the earlier translations of the rows they came from (`processed/translations/round_2026-11-20/` in
  each book, instructions in the 1827/1/18 one). 1827/1/20 has no translations. Copies of the files
  before: `*.before_split.json`.
- **Salantai seam scans** (`pipeline/split_seam_halves.py`, `processed/seam_scans.json`: 16, 25, 34, 79, 81,
  86, 92, 112). The 40 rows there that joined a baptism to the parents and godparents of another child
  are two records now: the row keeps the baptism and the margin (`half`: left), "<row>r" holds the
  parents and godparents (`half`: right, `half_of`). The five rows with text on the right page only are
  marked the same way. Translations cut column by column (they were translated column by column), with a
  first sentence in the issues saying which page is missing; copy before: `*.before_halves.json`. The
  site places a half-entry on its own page only (no empty leaf on the facing page; seen in Chrome:
  0086_L3r). 711 entries (was 671). surnames.json: conflict 45 -> 16.
- **Small ones.** 0202_L1 of 1827/1/25 (No. 406, 31 Dec 1905): the heading "1906 годъ Январь" had been read
  into the ends of its baptism and parents columns; moved into `heading` by hand, the birth date
  1905-01-01 is gone (none now). Margin sex in Russian: where the form has no М/Ж letter (Salantai's
  count columns) the page now says "муж. пола" / "жен. пола" from the column filled (665 rows). An
  address with `#s=` and no `pick` opening on another scan is what app.js is written to do (the comment
  above `randomScan`: a bare `#s=` is only where the last visit left off, every load riffles to a random
  spread); left as it is.

- **Translation round back and merged** (10 Opus translators, about 2.1M tokens, 6 to 22 minutes each): all
  304 entries, every file parses with its rows in order; no record is reported as still holding two
  entries. Merged with `split_translations.py merge` (`translated_by`, `split_note`). All seven books
  rebuilt: 1886–1890 1706 entries, 1849–1854 1606, 1854–1857 797, 1867–1874 2080, 1896–1902 2614,
  1902–1907 2123, Salantai 711; every entry placed; no English column still opens with "(1)". Entries
  without a translation are the ones that had none before (1827/1/18: 14, /22: 2, /25: 42). 50 tests pass.
  Nothing committed, nothing pushed.
- **Open after the round** (from the translators' reports; not acted on):
  - Two of my cuts split ONE entry in two: 0040_R3 / 0040_R3b and 0100_L4 / 0100_L4b in 1827/1/18 (the
    first part holds only the opening lines; the closing-formula rule fired on a short first part). To be
    re-joined (a `skip` or `cuts` line in split_decisions.json needs the drafts restored first).
  - Words still on the wrong side of a cut, quoted in the issues of both entries: 1827/1/18 0008_L5/L6,
    0081_R1/R3, 0084_R1/R2, 0076_R4, 0085_L4 (ending probably at the head of the next row, not joined);
    1827/1/25 0242_R3/R4, 0215_R1/R2, 0237_L1/L2; 1827/1/24 0180_R2/R3, 0288_R4/R4b, 0075_L1/L1b.
  - 1827/1/24 rows 0017_R2 and 0032_R4 (five entries): each line was cut in the middle, the end of one
    column's line opening the next column; 1827/1/25 0230_L2/L3/L5/L6: each line split across all three
    columns. Line segmentation faults, read around by the translators.
  - 0003_L1 of 1827/1/22 is a piece of the page heading, not an entry. 0147_R1 / 0147_R1b of 1827/1/25
    may be one entry written twice.
  - English forms differ from the rest of each book in the re-translated entries: Polish given names
    (Jan, Wincenty) where earlier rows have Iwan, Vikenty; priests in the glossary's fixed forms where
    1827/1/24 and /25 had several spellings; Я-/Ю- surnames as J- in two chunks and Ia-/Iu- in others.
    A consistency pass like Salantai's would settle it.
  - Glossary: the parish priest of January 1854 (Jerzy [?] Semenowicz [?]) and Žemaitis [?] (1902) are
    not in section 5; Maciej, Cyprian are not in the name tables; the Polish glossary has no rule for Іо-.
  - Margin readings on rows cut in two still sit with the first entry; the translators say which entry
    each fits (their issues), side_columns.json is unchanged.

## 2026-12-08 (Anna, at a conference: finish the Plungė translations, start Rietavas; at most 5 Opus agents, codex allowed)

- **1827/1/20 (1854–1857) translation started.** 791 entries with text, 20 chunks of 40
  (`processed/translations/round_2026-12-08/`, INSTRUCTIONS.md and EXAMPLES_book18.json there). English
  and Lithuanian, no Polish. Opus translators, two chunks each, five at a time.
- **Rietavas 1828/1/7 (1877–1882)** re-run through the current pipeline (line cropping as reworked for
  Salantai, crnn-ru-v3, field tagger). The v7 drafts, labels and layout of before are copied to
  /mnt/ssd240gb/anna/samogitia-htr/backups/rietavas-1828-1-7_2026-12-08.
- **Why Rietavas 1828/1/7 read badly: its text columns are narrower than 500 px.** `segment_lines.py` took
  the three text cells from the layout only when two columns were wider than 500 px, and otherwise from
  fixed fractions of the page; this form's cells are about 430, 480 and 320 px, so the right-hand cells
  were cut through the middle of the baptism and parents columns (the readers of November said so in
  their notes: "crop runs across the column rule"). New `text_spans()`: the run of three neighbouring
  columns, each at least 15% of the ruled width (194 of 207 left sides, 200 of 207 right sides here; the
  rest still use the fractions). Re-run with crnn-ru-v3 and the tagger: 1,214 entries (v7 draft: 1,340
  rows with broken right pages; first re-run without the fix: 874), left 612 / right 602.
  Filled fields 1877–1880: dates and names in 85–100% of entries; 1881 and 1882 are a different, hard
  hand (dates in about half): that is where labels would pay.
- **Old labels of 1828/1/7 retired where the line moved.** annotations.json was keyed by line id; after the
  re-cut the ids name other boxes (22 of 29 lines of 0073_R1 were "rejected" by stale entries). Kept only
  entries whose new box overlaps the old one by IoU >= 0.85: 160 of 854 (63 image_checked, 95 draft, 2
  rejected). Before: `training/annotations.before_recut-2026-12-08.json`. The 137 checked texts that lost
  their line are still in that file and could be matched to new lines by position.
- Rietavas 1828/1/2, 3, 6, 8, 10, 15 and 12 being drafted the same way (12 backed up first). pytest is in
  neither .venv nor .venv-htr; tests not run today.
- **1827/1/20 translated and on the reading page.** 10 Opus translators (two chunks each, five at a
  time, 13–16 minutes and 210–230k tokens each, about 2.2M in all): 791 of 791 entries, EN + LT, every
  file with its rows in order and no Cyrillic in the translated columns. Merged by hand into
  `processed/translations/translations_v7_book20.json` (`source_text`, `translated_by`; chunk inputs
  copied to sources/). Priests in one form each across the book: Tukowski 329, Dulewicz 374, Szyłejko 61,
  Stefanowicz 20; the unlisted parish priest made uniform as "Jerzy [?] Semenowicz [?]" (28 places; 0057_L3 was
  "Hieronim Sesenowicz [?]"). Site rebuilt (`BOOK_MODEL=plunge-v7 BOOK_TRANSLATIONS=translations/translations_v7_book20.json`):
  150 spreads, 797 entries placed. Not committed, not pushed.
- **From the translators' reports (not acted on):**
  - Draft faults: scan 4 (0004_L1–L7) has godparents' sentences in the parents column and an empty
    godparents column; 0141_L7, 0147_L5, 0147_L7 still hold two or three entries; margins shifted
    against the rows on scans 28–29, 99 and 133; 0057_L1–L4 in another hand, nearly unread; 0041_L2 /
    0041_L4 same parents and godparents (two children or one entry twice).
  - The recognizer reads Туковскимъ as "Жуковскимъ" almost everywhere, Іюля as "Іюнья" (June in runs
    of July entries: 0089–0093, 0141–0144), and many birth years impossibly (1835, 1865, 11855). The
    translations keep what the draft says, with [?] and a note. A date check against the neighbouring
    entries would settle most of them.
  - Later visitation notes run into entries: 0051_L3/L4 (1875, a Kuliai priest), 0098_L3/L4 (dean's
    visitation, 10 Sep 1856), 0147_L9.
  - Glossary: the parish priest Semenowicz (baptises Feb 1855, godfather several times) is not in
    section 5; given names not in the tables: Cyprian, Hipolit, Karol, Kordula, Leokadia, Izabela,
    Krystyna, Inocenta, Dionizy, Łucja, Marcelin, Placyda; "Пронимъ" three times, probably Іеронимъ; the
    other parish "Кунѣвскаго / Кулѣвскаго" (Kuliai?) is written several ways.
  - EXAMPLES_book18.json (finished 1849–1854 entries) has "Szyleiko" in English where the glossary
    fixes Szyłejko: the 1849–1854 English has that inconsistency.
- **Rietavas reading round started** (5 Opus readers, 3 whole entries each, 425 lines of 1828/1/7 spread
  over the book: 11 train / 2 validation / 2 test entries; `training/labels/round_2026-12-08/`). Blind,
  single reader, as on Salantai. Purpose: lines of the Rietavas hands for a recognizer that reads this
  parish (crnn-ru-v3 on the hand of 1881–1882 gives dates in half the entries), before any translation.
- **Reading round back** (5 Opus readers, 97–161k tokens each, about 600k in all, 4–8 minutes): 425 lines,
  198 image_checked (47%; Salantai's round gave 29%), 219 draft, 8 rejected (blank strips, one crop with
  an interlinear correction). Merged with `merge_single_reading.py`. The earlier labels of this book are
  all out of annotations.json now: the 160 kept by box overlap failed the image checksum (the crop
  pixels changed), so only this round's 425 records are in (139 train / 32 validation / 27 test checked).
  Readers: the upright hands of 1877–1880 read well; the fast slanted hand of 1881–1882 (0177_R1,
  0196_L3, 0159_R3) could not be read reliably even at 3–4x zoom, names there are guesses. Priests seen:
  Иванъ Петронайтисъ (written Петрайтисомъ in 1877?), Іосифъ Добкевичъ (1878), Иванъ Кетурак[ис?] (1881);
  godparents of 0054_L3: Князь Михаилъ Огинскій and his wife.
- crnn-ru-v3 on the new Rietavas lines: validation 7.5% CER (32 lines), test 7.5% (27 lines).
  Candidate crnn-ru-v5-candidate training (all books' train+validation, Rietavas x3, Salantai x3).
- Rietavas 1828/1/2 (1855–1860) drafted with v3: 1,293 entries, dates and names parsed in 85–95%, the
  priest in almost none after 1855 (wording the parser does not know).
- **crnn-ru-v5** (the candidate, adopted; models/crnn-ru-v5): 490 test lines of eight books 3.69% CER
  (309 errors in 8,382 characters, 310 exact) against 3.85% for v3 (323, 307). Rietavas 7.5% -> 4.9%,
  Salantai 3.9% -> 2.3%, Plungė books within +-0.9 points (1867–1874 4.8% -> 5.7%, 1849–1854 6.1% -> 5.6%).
  `pipeline/redraft_book.sh` (new): redraft a laid-out book with another recognizer. Rietavas 1828/1/7
  redrafted with v5: 1,212 entries; baptism date parsed in 1881: 147 of 248 (v3: 118 of 250).
- **Hugging Face upload of v5 NOT done:** the upload was refused by the session's permission check.
  The folder is ready (card updated, weights copied): /mnt/ssd240gb/anna/samogitia-htr/hf-model.
- **LT_GLOSSARY section 12 (Rietavas 1828/1/7)** written from the v5 drafts and the readers' lines:
  formula, clergy (Józef Dobkiewicz, Jan Petronaitis, Antoni Zawkiewicz [?], Jan Keturakis [?]),
  townships (Labardžių, Andriejavo, Žarėnų: the clerk's Ж is drafted as Ф), 13 villages with fixed forms.
  Unreviewed; village forms from general knowledge, no gazetteer for Rietavas yet.
- **Rietavas translation pilot started:** 1,212 entries in 34 chunks of 36
  (`data/rietavas-1828-1-7/processed/translations/round_2026-12-08/`); chunks 1–10 (360 entries: 1877 and
  most of 1878) with 5 Opus translators, EN + LT. The margin column of this book has not been read.
- **Rietavas pilot back** (5 Opus translators, 199–221k tokens each, about 1.04M, 13–15 minutes): 360 of
  360 entries (1877 and 1878 to early January 1879), every file in order. Merged into
  `data/rietavas-1828-1-7/processed/translations/translations_v5_rietavas7.json`.
  - The parish priest is Антонъ Зовкѣвичъ, not a vicar: every translator reported "мѣстнымъ
    Настоятелемъ" with him (73 mentions). Surname looked up on the crops (0015_R2_baptism_09/10,
    0038_R2_godparents_03–05): "Зовкѣ-вичемъ", "Зовкѣвичъ" with a plain З and о. Glossary 12.2 now
    "Antoni Zowkiewicz", parish priest; replaced in the merged file (146 strings).
  - Section 12.1 said "vardais" for two given names against section 1's "vardu": my mistake, corrected
    in the glossary and in the merged file (259 entries; the three twin entries keep "vardais").
  - New in 12.2: Ignacy / Jan Skudowicz [?] (December 1878, no rank written; once drafted Ствріевичемъ);
    once "Іосифомъ Янковичемъ" (0022_R1), perhaps Dobkiewicz. 12.3: Alsėdžiai added.
  - Not settled: villages Іомонтлавк- (13 times), Мейнарт- (okolica), Ведегян-, Викахъ/Эикахъ, Янкайц-,
    Плі…рахъ, Скрабляхъ; townships Шодловской, Гадуновской, Константиновской; the child's name
    "Алелія" (8 times, probably Анелія); Ж drafted as Ф in surnames too.
- **Rietavas 1879–1880 translation started** (chunks 11–20 with 5 Opus translators; 21–24 to follow).
  1881–1882 (chunks 25–34, 348 entries) are NOT being translated: the hand is read too poorly.
- **Rietavas 1877–1880 translated** (12 Opus translators in all for this book, 199–239k tokens each, about
  2.6M): chunks 1–24, 864 of 864 entries (1877 to 18 February 1881), EN + LT, every file in order, no
  Cyrillic in the translated columns. Merged into `translations_v5_rietavas7.json` with three
  book-wide corrections: Zowkiewicz (146 strings), "vardu" for two given names (259; six twin entries
  keep "vardais"), English -skii / -skaia made -ski / -ska (260 strings). Priests in the merged file:
  Petronaitis 400, Dobkiewicz 331, Zowkiewicz 171. Chunks 25–34 (1881–1882, 348 entries) not translated.
- **Local reading page for Rietavas 1877–1882** (`site/rietavas-1877-1882`, crnn-ru-v5 drafts): 207
  spreads, 1,212 entries placed, page images cut and WebP copies made (63 MB, local only, not on Hugging
  Face). Loads in headless Firefox at http://localhost:8751/rietavas-1877-1882/ (seen: the book
  opens on scan 73 with the year bar; entries not inspected in the browser). library.json unchanged;
  make_library.py now lists the book as open. Not committed, not pushed, not on the public site.
- **From the Rietavas translators (not acted on):**
  - Right pages read as ONE row holding three entries: 0074_R1, 0075_R1 (the row rules were not found on
    those sides; the translators numbered the fragments (1)–(3), order uncertain).
  - Drafts get worse from January 1880: birth year "1881 / 1886" in 1880 entries (about 30), months
    Іюня/Іюля unreliable, townships in a dozen spellings (Ж of Жоранской drafted Ф, Я, Ш, М, Іе).
  - Other officiants: a vicar of Andriejavas "Вевревичемъ / Влеревичемъ" (0113_R1, 0119_L2); "Лвлданскимъ
    Ксендзомъ Явгенемъ" (0132_R1, 0132_R2); a priest godfather "кс. Пирещкій" (0124_L3); "Пгронимъ
    Зиневичемъ" (0112_R1). Zowkiewicz baptises into February 1881.
  - Prince Ogiński as godfather: 0054_L3, 0042_L1, 0091_L3 (with "Maria, wife of Prince Быдана
    [Bohdan?] Ogiński"), 0147_L2 ("Княдъ Богдамъ").
  - Glossary gaps: побилетный солдатъ (soldier on leave), односеліе, Амелія against Анелія ("Алелія"),
    "Два" for Ева, "Ивонъ" for Иванъ, Цыпріянъ (Cyprijonas or Kiprijonas), townships Константиновской,
    Колтынянской (Kaltinėnai?), Шылельской (Šilalė?), Вевиржанской (Veiviržėnai?), Россіенскаго уѣзда;
    villages Іомонтлавк- (about 25 times), Викахъ / Эикахъ, Янкайц-, Ведегян-, Пивовар-, Мейнарт-,
    Наргальвишк-.
  - Possible duplicates or twins entered separately: 0114_L1/L2, 0121_R3/0122_L1, 0115_L1/L2,
    0146_R1/R2, 0101_R2/R2b.
- **All eight Rietavas books drafted with crnn-ru-v5** (run_book.sh with v3 for layout and lines, then
  redraft_book.sh; field tagger on). Entries, and the share with a parsed baptism date / child / father /
  village / priest:
  1828/1/2 (1855–1860) 1,291: 84 / 91 / 88 / 93 / 11% (priest wording unknown to the parser);
  1828/1/3 (1863–1870) 1,638: 62 / 95 / 87 / 89 / 96%; 1828/1/6 (1871–1877) 1,703: 52 / 82 / 76 / 81 / 84%;
  1828/1/7 (1877–1882) 1,212: 79 / 98 / 91 / 97 / 98%; 1828/1/8 (1882–1886) 1,258: 69 / 97 / 87 / 88 / 91%;
  1828/1/10 (years found 1881–1892) 1,377: 81 / 96 / 86 / 86 / 97%; 1828/1/12 (1892–1899) 1,617 from 2,429
  rows: 42 / 73 / 70 / 83 / 72% (layout: the columns are found on a minority of sides, see the count of
  wide columns earlier today); 1828/1/15 (1899–1905) 1,791: 73 / 91 / 86 / 86 / 77%. 11,887 entries in
  all. None of the seven other books has labels, a checked year split or a translation.

## 2026-12-08, evening (Anna back; her go-ahead on the open points)

- **Committed** (dc858e57, local only, not pushed): everything up to the eight-book Rietavas drafts,
  including the 20 November work.
- **crnn-ru-v5 uploaded to Hugging Face** (brezgis/samogitia-plunge-htr: crnn-ru-v5/best_model.pt and
  symbols.txt, card updated) after Anna's yes.
- **Polish for the seven books that have English and Lithuanian** (Anna chose this scope; the seven other
  Rietavas books wait for better drafts). `pipeline/pl_chunks.py` cuts a finished translations file into
  chunks of 50 (source, English, names, issues): 10,797 entries in 220 chunks under each book's
  `processed/translations/round_pl/`. Instructions `docs/PL_ROUND_INSTRUCTIONS.md`, examples
  `docs/PL_EXAMPLES_book18.json`, new glossary section 11 in `docs/PL_GLOSSARY.md` (Plungė 1854–1857,
  Salantai, Rietavas: church and parish phrases, clergy, townships; villages mechanical from the Russian;
  unreviewed, place names from memory). Opus translators, two chunks each, five at a time;
  `pipeline/merge_pl_round.py` merges and checks. Estimate given to Anna: about 27M subagent tokens.
- **The hand of 1881–1882 (Rietavas 1828/1/7).** Whole rows are readable (I read 0194_R2 from the row
  image); the earlier readers had line strips only. crnn-ru-v3 on the 48 checked lines of this hand:
  13.9% CER against 4.5% on the 150 lines of the 1877–1880 hands. Undoing the slant by shearing the line
  image helps only a little (10.9% at shear 0.3, worse beyond), so labels are the lever. Second reading
  round prepared: 15 entries of scans 143–205 (381 lines; 11 train / 2 validation / 2 test),
  `training/labels/round_2026-12-08b/`, the readers get the whole-row image as well
  (`reading_sheets.py --scans`, `row_image` in the manifest).
- **Rietavas 1828/1/12 (1892–1899): why the columns were missing.** The printed rule between the first
  two text columns is too faint to register on most left pages, so one 1,010 px column was found and the
  cells fell back to page fractions. New `pipeline/layout_template.py` (run_book.sh with
  LAYOUT_TEMPLATE=1): lines up the rules of all left sides, and all right sides, of a book, keeps the
  positions most sides share, and writes per side `text_cols` (the page's own rule where it has one,
  the template's position otherwise; a rule missing from one side's template is placed in the other
  side's proportion). `segment_lines.py` uses text_cols when present. Dry runs: 1828/1/12 265 of 268 left
  and 265 of 272 right sides get text cells (514/508/272 and 507/501/411 px); 1828/1/7, 1828/1/2 and
  Plungė 1827/1/24 give their known cells. Also `layout.py`: a weak stray rule no longer hides the real
  row rule that follows within one row height (scan 61: 905 against 1159). Book 12 being re-run.
- **Rietavas 1828/1/12 re-run** (LAYOUT_TEMPLATE=1, crnn-ru-v5, tagger): 2,423 rows, 2,053 entries (before:
  1,617 of 2,429 rows), 1892–1899. Filled: baptism date 74% (42), child 88% (73), father 81% (70),
  village 86% (83), priest 88% (72). Left pages 45% of entries, right 55%.
- **Polish, first wave back** (5 translators, 100 entries each, 279–295k tokens each): 500 entries, all
  files in order and clean of Cyrillic / Lithuanian letters. Their questions are answered in the new
  PL_GLOSSARY section 11.6 (standard Polish form for given names outside §6, Іо- → Jo-, misread
  locative endings, garbled villages and townships matched to listed ones, a table of recurring
  Rietavas villages, terms). The first wave was written before 11.6: its "Macej [?]", "Lucija [?]",
  "Kristina [?]" and similar need a mechanical pass at merge time; Rietavas out_001/002 already had
  Io- → Jo- and Budriki → Budryki applied.
- **Slanted-hand reading round**: first three readers 93 of 215 lines image_checked (43%; this hand
  gave 33% in the morning round), names mostly bracketed; 0166_L4 is cut off at the bottom and 0160_R3
  lacks the first line of each column (row boundaries on those scans).
- **GPU handed to the cs231-pa3 queue** (Anna's note from that session, about 23:50): my redraft of
  1828/1/7 with the new candidate was stopped mid-recognition (nothing written; latest_predictions.txt
  still names the v5 run) and no GPU job is started from here while that queue runs. Waiting on the GPU:
  redraft of 1828/1/7 with crnn-ru-v6, re-runs of 1828/1/3, 6, 15 with LAYOUT_TEMPLATE=1 (the template
  would give text cells on 384 / 478 / 462 sides where the current rules find 333 / 369 / 420).
- **Slanted-hand round merged**: 381 lines, 160 image_checked (121 train / 15 validation / 24 test), 217
  draft, 4 rejected; two of the 15 entries (0201_R1, 0155_R1) are in other hands. crnn-ru-v6 (candidate,
  same recipe as v5, 4,243 lines): test lines of the 1881–82 hand 6.9% -> 4.4% CER (31 lines), 1877–80
  3.8 -> 3.0 (20), pooled eight books 3.80 -> 3.87 (514 lines; Plungė 1867–74 5.6 -> 7.4 on 43 lines,
  the others within 0.3). Kept as the Rietavas model, not uploaded, not a replacement for v5.
- **train_crnn.py: checkpoints and --resume** (asked for from the cs231 session). State saved after every
  epoch (temp file + rename) to OUT.pt.ckpt, removed when OUT.pt is written; cv mode one checkpoint per
  fold and model under OUT_DIR/ckpt, finished models kept weights-only until all folds are scored. Every
  epoch prints loss, seconds and time left, flushed. CPU test on 48 lines: stopped after epoch 1 and
  resumed = uninterrupted run, weights identical; a checkpoint of another configuration is refused.
  Not yet run on the GPU.
- **Polish round, running notes (9 Dec, early hours).** About 280k tokens per translator (100 entries).
  From the reports, for a later pass: (1) Plungė 1896–1902 English: the parish priest drafted
  "Ленкевичемъ" is "Petkiewicz [?]" in many entries (0004_R1, 0005_L3, 0038_R3–R5, 0039_R2 …) and
  Lenkiewicz in others; the Polish writes Lenkiewicz from chunk 7 on, Petkiewicz in chunks 1–2;
  Szolkowski / Szołkowski both occur in the English. (2) The first chunks of each book (before
  PL_GLOSSARY 11.6 and before the "do not identify more than the English" caution) have odd
  transliterated given names (Macej [?], Lucija [?]) and some loose village / given-name
  identifications, all with [?] and a note in issues_pl. (3) English sentence and `names` often
  disagree on the family surname in 1886–90 and 1896–1902; the Polish follows the Cyrillic.
  (4) Marianna in the English where the draft has Марціянна (Marcjanna) in several books.
- **Polish merged for three books (9 Dec, about 01:10):** Salantai 666 of 666 translated entries, Plungė
  1854–1857 791 of 791, Rietavas 1877–1880 864 of 864 (`merge_pl_round.py --write`: every row present and
  in order, no Cyrillic or Lithuanian letters in the Polish sentences). Before merging, seven given names
  from the earliest chunks were put into their standard form in the out files (Macej → Maciej, Lucija →
  Łucja, Kristina → Krystyna, Marcian → Marcjan, Dionizij → Dionizy, Jozifat → Józafat, Cyprijan →
  Cyprian; 14 fields). Reading pages rebuilt locally for the three books (Polish switch now shows
  entries). `docs/PL_ROUND_CAUTION.md` holds the standing limits for translators (what may be identified
  beyond the English). Not reviewed by a Polish reader; no sample review run yet.
- **Six translators at once for a while** (Anna's limit is five): found at about 01:40 when recounting
  launches against returns; one slot left unfilled to return to five. Count strictly from here.
- **"Gintemin [?]" is probably Gintališkė.** Plungė 1886–90 chunk 17–18 has the township also as
  "Гинтелишиской / Пинтелишской / Тантелишской"; the glossaries' unidentified "Гинтеминская / Гантеминская /
  Бинтемнинская → Gintemin [?]" (LT/PL 4.5) fits Гинтелишская волость (Gintališkės valsčius, Telšiai
  district, near Plateliai). From memory, not checked against a source. If confirmed: one replace in all
  three languages (EN Gintališkė, LT Gintališkės valsčiaus, PL gminy Gintyliszki), and the mechanical
  forms Tantelisz / Pintelisz / Gintelisz in the Polish chunks join it. Not changed yet.
- **Polish round finished (9 Dec, 03:45).** 10,797 entries in 220 chunks, 108 Opus translators (two chunks
  each, three for the last chunks of two books), five at a time except the stretch noted above; about 282k
  tokens per translator, roughly 30M in all (estimate given to Anna: 27M). Merged with
  `merge_pl_round.py --write`, each book complete, rows in order, no Cyrillic or Lithuanian letters in the
  Polish sentences: Plungė 1854–57 791, 1867–74 2,078, 1886–90 1,706, 1896–1902 2,611, 1902–07 2,081,
  Salantai 666, Rietavas 1877–80 864. With 1849–54 (1,591, November) Polish now stands at 12,388 of the
  12,434 entries that have English (missing: 45 Salantai rows that have English but no Lithuanian and were
  not chunked; 1 row of 1849–54). All seven reading pages rebuilt locally.
- **What the Polish is not.** Not read by a Polish speaker and no review sample run. Rules changed during
  the round (PL_GLOSSARY 11.6, then PL_ROUND_CAUTION.md, revised four times), so chunks differ by when
  they ran: (1) first chunks of each book: looser identifications of given names and villages;
  (2) family surnames where the English sentence and `names` disagree (frequent in 1886–90 and 1896–1902)
  were formed under three successive rules (draft; `names`; margin / real-looking / sentence); both
  readings are in issues_pl each time; (3) the parish priest of 1896–1902: chunks 7–12 write Lenkiewicz
  wherever my note said so, later chunks follow the draft (Lenkiewicz or Petkiewicz); (4) "gminy
  Gintemin [?]" stands in 264 sentences of 1886–90, 1896–1902 and 1902–07, with further mechanical
  variants (Tantelisz, Pintelisz, Gintelisz …) in chunks before the one-form rule; (5) listed villages
  matched "within two letters" far more often than the English did, each with the draft in issues_pl.
- **Found in the English on the way (not changed):** sentence surname differs from `names` in many
  entries of 1886–90 and 1896–1902; 1896–1902 chunk 24 uses Russian name forms (Anton, Petr);
  0226_R3 of 1896–1902 says "Stanisława, daughter" where the draft has Станиславъ … сынъ; baptism days
  misread (0229_L4 3 for 30, 0241_L5 13 for 30, 0061_L2 25 for 17 in 1896–1902; 0186_L2, 0213_R1,
  0245_L5 in 1867–74; 0256_L3 in 1902–07); Marianna for drafted Марціянна and Maciej for Матвѣй in
  several books; Domicela for drafted Домитилля (11 entries of 1896–1902); "peasants" dropped where the
  draft has Крестьянъ (1867–74, 1873–74 entries); 0245_R4 of 1867–74 may be an illegitimate birth read
  as married parents.
- **GPU free again at 03:19** (cs231-pa3 queue: ALL DONE). Started: redraft of 1828/1/7 with crnn-ru-v6,
  then run_book.sh with LAYOUT_TEMPLATE=1 on 1828/1/6, 1828/1/3, 1828/1/15 (crnn-ru-v5).
- **Rietavas after the GPU came back (about 04:00).** 1828/1/7 redrafted with crnn-ru-v6 (tagger on): 1,212
  entries; baptism date 84% (v5: 79), child 99, father 93, village 98, priest 99; the 380 entries of
  1881–1882 alone: date 79% (crnn-ru-v3 in the morning: about half), child 98, village 98, priest 99.
  Re-runs with LAYOUT_TEMPLATE=1 and crnn-ru-v5 (entries; % date / child / father / village / priest,
  before in brackets): 1828/1/6 1,722 (1,703): 60 / 83 / 78 / 81 / 84 (52 / 82 / 76 / 81 / 84);
  1828/1/3 1,699 (1,638): 69 / 98 / 90 / 91 / 97 (62 / 95 / 87 / 89 / 96); 1828/1/15 1,801 (1,791):
  78 / 96 / 90 / 89 / 81 (73 / 91 / 86 / 86 / 77). 1828/1/3 (1863–1870): year inference files most of
  the book under 1885–1889 (1863: 70, 1864: 235, 1865: 53, then 1885–1889: 1,341): a misread decade,
  to look at.
- **1881–1882 of 1828/1/7 sent for translation** (the last 348 entries, from the v6 draft): EN + LT + PL
  in one pass, 10 chunks of 35, five Opus translators, `processed/translations/round_2026-12-09/`.
- **Rietavas 1828/1/7 complete in four languages (9 Dec, about 04:30).** The last 348 entries (20 Feb 1881 –
  July 1882) translated from the crnn-ru-v6 draft by five Opus translators (70 / 70 / 70 / 70 / 68
  entries, 337–353k tokens each, about 1.7M): EN + LT + PL in one pass, every file in order, no Cyrillic.
  Appended to `translations_v5_rietavas7.json` (now 1,212 entries, all with Polish); reading page rebuilt
  with BOOK_MODEL=crnn-ru-v6 (207 spreads, 1,212 entries placed). The Russian shown for 1877–80 is now
  the v6 draft; those translations were made from the v5 draft (kept in `source_text`).
  Translators' verdict on 1881–82: formula, dates, priests, townships and listed villages come through;
  nearly every personal name carries [?] ("the recognizer's guesses"); many impossible years (18811,
  1888, 1861 …) and June/July slips kept as drafted; 0172_R1 is fragments of several entries; a third
  clerk writes from May 1882 and reads worst (about 15 of the last 68 entries lack a part). Possible
  Ogiński godparents in 0187_L1 and 0199_L2 left as drafted. LT_GLOSSARY 12.5 has the corrected years
  of the clergy and the hand notes.

## 9 December 2026, afternoon: township identified, English slips fixed, Polish review sample

Anna: "can you fix 4, and please do all 1-3 (perhaps check the township name)".

- **Township checked and replaced.** Гинтелишская волость is No. 4 in the 1890 list of the 18 volosts
  of Тельшевский уезд (seat м. Гинтелишки; ru.wikipedia, after "Волости и гмины 1890 года", SPb 1892);
  lt.wikipedia has Gintališkės valsčius (1861–1915, seniūnijos Beržoras, Gintališkė, Notėnai, Plateliai,
  Paežeriai, Šateikiai; Gintališkė lies 6 km west of Plateliai). No other volost of the district
  resembles "Гинтеминская". The Polish form Gintyliszki is SGKP II p. 573 as cited by lt.wikipedia; the
  SGKP page itself was not read. Replaced in Plungė 1886–90, 1896–1902 and 1902–07: Lithuanian 358
  sentences ("Gintališkės valsčiaus"), Polish 343 ("gminy Gintyliszki"), English 321 ("Gintališkė
  district"), plus the notes and name lists. Where the English or Polish had a different garble
  (Tistemni [?], Ilntelishk [?] …) it was replaced only when the Lithuanian of the same field had
  already filed it under this township and the field names one township. The [?] is dropped.
  Backups: `translations_*.before_fixes-2026-12-09.json`.
- **Two more townships identified on the way, sentences not changed:** Бернатовская = Bernotavo
  valsčius (Telšiai district, seat Bernotavas, later Paukštakiai; 1890 list No. 1); Лабардзевская =
  Labardžių valsčius (Raseiniai district, Rietavas; printed Лобардевская, 1890 list No. 9). The Plungė
  books still say "Bernatov [?]" / "Labardzev [?]" (about 2,000 sentences); no Polish historical form
  found for either. Glossaries (LT 4.5, PL 4.5) say so.
- **English slips fixed** (list of the morning): baptism days in 0229_L4, 0241_L5, 0061_L2 (1896–1902),
  0186_L2, 0213_R1, 0245_L5 (1867–74), 0256_L3 (1902–07); 0226_R3 Stanisław, son; 0245_R4 of 1867–74
  now an illegitimate birth in English and Polish (as the Lithuanian already had it); Marianna →
  Marcjanna where the draft has Марціян- and the Lithuanian has Marcijona (English 52 entries, Polish
  5); Domicela → Domitylla where the draft has Домит- and the Lithuanian has Domitilė (English 18,
  Polish 15); Jacewicz → Pacewicz in the English of 1867–74 (443 entries; LT_GLOSSARY: every Jacewicz
  in that book stands for Пацевичъ).
  **Not changed:** Russian given-name forms in the English (Anton, Iosif, Ivan, Petr): they run through
  all the English of 1886–1907 (hundreds of entries per book), so it is the English round's convention
  there, not a slip of one chunk; Matvei / Maciej for Матвѣй (Polish has Mateusz, Lithuanian
  Motiejus); "peasants" dropped in 1873–74 entries of 1867–74; sentence surname ≠ `names`.
- Five reading pages rebuilt (1849–54, 1867–74, 1886–90, 1896–1902, 1902–07); tests 50 OK.
- **Polish review sample (9 Dec, afternoon).** Eight Opus reviewers, one per book, 30 entries each spread
  through the book (240 entries, 1.9% of the Polish), five at a time; about 150k tokens each, 1.2M in
  all (estimate 1M). Instructions, samples and results: `docs/pl_review_2026-12-09/`. Reviewers judged
  against the recognizer draft and the English, without images, and none is a native Polish reader.
  Result: 123 entries no fault, 104 minor, 13 major (5.4%):
  1849–54 5/24/1, 1854–57 17/12/1, 1867–74 15/15/0, 1886–90 13/13/4, 1896–1902 16/9/5, 1902–07 11/17/2,
  Salantai 23/7/0, Rietavas 1877–82 23/7/0. No wrong date, sex, priest or estate in any of the 240;
  one legitimacy fault (0046_R2b of 1902–07, inherited from the English). Eleven of the 13 majors are
  names: a family surname taken from a misread margin or raw draft where the entry itself or the rest
  of the book shows the real name (Gonusz/Jonusz, Gamonas/Ramonas, Marmont/Narmont, Tomaneski/
  Tomaszewski, Besnowski/Czesnowski, Dawgen/Dawczelo …), and Maria for drafted Маріянна (three, all
  1896–1902).
  **Fixed from the review:** the 13 majors in the sample (each with a note in issues_pl); Maria →
  Marianna wherever the field's draft has Маріян- and no Марія (Polish 26 fields, English 46,
  Lithuanian 1); 123 stale "the English has Jacewicz" notes of 1867–74 and a dated remark on the nine
  entries whose English was corrected today; leftover "Gintemin" in notes and name lists.
  **Not fixed, by rule across a book (the reviewers' recurring patterns):** (1) family surnames of
  1886–90, 1896–1902 and 1902–07: about one sampled entry in ten there has a surname a genealogist
  would not find; needs a pass that checks each surname against the forms drafted elsewhere in the
  book; (2) remarks and guesses inside sentences ("(Petronela?)", "[może nieślubna]") and placeholders
  outside the glossary's set, mostly copied from the English; (3) village endings and "и after a
  vowel = j" applied unevenly (Urbaice/Urbajce); (4) 1849–54: rows split from multi-entry rows keep
  the old word order and notes about entries that are no longer in the row; (5) godparents'
  "włościanin / włościanie" for one drafted word. English faults noticed by the reviewers are listed
  per book under `english_faults` (76 items), not acted on.
- Six reading pages and the library rebuilt after the fixes; tests 50 OK.
- **Polish surname flags (9 Dec, evening).** `pipeline/pl_surname_check.py` (changes nothing; writes
  `processed/translations/pl_surname_flags.json`) flags an entry when its `surname_pl` is rare and within
  one or two letters of a surname frequent in the book, or is not the family surname of the English
  sentence after transliteration. Flagged: 1886–90 701 of 1,702; 1896–1902 905 of 2,599; 1902–07 311 of
  2,028 (1,917 in all). Tested on the ten surname faults the reviewers found: six flagged, four missed
  (the misses are families whose English is equally misread, or two entries of one couple under two
  names). Some flags are false (women's -owna forms, bracketed letters). No agents run yet; no fixes.

## 12 December 2026, night: Codex as a reader (Anna: use the Codex allowance before it resets; 5–10 at a time, until the limit)

- **Alsėdžiai looked up (9 Dec, nothing downloaded).** epaveldas has 89 "Alsėdžių RKB" and 75 "Alsėdžių
  dekanato" records, all catalogue stubs without scans (one placeholder image each; the two tested answer
  404). No parish birth register of 1849–1915 is catalogued; the deanery's consistory copies of births
  exist for 1863, 1864, 1875, 1877, 1881, 1905, 1911 (LVIA 669/1). Genmetrika has volunteer photographs:
  parish 1854–55, 1856, 1857–58 (mixed, incomplete), deanery births 1898 and 1899 (web gallery 1200×800
  per spread), deanery 1914 and 1915 as DjVu (about 100 MB each).
- **Reading test** (`codex exec`, gpt-6.2-astra, reasoning high; one entry per session: the row image and
  its line crops, no draft shown, one text per line id). Ten validation rows of five books, 147 lines that
  carry an image_checked label: Codex differs from the label by 0.4–3.4% of characters per row (one row of
  7 lines 8.0%), about 2% pooled; most differences are line-end hyphens, dashes and capitals, some are
  formula words written out by habit (Костелъ for Костелѣ, именемъ for именами) and two are names. The
  labels are single Opus readings, so this is agreement between two readers. About 450k input tokens
  (nearly all cached) and 5k output per entry, 3–5 minutes.
- **New scripts:** `pipeline/codex_read_tasks.py` (one task folder per entry, copies only, test-split rows
  never written), `pipeline/codex_pool.py` (runs a queue N at a time, restartable, stops on the usage
  limit), `pipeline/codex_read_collect.py` (readings → a label round per book in the form
  `merge_single_reading.py` takes; narrow columns and margin to side.json). Task folders and the queue:
  `/mnt/nvme1TB/anna/samogitia-codex/` (not in the repository).
- **Queue started 01:52**, eight sessions at a time, two more from 02:07: (1) 139 entries spread evenly
  through the seven Rietavas books that have no labels (20 each); (2) the 1,866 entries of Plungė 1886–90,
  1896–1902 and 1902–07 whose Polish surname is flagged (pl_surname_flags.json; 9 test-split rows and the
  split "b" rows left out).
- **Usage limit reached at 02:12**, twenty minutes after the start ("try again at Dec 18th, 2026 11:26 PM").
  Read by then: 46 entries (42 of the Rietavas label entries, 5–7 per book, and 4 flagged Plungė
  1896–1902 entries), 1,124 lines, 700 marked sure; with the test about 28M input tokens (26M cached) and
  0.26M output for 56 entries. Written to each book's `training/labels/round_codex_2026-12-12/`
  (all_results.json, side.json, usage.json); **not merged** into annotations.json. The recognizer drafts
  differ from the lines Codex is sure of by 5% (1828/1/2, 1828/1/12), 9% (1828/1/3), 13% (1828/1/8) and
  17–20% (1828/1/6, 10, 15) of characters: the first measure of draft quality for these books.
  The queue keeps its place (1,959 entries waiting): after a reset,
  `nohup python3 -I pipeline/codex_pool.py /mnt/nvme1TB/anna/samogitia-codex/queue.txt -n 8 &`.

## 17 December 2026, 16:20–20:00 (Anna: Codex and many Opus agents until the Claude limit resets at 20:00; "be ambitious")

- **Codex:** answered a test at 16:21, queue restarted with ten sessions, read 5 more entries and hit the
  usage limit again at 16:23 (8 tasks refused). 51 entries read in all; collected again into
  `round_codex_2026-12-12` and **merged** into annotations.json of the seven Rietavas books
  (`merge_single_reading.py`, reviewer "codex gpt-6.2-astra, single blind reading"): 712 image_checked lines.
- **25 downloaded books sent through run_book.sh** (crnn-ru-v5, field tagger, four at a time; logs in
  /mnt/nvme1TB/anna/samogitia-runs/): Salantai 1517/1/2, 3, 4, 5, 11, 12, 15, 17; Kartena 1513/1/4, 6, 7;
  Plateliai 1661/1/5, 7, 8; Kantaučiai 1825/1/13, 16, 19, 20, 23; Telšiai 1480/1/3, 5, 8, 46, 50, 56. Their
  `processed`, `training` and `rows` folders are symlinks to /mnt/nvme1TB/anna/samogitia-data/<book>/ (the
  system drive has 34 GB left). `segment_lines.py`: a line whose band is squeezed to nothing between its
  neighbours is skipped (1517/1/5 stopped on "cannot write empty image").
- **Opus reading round on the seven unlabelled Rietavas books** (`training/labels/round_2026-12-17/`, 54
  readers, 141 entries: 24 each of 1828/1/6, 8, 10, 15 and 15 each of 1828/1/2, 3, 12; blind, single reader,
  instructions adapted from the round of 8 December).
- **Flagged Plungė entries read by Opus** from the task folders made for Codex
  (/mnt/nvme1TB/anna/samogitia-codex/read/, order in opus_order.json: the three books interleaved); first
  tranche 40 readers x 5 entries.
- **Rietavas 1828/1/2 (1855–1860) sent for translation** from the crnn-ru-v5 draft (Codex-sure lines differ
  from it by 4.7%): 1,277 entries, 37 chunks of 35, 19 Opus translators, EN + LT + PL in one pass
  (`processed/translations/round_2026-12-17/`). Priests named in the instructions from single readings:
  Fortunat Petrowicz, vicar Fedorowicz, Alb. Szadzewicz [?].
- **Rietavas reading round back** (54 Opus readers, 4.58M tokens, 13 minutes): 3,947 lines, 1,866 marked
  image_checked, 1,869 draft, 212 rejected. Merged into the seven books' annotations.json (reviewer "claude
  opus, single blind reading 2026-12-17"; 33 lines of 1828/1/6 that Codex had already read were left as
  Codex read them, the Opus readings of those are in `all_results_with_codex_overlap.json`).
- **crnn-ru-v7** trained (same recipe as v5/v6, 30 epochs, the seven newly labelled Rietavas books x2,
  1828/1/7 x3, Salantai x3): /mnt/ssd240gb/anna/samogitia-htr/models/crnn-ru-v7. Scores on the test lines
  follow the redrafts. The first training attempt ran out of GPU memory beside four book drafts; run_book.sh
  and redraft_book.sh now take a lock (`GPU_LOCK`, default /tmp/samogitia-gpu.lock) so that one recognizer
  run uses the GPU at a time. The four Salantai drafts then in flight (1517/1/2, 3, 4, 11) were stopped; their
  line crops are kept and they are redrafted at the end of the queue (newbooks2.txt).
- **Load:** at 17:07 the load average was 71 (three redrafts, four layouts and the agents' own image work);
  the new-book jobs were paused (SIGSTOP; pids in samogitia-runs/paused.pids) until the Rietavas redrafts end.
- **Flagged Plungė entries, first tranche back** (40 readers, 200 entries, 4.47M tokens, 14 minutes); second
  tranche of 600 entries with 120 readers started 16:40.
- **Rietavas 1828/1/2 translated** (19 translators, 5.85M tokens, 41 minutes): 1,277 of 1,277 entries, EN +
  LT + PL, no Cyrillic, merged with the new `pipeline/merge_round3.py` into
  `translations_v5_rietavas2.json`. The priests are written many ways (Fedorowicz about 320; one man as
  Boretejko / Borstejg / Boreteis / Buretejko about 250; Stabrowski about 200; Majewski / Maewski about 95;
  Szadzewicz about 110; Nugarewicz about 65; Petrowicz about 45; Gerubowicz / Perubowicz about 27), and
  "Алб." in my instructions is probably "Алт." (altarist), not a given name: an Opus agent is reading the
  priests on the page (samogitia-runs/clergy2/) before one form each is put through the file.
- **1828/1/10 redrafted with v7 and sent for translation** (1,385 entries, 40 chunks, 20 translators).
- **crnn-ru-v7 against crnn-ru-v5 on the test lines of the seven books** (single-reader labels, test split,
  never trained on; character error, lines): 1828/1/2 12.7% -> 5.7% (49); 1828/1/3 6.3 -> 2.5 (5);
  1828/1/6 17.1 -> 1.2 (9); 1828/1/8 7.0 -> 3.6 (44); 1828/1/10 11.4 -> 4.9 (32); 1828/1/12 31.2 -> 11.1 (39);
  1828/1/15 7.8 -> 4.7 (33). Not yet scored on the Plungė and Salantai test lines. All seven books redrafted
  with v7 (redraft_book.sh, tagger on, 17:09–17:25); 1828/1/3 now files its entries under 1863–1870.
- **Six Rietavas books sent for translation from the v7 drafts** (EN + LT + PL, chunks of 35, two per
  translator, `processed/translations/round_2026-12-17/`, instructions per book with the priests seen by the
  readers): 1828/1/10 1,385 entries (17:10), 1828/1/6 1,566 (17:13), 1828/1/15 1,782 (17:13), 1828/1/8 1,273
  (17:14), 1828/1/3 1,706 (17:22), 1828/1/12 1,963 (17:25): 9,675 entries, 142 translators.
- **Priests of 1828/1/2 settled on the page** (one Opus agent, 205k tokens; samogitia-runs/clergy2/clergy.md,
  replacements.json): "Аль." is Альтаристомъ, never a given name; fixed forms Fedorowicz (Justyn), Majewski,
  Nugarewicz (Wincenty), Fortunat Petrowicz, Gerubowicz (Michał, parish priest; the "parish priest Petrowicz"
  of 1859–60 is he), Szadzewicz (Franciszek), Stabrowski (Zygmunt), Boretejko [?] (Adam), Srebalowicz,
  Lewanowicz. 2,422 replacements applied to baptism_* and godparents_* of translations_v5_rietavas2.json
  (before: translations_v5_rietavas2.before_clergy-2026-12-17.json).
- **Flagged Plungė entries:** second tranche back (120 readers, 600 entries, 13.3M tokens, 40 minutes); the
  last 1,062 entries started 17:20 (213 readers). **Correction round** on the 804 entries read so far
  (`pipeline/pagefix_chunks.py`, docs/PAGEFIX_INSTRUCTIONS.md, `round_pagefix_2026-12-17/` in each book: the
  finished translation beside the page reading, 14 Opus correctors, out files not merged yet).
- New-book jobs resumed at 17:25 (load 7).
- **First corrections merged** (15 correctors, 5.53M tokens, 22 minutes; `pipeline/merge_pagefix.py`, each
  entry keeps `page_revision` with the page surname, the notes of what changed and the replaced values;
  before: `translations_*.before_pagefix-round_pagefix_2026-12-17.json`): 1896–1902 257 entries changed, 14
  left alone (rows holding two entries), Polish family surname changed in 224 (178 now sure on the page);
  1902–1907 265 / 2 / 209 (144); 1886–1890 262 / 4 / 223 (108). Correctors' recurring remarks: the Polish
  round had often formed the surname from the garbled draft where English and Lithuanian were right; "No. N"
  in some baptism sentences is the baptism day from the narrow column; Гаспаръ drafted as Іосифъ; the vicar
  of 1896–1902 in several English forms (Kirmin / Kirtin / Kirshin). Second tranche (346 entries) started 17:44.
- Reading round started on the first two newly drafted Salantai books, 1517/1/12 (1898–1902, 1,445 entries
  drafted) and 1517/1/5 (1876–1893, 1,234): 12 readers, 30 entries.
- **Rietavas translations back and merged** (`merge_round3.py`, no Cyrillic, nothing missing unless said):
  1828/1/10 1,385 entries (20 translators, 6.12M tokens, 37 min) -> translations_v7_rietavas10.json;
  1828/1/15 1,782 (26, 8.03M, 42 min) -> translations_v7_rietavas15.json; 1828/1/6 1,566 (23, 7.12M, 43 min)
  -> translations_v7_rietavas6.json; 1828/1/8 1,273 (19, 5.93M, 52 min) -> translations_v7_rietavas8.json;
  1828/1/3 1,706 (25, 7.94M, 44 min) -> translations_v7_rietavas3.json; 1828/1/12 1,928 of 1,963 ->
  translations_v7_rietavas12.json (**chunk 056, 35 entries, has no output:** the usage limit).
  1828/1/8: 39 rows hold three entries run together (the first row of right-hand pages; "STILL TWO ENTRIES"
  in issues): a layout fault to fix before a re-read.
- **Weekly Claude limit reached about 18:10** (agents ended with "You've hit your weekly limit · resets 8pm").
  Cut off: the last chunk of 1828/1/12; the retranslation of 1828/1/2 from the v7 draft (34 of 37 chunks;
  merged apart as translations_v7_rietavas2.partial.json, 1,172 entries, one Polish sentence with Cyrillic in
  0142_R4; the reading page still uses the complete v5 file); the last tranche of flagged Plungė readings
  (1,550 of 1,866 read); the third correction tranche (chunks 17–22 of 1896–1902 and 16–21 of 1886–1890
  have no output; one stray out file merged); 9 of 30 reader batches on the new books; the clergy agents for
  1828/1/15 and 1828/1/3 (stopped part-way; samogitia-runs/clergy15 holds an unfinished replacements.json,
  NOT applied).
- **Priests of 1828/1/6 settled on the page** (one Opus agent, 255k tokens; samogitia-runs/clergy6/): the
  vicar is Гедвило / Гедвилло -> Aleksander Giedwiłło without [?]; the altarist of 1871 is Aleksander
  Lenarski (not Czenarski); Feliks Kontrym; Paszkiewicz's given name is Іосифъ wherever written.
  `pipeline/apply_clergy.py` (new): 134 rules, 1,264 occurrences, 413 entries changed.
- **Corrections merged so far:** 1,118 flagged Plungė entries changed against the page readings (1896–1902
  400, 1902–1907 304 — that book's 306 flagged entries are all done — 1886–1890 414); Polish family surname
  changed in 933.
- **New-book readings merged as far as they came** (21 of 30 batches): Salantai 1517/1/12 76 checked lines of
  225, 1517/1/17 71 of 261, Kartena 1513/1/4 131 of 279; **1517/1/5 1 of 155 with 54 crops rejected and
  1517/1/15 25 of 272 with 175 rejected: the line cropping of those two books is wrong** and needs work
  before any more labels. `merge_single_reading.py` no longer follows symlinks when it checks that a round
  lies inside its book (the new books' training folders are on /mnt/nvme1TB).
- **All 25 downloaded books drafted** (run_book.sh; the later ones with crnn-ru-v7). Entries and share with a
  parsed baptism date / child / village / priest: Kantaučiai 1825/1/16 977 (75/96/92/96), 1/20 1,425
  (79/98/88/99), 1/23 1,141 (92/98/96/99); Plateliai 1661/1/5 1,142 (75/95/95/95), 1/7 1,463 (70/93/94/94),
  1/8 1,503 (49/89/91/91); Salantai 1517/1/2 1,952 (75/92/90/92), 1/3 1,454 (78/96/93/90), 1/4 1,383
  (86/98/95/96), 1/11 924 (58/90/90/85), 1/12 1,445 (55/87/87/91, v5), 1/15 1,322 (35/77/78/77, v5), 1/17
  1,208 (39/81/85/84, v5), 1/5 1,234 (36/80/83/73, v5); Kartena 1513/1/4 1,794 (49/83/81/81, v5), 1/6 658
  (41/87/89/84, v5: rows merged), 1/7 376 (19/75/70/59). **Not usable as drafted:** Telšiai 1480/1/3, 5, 8,
  46, 50, 56 (single-page scans: dates parsed in 0–4% of rows), Kantaučiai 1825/1/13 (75 rows) and 1/19 (368
  rows, 5%). The year ranges printed by infer_years are unchecked for all of these.
- **Reading pages built locally** (site/, served on :8751, not committed, not on the public site) for all
  eight Rietavas books: rietavas-1855-1860 (1,291 entries placed, v5 draft and translation), 1863-1870
  (1,708), 1870-1877 (1,566), 1882-1887 (1,276), 1887-1892 (1,393), 1892-1899 (1,963; 35 entries without a
  translation), 1899-1905 (1,781); 1877-1882 as before. Checked: data.js and page images are served; one
  headless Firefox screenshot of 1887-1892 (caught mid page-turn). Tests: 50 OK (unittest).
- Opus use of the afternoon: about 72M tokens in the workflows and agents that reported a total; the runs the
  limit cut off (1828/1/12, the 1828/1/2 retranslation, the last readings and corrections, the new-book
  readers, two clergy agents) reported none. System drive 19 GB free
  (~/.claude/projects/-home-anna-projects-samogitia-parishes is 16 GB of agent transcripts).
- **After the reset (20:00): the cut-off workflows resumed by themselves** (they retry refused agents) and
  ran on the new week's allowance without a decision from Anna. By 20:22: flagged Plungė readings 1,864 of
  1,866 (314 entries read after the reset); the third correction tranche finished (7 correctors, 3.2M tokens
  in all) and is merged: **1,471 flagged entries corrected, Polish family surname changed in 1,232**
  (1896–1902 579 entries, 1902–1907 304, 1886–1890 588). Still open then: one chunk of 1828/1/12, one of the
  1828/1/2 retranslation, 9 reader batches, and about 390 read entries not yet cut into correction chunks.
- **1828/1/2 retranslated from the v7 draft** (19 translators, 5.83M tokens, finished after the reset): 1,277
  of 1,277 entries -> translations_v7_rietavas2.json, with the settled clergy in the instructions (Fedorowicz
  325, Boretejko [?] 244, Stabrowski 204, Szadzewicz 135, Majewski 97, Nugarewicz 81, Gerubowicz 44, Petrowicz
  29: one form each without a replacement pass). The reading page rietavas-1855-1860 now shows the v7 draft
  and this translation; translations_v5_rietavas2.json is kept beside it.
- **Flagged Plungė readings finished** (third tranche: 213 readers, 24.56M tokens, part before and part after
  the reset): readings.json in all 1,866 task folders (Codex 4, Opus the rest). Not yet collected into label
  rounds for the three Plungė books (codex_read_collect.py would do it).
- **1828/1/12 complete** (29 translators, 9.25M tokens; chunk 056 came back after the reset): 1,963 of 1,963
  entries in translations_v7_rietavas12.json, reading page rebuilt. Many entries of this book are drafted
  from badly cut columns and are marked "HALF COLUMN" in issues (247 of the 1,963 begin their note that way; translators of some chunks put it later, so the true number is higher); the book needs
  its layout redone before those entries can be read. Zowkiewicz is written "Настоятелемъ Кс. Каноникомъ"
  here (parish priest and canon).
- **New-book reader workflows ended** (2.53M tokens in all): 21 of 30 batches returned and are merged; 9
  failed after the reset with "Login reached its time limit" (1517/1/12 train-1 and test-1; 1517/1/5 train-1,
  2, 3; 1517/1/15 train-1; 1517/1/17 train-1; Kartena 1513/1/4 train-2 and validation-1). Readers' findings on
  the crops: (1) **printed column-heading rows are cut as entries** in 1517/1/12 and 1517/1/15 (0102_R1,
  0157_L1, 0190_L1, 0148_L1, 0253_L1: their "image_checked" lines are print, not handwriting, and should
  come out of the training lines); (2) **1517/1/15 right-hand pages: the column windows sit about half a
  column too far right**, so each crop holds the tail of one column and the start of the next; (3) some
  1517/1/12 entries start partway through (first lines filed with the row above). No agent or workflow is
  running after 20:40.
- Correction to the entry above: the nine "failed" reader batches had written their result files before the
  login error; all 30 batches (1,875 lines) are in and merged. Checked lines: 1517/1/12 105 of 355, 1517/1/5
  32 of 441 (192 crops rejected), 1517/1/15 29 of 364 (240 rejected), 1517/1/17 95 of 318, Kartena 1513/1/4
  191 of 397. The printed-heading "checked" lines are still among them.
- **Stopped here at Anna's word (about 20:45), the new week's allowance being in use.** Nothing is running.
  Not started: corrections for the last 355 read Plungė entries (272 of 1896–1902, 83 of 1886–1890); the two
  clergy agents for 1828/1/3 and 1828/1/15 (stopped part-way, nothing applied); collecting the 1,862 Opus
  readings of flagged Plungė entries into label rounds; crnn-ru-v8; translating any new parish. Nothing
  committed or pushed today.
- **Published at Anna's word (about 21:00):** committed (eb82c2ae and this entry); page images of the eight
  Rietavas books uploaded to the Hugging Face dataset brezgis/samogita-records (pages/rietavas-1828-1-2, 3,
  6, 7, 8, 10, 12, 15: 3,556 WebP files, counts checked against site/*/img/pages; card table extended);
  crnn-ru-v7 uploaded to brezgis/samogitia-plunge-htr with its card section (Rietavas test figures; stated
  as not yet scored on the 490 lines of the eight earlier books); main pushed to GitHub, which puts the
  eight Rietavas books on samogitia.brezgis.com. The 25 draft-only books (Salantai, Kartena, Plateliai,
  Kantaučiai, Telšiai) are not in the repository: their processed/training/rows folders are symlinks to
  /mnt/nvme1TB/anna/samogitia-data/.

## 2026-12-23 (evening): Plungė corrections finished, Rietavas clergy, crnn-ru-v8

- **Last Plungė corrections** (355 entries, 7 Opus correctors, 1.75M tokens, 17 minutes; same round folder as
  17 Dec): 1896–1902 263 entries changed, 1886–1890 83; Polish family surname changed in 291. All 1,866
  flagged entries that were read have now been through correction. 47 rows of these two books (and 2 of 1902–1907) were left alone
  because they hold two or more entries (NOT CORRECTED in `changes`; the later entries do have their own records, e.g. 0004_R1b):
  see the round of 23 Dec below. The correctors' judgement calls are in the out files' `changes`.
- **Priests of 1828/1/3 (1863–1870) and 1828/1/15 (1899–1905) settled on the page** (two Opus agents;
  runs/clergy3/, clergy15/: clergy.md, replacements.json). Applied with apply_clergy.py: 2,227
  occurrences in 714 entries and 4,353 in 1,423, both equal to the expected totals. Main changes: Wowrewicz [?]
  -> Hieronim Wawrewicz; Berestewicz [?] -> Paweł Beresniewicz; Kiszmas [?] -> Klimas (Feliks); Bikin [?] ->
  Bikinas (Józef). I looked at 20-odd crops of these names myself; they agree.
- **Two forms fixed on 17 Dec were wrong:** the altarist of 1855–1865 is **Borstejko** (Борстей- with с; the
  drafts of 1828/1/2 have -к- 45 times, -г- 14), not Boretejko [?]; the altarist of 1871 in 1828/1/6 is
  **Aleksander Leparski**, not Lenarski. Changed in 1828/1/2 (268 entries, and six mechanical forms such as
  Worsteicz read on the page), 1828/1/3 and 1828/1/6. Before: `*.before_clergy-2026-12-23.json`, and git.
- **English priest names of Plungė 1896–1902** brought to the fixed forms the Lithuanian already had
  (`pipeline/unify_priests_en.py`, new): 1,339 sentences. "Petkiewicz" of that book is Lenkiewicz (seven
  crops); 0280_L1 is Bikinas [?], the Rietavas vicar.
- **Labels:** the 1,863 whole-entry readings of flagged Plungė entries collected
  (`round_opus_2026-12-17`, single Opus reader) and merged without replacing any label: +14,575 checked lines
  in 1896–1902, +3,772 in 1902–1907, +9,355 in 1886–1890 (train 22,146, validation 2,869, test 2,687).
  Where a line already had a label, 345 of 489 sure readings were identical; most of the differences I saw were hyphens and
  full stops. 37 printed heading lines of Salantai 1517/1/12 taken out of the labels.
- **crnn-ru-v7 on the older books at last** (character error, 785 test lines that existed before today):
  4.72%; Plungė 3.61% (445), Rietavas 4.76% (262), Salantai 11.6% (63), Kartena 7.5% (15). On the 2,687 new
  Plungė test lines (flagged, so harder entries): 5.21%. Test ids: runs/v8/frozen_test_ids.json;
  score.py there.
- **crnn-ru-v8** (same recipe as v7, 30 epochs of about 90 s; the small books repeated 2-4 times;
  models/crnn-ru-v8). Character error, v7 -> v8: the 785 older test lines 4.72% -> **3.98%** (Plungė 3.61 ->
  3.50, 445 lines; Rietavas 4.76 -> 4.58, 262; Salantai 11.63 -> 5.08, 63; Kartena 7.49 -> 4.87, 15); the 2,687
  new Plungė test lines 5.21% -> **3.05%**. By book it is not better everywhere: 1827/1/20 2.38 -> 3.33 (26
  lines), 1828/1/8 3.48 -> 4.12 (44), Salantai 1517/1/1 0.93 -> 1.86 (18). The working model from here.
- **Rows holding several Plungė entries** (49 rows, 104 records; 2 Opus agents): the page reading divided among the
  records and all 104 corrected (round_pagefix_2026-12-23). No entry of those rows is without a record.
- **The corrections of 17 Dec had never reached the reading pages** of 1886-1890, 1896-1902 and 1902-1907: the
  translation files were committed, the pages not rebuilt. Rebuilt now, with today's; not published yet.
- **"Контовцкаго / Кантовцкаго прихода" is Kantaučiai**: six entries in four books; both glossaries.
- **New layout step** `pipeline/layout_register.py` (Opus agent): finds the printed heading by matching it to one
  reference heading per book (REFS), follows the four text-cell rules down the page, accepts a row rule only
  where it crosses the cells and carries almost no writing. 40 random sides per book not used for tuning,
  columns right / rows right, before -> after: Rietavas 1828/1/12 8 -> 38 of 38, 26 -> 39 of 40; Salantai
  1517/1/15 5 -> 34 of 34, 12 -> 39; 1517/1/5 0 -> 33 of 33, 17 -> 38 (new layout judged by eye by its author; I
  looked at four pages, all right). Known failures with scan numbers: runs/layout_fix/ and the
  agent's list (guessed cuts are unreliable on the Salantai books: `start_guessed`).
  `segment_lines.py` now uses a row's own `text_cols` where the layout has them; other books are unaffected.
  `pipeline/relay_book.py` (new) sets up data/<book>-relaid (on the data drive) beside the original, whose
  crops are training labels. The three books were cut again there (Rietavas 2,206 rows, before 2,423;
  row_map.json gives old row -> new row).
- **Reading round on Kantaučiai 1825/1/23**: 18 entries, 688 lines, six Opus readers.

### 2026-12-24 (night): lines lost on tight pages, Kantaučiai re-laid, crnn-ru-v9

- **Lines lost by the line finder.** `segment_lines.py` asked for 35 px between two lines. Rietavas 1893 (scans 18–34) is
  written at 34–37 px, so every second or third line was dropped, often the one with the priest or the surname. The distance
  now follows the cell's own line spacing when that is under 42 px (`line_distance`); other cells are cut as before. Six
  cells checked by eye. A sample of 24 scans per book: most books unaffected; cells gaining lines: Rietavas 1828/1/10
  (published) 5.4%, Salantai 1/2 31.8% (12.9% more lines), 1/12 18.4%, 1/11 11.9%, 1/3 6.3%, Telšiai 1/46 5.3%.
  **To do:** cut and repair 1828/1/10; cut the Salantai books again before they are drafted.
- **Kantaučiai 1825/1/23 laid out again** with `layout_register.py` (reference heading scan 20 L): 1,167 rows. The old
  layout had skipped whole sides and cut others through entries; an agent found 30 entries missing by the entry numbers.
  107 strips under 450 px at page ends dropped (12 viewed: empty, month headings, dean's notes). 1903 has 50
  entries = the register's last number. The book is `kantauciai-1825-1-23-relaid`.
- **Rietavas 1828/1/12-relaid**: sides 76L and 213L had their godparents column clipped at the gutter; index pages removed
  (45R, 87L row 1, 126R rows 1–2, 215R row 1); 23L row 3 split into two entries. All 277 entries of 1893 now have a priest.
- **Labels after a new cutting**: `pipeline/carry_labels.py` moves labels to the new line ids by position on the page.
- **Parsing**: years "девять сотаго", "девятсот перваго", "восмаго"; births "сего года и Мца 5 дня" (month of the baptism)
  and "сего года Мца и дня" (day of the baptism). Finished books were not parsed again.
- **Labels**: 1,225 new checked lines (Kantaučiai 536, Rietavas 1892–1899 386, Salantai 1/15 157, 1/5 146), single reader.
- **crnn-ru-v9** (v8 → v9, character error): 785 older test lines 3.98 → 3.86%; Kantaučiai 6.09 → 4.70% (77 lines); Rietavas
  1892–1899 2.87 → 2.77% (58); Salantai 1/5 9.82 → 8.00% (40); Salantai 1/15 4.12 → 4.60% (23); older Salantai 5.08 → 5.54% (63).
- **Names settled on the page** for both books: run folders `names_k23`, `names_r12`. Rietavas: "Pukasz" is
  Pluk; "Greński" almost certainly Gugis. Open: glossary villages resting on misread drafts (Викахъ = Элкахъ, Іомонтлавкахъ =
  Гомонтлавкахъ, Авнянахъ = Явпянахъ, Руделяхъ = Гуделяхъ, Плунгянахъ = Плункянахъ) and "Krawczun" = Krawczelun in the
  finished Rietavas books 1882–1892.
- **Rietavas 1892–1899 is to be translated anew as a whole**: of 1,963 old translations only 6 agree with the new
  reading to within one name.

## 2027-01-01 (evening): corrections published, crnn-ru-v9 released, Kantaučiai and Rietavas translation

- **Published:** the Plungė corrections and Rietavas clergy of 23 December (site, data) and crnn-ru-v9 (Hugging Face, with
  its figures by parish in the model card). Four pages compared on the live site: identical to the repository.
- **Label check** (`htr_dataset.checked_labels`): each page scan is loaded once instead of once per line; the test suite
  takes about half a minute when its parts run side by side.
- **Kantaučiai 1888–1903** (round_2026-12-24): the last five chunks, one translator each, about 230k tokens per chunk.
  Before merging: one Polish form for the church (w Kontowciach [?]); twelve entries whose register year differs from
  the year in the text (0056_L1 to 0057_L3, 0172_L1, 0172_L2, 0185_R3). The margins carry the family surname and are unread.
- **Rietavas 1892–1899 anew** (round_2026-12-24, 63 chunks, 2,195 entries): started, two chunks per translator, at most
  five translators at once. A finished chunk is an out_NNN.json beside its chunk_NNN.json.
- **Kantaučiai 1888–1903 on the site**: 1,163 entries (translations_v9_kantauciai23.json). The twelve register years corrected
  from the text and those years assembled again; no drafted text changed. Seven layout rows hidden: six of the dean's notes, whose
  baptisms have their own records, and one crossed-out space.
- **Page builder**: a hidden row still lends its lines to the entry split from it (six baptisms had dropped out). The English
  surname is now also found in "of Jan Shakis and Domicela née Prontsk", by the Polish surname of the same record: on 18,908
  entries with a known answer it found a name in 93% and the right one in 99.6% of those. Kantaučiai 850 -> 1,159 surnames. It is used only
  where neither the margin nor the usual sentence gives a surname. Thirteen other books rebuilt: 1,633 blank surnames filled,
  no other field changed (compared entry by entry). Rietavas 1892–1899 was left out, since it is being translated again.
- **Rietavas 1892–1899 translated again** from the re-cut columns and the crnn-ru-v9 drafts: 63 chunks, 2,195 entries (1,963 before), all
  placed on their pages. No format problems.
- **Margins read for the whole book**, from strips of the surname and the day columns, without sight of the translations. Where they
  disagreed the entry was compared again, on the page for most cases, and corrected: 456 family names, 126 birth days, 97 birth years
  and 17 months (June and July are easily confused). Of 2,154 birth days read with confidence in the margin, 2,138 now agree with the
  translation; the rest are mostly conflicts in the register itself, and the notes of those entries say so.
- **Kept as the clerk wrote them, marked as slips**: baptism years in 0097_R4, 0128_L2, 0128_R4 and 0129_R4; 30 February in 0091_L3 and
  29 February 1899 in 0264_R1; births dated after the baptism in 0115_R3 and 0175_R1.
- 0100_L3: the parents were corrected twice by consistory decrees of 1911. The final text is translated; the notes give the earlier ones.
- One spelling for English surnames in this book (Iu-, Ia-, -skii) and for five recurring villages. The other books still mix -ski and -skii.
- **Maiden names and godparents read again for the whole book**: for each of the 2,195 entries the names were first read from the page
  without sight of the translation, then compared with it. The mother's maiden name was wrong in 458 entries and a godparent's name in
  1,033; 393 more only had a needless [?]. 19 family names, 26 given names and 25 villages were corrected on the way. The notes of each
  entry give the corrected words as written. Afterwards all 8,578 surnames read were compared with the final text by script; the
  differences left are mostly spellings that vary on the page itself, and nine were errors and are fixed.
- **Known weakness**: these names were read once, by a model. In several hands г and ч, or т and ш, have the same shape; there the form used
  for the same family elsewhere in the book was followed. About 250 entries keep an uncertain name. The other books have had no such check, and
  since this one had a wrong godparent in nearly half its entries, they should be expected to need it. The later Lithuanian notes in
  the margins are not read.
- Checks: 51 tests pass; 30 openings checked in the browser in four languages, no layout problems.
