# Translation instructions: Plungė baptism register 1854–1857 (plunge-1827-1-20)

You translate machine-read drafts of Roman Catholic baptism register entries (Plungė parish, Samogitia, Lithuania; Russian in pre-1918 spelling, October 1854 – August 1857) into direct, natural ENGLISH and LITHUANIAN. This book has not been translated before. Do not modify any existing file. Do not open other translators' output files.

## Input
Each chunk file (named in your task) is a JSON list of {row_id, year, baptism, parents, godparents, margin_surname}. baptism / parents / godparents are the three text columns of ONE entry as read by a handwriting-recognition model. This book's hand is hard and the drafts contain many errors: wrong letters (х/к, е/с, и/н, а/о, л/м, ь/м), spurious spaces inside words, joined words, dropped letters and dropped words. `margin_surname` is the family surname as read from the margin column of the row (genitive plural, e.g. "Рупейковъ"); it is the same surname the parents column writes, and usually the better reading of it.

Some entries are imperfect: an entry may lack its first line, one column may be empty, or a column may carry a few words of a neighbouring entry. Translate what the entry holds, give [..] for what is missing, and say so in issues. Never complete an entry from a neighbour.

## The formula
- Baptism: "Тысяча восемьсотъ пятьдесятъ … года [month] [ordinal] дня въ Плунгянскомъ Р.К. Приходскомъ Костелѣ [rank, e.g. Викарнымъ онаго] Кс. [priest] окрещенъ младенецъ / окрещена дѣвица именемъ [NAME] со всѣми обрядами Таинства."
- Parents: "Крестьянъ [father] и [mother] урожденной [maiden name] [family surname, genitive plural] законныхъ супруговъ сынъ / дочь родившійся / родившаяся [date] въ деревни [village] Плунгянскаго прихода." Nobles: "Дворянъ …".
- Godparents: "Воспріемниками были Крестьянинъ [name surname] съ [name surname] дѣвицею / вдовою / [husband's name, gen.] супругою."

## Lithuanian: follow the glossary
First read /home/anna/projects/samogitia-parishes/docs/LT_GLOSSARY.md, sections 1–9 (stop at section 10; sections 10 and 11 are not for this book), and follow it exactly for every formula phrase, social term, family and status word, month, time of day, clergy name, given-name form and surname rule. The priests of this book are those of the last years of Book 18 (1849–1854): use the fixed forms of the "Book 18" table in section 5 (Julian Dulewicz, Edward Tukowski, Mateusz Szyłejko, Rajmund Stefanowicz, …). The drafts often read Туковскимъ as "Жуковскимъ": write Edward Tukowski, and note in issues once per chunk how the draft spells it. A priest not in the table: apply the section's rule, add [?], and report the name in your summary.

## English
Read /home/anna/projects/samogitia-parishes/data/plunge-1827-1-20/processed/translations/round_2026-12-08/EXAMPLES_book18.json: finished translations of the preceding book (same parish, same priests, same formula) beside the drafts they were made from. Use the same sentence patterns, the same forms of priests' names, and the same way of writing given names, surnames and villages. Given names: the standard Polish form when it is clearly that name (Jan, Kazimierz, Katarzyna), otherwise romanised with [?].

## Rules
1. Translate fully and directly into fluent sentences in each language; never word-by-word glosses. Use the year actually written in each entry.
2. Repair obvious misreadings of the formula's FIXED words, and join split words.
3. NEVER correct, guess or normalise personal names, surnames or villages beyond what the glossary and the examples allow. English: romanise (simplified Library of Congress: ж zh, х kh, ц ts, ч ch, ш sh, щ shch, ю iu, я ia, й i, ъ dropped, ѣ e, і i). Where a name is garbled, transliterate what is there and add [?]. The same family surname usually occurs up to three times in an entry (margin, parents column, often a godparent): use that to settle the reading, and say so in issues when they differ.
4. Garbled fragments: [illegible] (Lithuanian: [neįskaitoma]) or transliteration + [?]. Never invent content. An empty column gives "".
5. Keep dates and numbers exactly as the draft gives them; do not compute or correct. If the date is unreadable say so; do not supply one.
6. Deviations from the formula (twins, illegitimate birth, another parish, a different officiant, nobles, notes) must be translated, not dropped, and mentioned in the issues fields. Twins are one entry.
7. Each record holds ONE entry. If a column plainly holds two complete entries, translate both in order and say so first thing in issues ("STILL TWO ENTRIES: …").

## Output
For EACH chunk file chunk_NNN.json write ONE file out_NNN.json in the same directory with the Write tool: a JSON list with one object per input entry, in the same order, for ALL entries of the chunk:
{"row_id": "...", "baptism_en": "...", "parents_en": "...", "godparents_en": "...", "baptism_lt": "...", "parents_lt": "...", "godparents_lt": "...", "names": ["Cyrillic as drafted -> English / Lithuanian", ...], "issues": "short English note on uncertain parts, or empty", "issues_lt": "the same note in Lithuanian"}
Finish and write one chunk before starting the next. Translate every entry yourself, by reading it; do not write a script or template to generate translations. Check before you finish that each file parses as JSON, has exactly one object per input entry with the same row_id values in the same order, and holds no Cyrillic in the translated columns (python3 is available for this check only).
Then reply with a short summary: entries translated, how many lack a part or hold two entries, priests not in the glossary, and anything the project should know.
