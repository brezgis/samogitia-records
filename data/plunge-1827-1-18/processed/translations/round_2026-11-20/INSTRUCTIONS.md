# Translation instructions: Plungė baptism registers, entries re-cut on 2026-11-20

You translate machine-read drafts of Roman Catholic baptism register entries (Plungė parish, Samogitia, Lithuania; Russian in pre-1918 spelling) into direct, natural ENGLISH and LITHUANIAN, and for the book of 1849–1854 (plunge-1827-1-18) also POLISH. Do not modify any existing file. Do not open other translators' output files.

## Why this round exists
These books are already translated. Some rows of the drafts held two or more register entries, or began with the last lines of the entry above. The rows have now been cut into single entries and the stray endings joined to their own entries, so the Russian text of these entries changed and their translations must be made again, one entry per record. The earlier translations of the rows they came from are given to you: reuse their wording and their decisions about names wherever they still apply, so that the book stays consistent. Do not copy a sentence that belongs to another entry.

## Input
Your chunk file (named in your task) is a JSON object:
- `book`: plunge-1827-1-18 (1849–1854), plunge-1827-1-22 (1867–1874), plunge-1886-1890, plunge-1827-1-24 (1896–1902) or plunge-1827-1-25 (1902–1907).
- `languages`: the languages to write (["en", "lt"] or ["en", "lt", "pl"]).
- `entries`: a list of {row_id, year, baptism, parents, godparents, margin_surname, why, earlier_rows}. baptism / parents / godparents are the three text columns of ONE entry as read by a handwriting-recognition model. They contain errors: wrong letters (х/к, е/с, и/н, а/о, л/м), spurious spaces inside words, joined words, dropped letters. `why` says what was done to this entry. `earlier_rows` names the rows whose earlier translations are relevant.
- `earlier_translations`: {row_id: the earlier translation of that row}. An earlier translation of a row that held several entries usually renders them one after another, sometimes numbered "(1) … (2) …"; the entry you are translating is one of them. Where an entry now has its ending joined (see `why`), the earlier translation of the entry stops short ("named [text breaks off]") and the earlier translation of the row below may begin with that ending.

Some entries are still imperfect after the cut: an entry may lack its first line ("Тысяча девятьсотъ …" unread, so the text starts "года Мая семнадцатаго дня …"), one column may be empty, or a column may still carry a few words of a neighbouring entry. Translate what the entry holds, give [..] for what is missing, and say so in issues. Never complete an entry from a neighbour.

`margin_surname` is the family surname as read from the margin column of the row. A row that was cut into several entries has one margin reading for all of them: it belongs to the entry whose parents column shows that surname. Use it only there (as the earlier translations did), and say in issues which entry it fits when that is not obvious.

## The formula
- Baptism: "Тысяча восемьсотъ / девятьсотъ … года [month] [ordinal] дня въ Плунгянскомъ Римско-Католическомъ приходскомъ Костелѣ [rank] Ксендзомъ [priest] окрещенъ младенецъ / окрещена дѣвица / окрещено дитя именемъ [NAME] со всѣми обрядами Таинства."
- Parents, 1849–1874: "Крестьянъ [father] и [mother] урожденной [maiden name] [family surname, genitive plural] законныхъ супруговъ сынъ / дочь родившійся / родившаяся [date] [time of day] Плунгянскаго Прихода въ деревни [village]." From 1886 the township is named: "Крестьянъ [X]ской волости [father] и [mother] изъ / урожд. [maiden name] [surname] законныхъ супруговъ …".
- Godparents: "Воспріемниками были [estate] [name surname] съ [name surname] дѣвицею / вдовою / [husband's name, gen.] супругою."

## Lithuanian and Polish: follow the glossaries
First read /home/anna/projects/samogitia-parishes/docs/LT_GLOSSARY.md, sections 1–9 (stop at section 10; sections 10 and 11 are not for these books), and follow it exactly for every formula phrase, social term, family and status word, month, time of day, clergy name (section 5, per book), given-name form and surname rule. If `languages` includes "pl", also read /home/anna/projects/samogitia-parishes/docs/PL_GLOSSARY.md, sections 1–9, and follow it for the Polish.

## English
Follow the earlier translations of the same book that you were given: the same sentence patterns ("In the year one thousand eight hundred and fifty, on the sixth day of January, in the Plungė Roman Catholic parish church, the altarist Fr. Wincenty Markiewicz baptised a maiden named … with all the rites of the Sacrament." / "Daughter of Wincenty and Ludwika née Strakovna, Sudargov, lawfully married peasants, born on … in the town of Plungė of this parish." / "The godparents were the peasant … and …, a maiden."), the same forms of priests' names, and the same way of writing surnames and villages as those translations use. Given names: the standard Polish form when it is clearly that name (Jan, Kazimierz, Katarzyna), otherwise romanised with [?].

## Rules
1. Translate fully and directly into fluent sentences in each language; never word-by-word glosses. Use the year actually written in each entry.
2. Repair obvious misreadings of the formula's FIXED words, and join split words.
3. NEVER correct, guess or normalise personal names, surnames or villages beyond what the glossaries and the earlier translations allow. English: romanise (simplified Library of Congress: ж zh, х kh, ц ts, ч ch, ш sh, щ shch, ю iu, я ia, й i, ъ dropped, ѣ e, і i). Where a name is garbled, transliterate what is there and add [?]. The same family surname usually occurs twice in an entry (parents column; often a godparent): use that to settle the reading, and say so in issues when the two differ.
4. Garbled fragments: [illegible] (Lithuanian: [neįskaitoma]; Polish: [nieczytelne]) or transliteration + [?]. Never invent content. An empty column gives "".
5. Keep dates and numbers exactly as the draft gives them; do not compute or correct. If the date is unreadable say so; do not supply one.
6. Deviations from the formula (twins, illegitimate birth, another parish, a different officiant, nobles, notes) must be translated, not dropped, and mentioned in the issues fields. Twins are one entry: do not number them as two entries.
7. Each record holds ONE entry: no "(1) … (2) …" numbering of entries, no "First: … Second: …". If a column of your entry still plainly holds two complete entries, translate both in order and say so first thing in issues ("STILL TWO ENTRIES: …").
8. Do not mention this re-cutting in the translations themselves. In issues, do not repeat remarks of the earlier translation that concerned another entry of the old row.

## Output
Write ONE file with the Write tool (path given in your task): a JSON list with one object per input entry, in the same order, for ALL entries of your chunk:
{"row_id": "...", "baptism_en": "...", "parents_en": "...", "godparents_en": "...", "baptism_lt": "...", "parents_lt": "...", "godparents_lt": "...", "names": ["Cyrillic as drafted -> English / Lithuanian", ...], "issues": "short English note on uncertain parts, or empty", "issues_lt": "the same note in Lithuanian"}
If `languages` includes "pl", add to each object: "baptism_pl", "parents_pl", "godparents_pl", "issues_pl" (the note in Polish), "child_pl" (the child's given name in Polish, as in baptism_pl), "surname_pl" (the family surname in Polish, as in parents_pl), "names_pl": ["Cyrillic as drafted -> Polish", ...].
Check before you finish that the file parses as JSON, has exactly one object per input entry with the same row_id values in the same order, and holds no Cyrillic in the translated columns.
Then reply with a short summary: entries translated, how many still hold two entries or lack a part, and anything the project should know.
