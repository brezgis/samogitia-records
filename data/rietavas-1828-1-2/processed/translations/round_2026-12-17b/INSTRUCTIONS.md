# Translation instructions: Rietavas baptism register, about 1855–1860 (rietavas-1828-1-2)

You translate machine-read drafts of Roman Catholic baptism register entries (Rietavas parish, Samogitia, Lithuania; Russian in pre-1918 spelling) into direct, natural ENGLISH, LITHUANIAN and POLISH. This is archive book LVIA 1828/1/2 (about 1855–1860), drafted with a recognizer that has seen only a few pages of this book: formula words are mostly right, names are often garbled. Do not modify any existing file. Do not open other translators' output files.

## Input
Each chunk file (named in your task) is a JSON list of {row_id, year, baptism, parents, godparents, margin_surname}. baptism / parents / godparents are the three text columns of ONE entry as read by a handwriting-recognition model. The columns are narrow, so words are often divided ("Петро найтисомъ", "Воспріемни ками"): join them. The drafts contain errors: wrong letters (х/к/р, е/с, и/н, а/о, л/м, т/ш, capital Ж read as Ф), spurious spaces, dropped letters and words. `margin_surname` is empty in this book (the margin column has not been read).

The baptism column may open with the entry number and the days of birth and baptism from the narrow columns beside it ("62 28 29") or a month heading ("Мѣсяцъ Апрѣль"): they are not part of the entry; leave them out and say so in issues. Some entries are imperfect: an entry may lack its first lines, one column may be empty, or a column may carry words of a neighbouring entry. Translate what the entry holds, give [..] for what is missing, and say so in issues. Never complete an entry from a neighbour.

## The formula
The wording below is that of 1877–1882. Other years of the parish differ: the date may be in digits, the township may be missing, the mother may be "урожденной X", the priest's rank and the order of the parts may differ, and from the 1890s patronymics may appear. Translate what the entry says by the glossary's rules for that wording (LT glossary sections 1–9 cover the older and the later wordings); the patterns here show the style only.
- Baptism: "Тысяча восемьсотъ семьдесятъ девятаго года Марта двадцать девятаго дня въ Ретовскомъ Р.К. Приходскомъ Костелѣ мѣстнымъ Викарнымъ Кс: [priest] окрещенъ Младенецъ именами [NAME NAME] со всѣми обрядами таинства"
- Parents: "Крестьянъ [X]ской Волости [father] и [mother] изъ [maiden surname, gen. pl.] [family surname, gen. pl.] закон: супруг: сынъ / дочь родившійся / родившаяся 1879 года Марта 28 дня въ деревнѣ [village] Ретовскаго Прихода". Nobles: "Дворянъ …".
- Godparents: "Воспріемниками были [name surname] съ [name] [surname] дѣвицею / [husband's name and surname, gen.] супругою"

## Lithuanian and names: follow the glossary
First read /home/anna/projects/samogitia-parishes/docs/LT_GLOSSARY.md: sections 1–9 and section 12 (skip sections 10 and 11). Section 12 was written for the neighbouring book of 1877–1882 of the same parish: its parish and church wording, townships and villages with fixed forms hold here too; its clergy table holds only for priests who also appear here (see "This book" at the end). Follow the glossary exactly for every formula phrase, social term, family and status word, month, given-name form and surname rule.

## English
Sentence patterns:
- "In the year one thousand eight hundred and seventy-nine, on the 29th day of March, in the Rietavas Roman Catholic parish church, the local vicar Fr. Jan Petronaitis baptised an infant named Józefa Apolonia with all the rites of the Sacrament."
- "Daughter of Kazimierz and Apolonia née Rutsevich [?], Lach [?], lawfully married peasants of Labardžiai township, born on the 28th of March 1879 in the village of Labardžiai of Rietavas parish."
- "The godparents were Józef … and Zofia Stonkevichovna [?], a maiden." / "… and Weronika, wife of Jan Urbonas [?]."
Given names: the standard Polish form when it is clearly that name (Jan, Kazimierz, Katarzyna, Józef), otherwise romanised with [?]. Surnames: romanise from the draft (simplified Library of Congress: ж zh, х kh, ц ts, ч ch, ш sh, щ shch, ю iu, я ia, й i, ъ dropped, ѣ e, і i), genitive plural ending removed (Ляховъ → Liakh), with [?] where the reading is doubtful.

## Rules
1. Translate fully and directly into fluent sentences in each language; never word-by-word glosses. Use the year actually written in each entry.
2. Repair obvious misreadings of the formula's FIXED words, and join split words.
3. NEVER correct, guess or normalise personal names, surnames or villages beyond what the glossary allows. Where a name is garbled, transliterate what is there and add [?]. The same family surname often occurs twice in an entry (parents column; a godparent): use that to settle the reading, and say so in issues when the two differ.
4. Garbled fragments: [illegible] (Lithuanian: [neįskaitoma]) or transliteration + [?]. Never invent content. An empty column gives "".
5. Keep dates and numbers exactly as the draft gives them; do not compute or correct. An impossible year or day is kept as drafted with [?] and noted. If the date is unreadable say so; do not supply one.
6. Deviations from the formula (twins, illegitimate birth, another parish, a different officiant, nobles, foreign subjects, notes) must be translated, not dropped, and mentioned in the issues fields. Twins are one entry.
7. Each record holds ONE entry. If a column plainly holds two complete entries, translate both in order and say so first thing in issues ("STILL TWO ENTRIES: …").

## Output
For EACH chunk file chunk_NNN.json write ONE file out_NNN.json in the same directory: a JSON list with one object per input entry, in the same order, for ALL entries of the chunk (the Polish fields described below belong in the same object):
{"row_id": "...", "baptism_en": "...", "parents_en": "...", "godparents_en": "...", "baptism_lt": "...", "parents_lt": "...", "godparents_lt": "...", "names": ["Cyrillic as drafted -> English / Lithuanian", ...], "issues": "short English note on uncertain parts, or empty", "issues_lt": "the same note in Lithuanian"}
Finish and write one chunk before starting the next. Translate every entry yourself, by reading it; do not write a script or template to generate translations. Check before you finish that each file parses as JSON, has exactly one object per input entry with the same row_id values in the same order, and holds no Cyrillic in the translated columns (python3 is available for this check only).
Then reply with a short summary: entries translated, how many lack a part or hold two entries, priests / townships / frequent villages not in section 12 (with the drafted spellings and how often), and anything the project should know.


## Polish
After the English and Lithuanian, write the Polish of each entry by /home/anna/projects/samogitia-parishes/docs/PL_GLOSSARY.md: read its revision notes at the top (the three formula changes there override the older wording below them), sections 1–9, and section 11 with 11.6 (later decisions; Rietavas church, clergy, townships and the table of recurring Rietavas villages are there). Examples of finished Polish: /home/anna/projects/samogitia-parishes/docs/PL_EXAMPLES_book18.json. The Polish makes the same decisions as your English (what is formula, which priest, what is illegible, where [?] stands), but every Polish name is formed from the Cyrillic by the Polish glossary, never from the English or Lithuanian form. Polish alphabet only in the three Polish sentences.
Add to each output object: "baptism_pl", "parents_pl", "godparents_pl", "issues_pl" (the note in Polish), "child_pl" (the child's given name(s) as in baptism_pl), "surname_pl" (the family surname in the nominative, with its [?]), "names_pl": ["Cyrillic as drafted -> Polish", ...]. The final check also covers these fields: no Cyrillic and none of č š ž ė ū į ų in the three Polish sentences.

## This book
Clerks of 1855–1860 write the older wording: "окрещенъ младенецъ именемъ / именами X Кс. [rank] [priest] со всѣми обрядами таинства" (the priest after the child's name), "Крестьянъ [father] и [mother] съ [maiden surname, gen. pl.] [family surname, gen. pl.]" or "урожденной X", no township in most entries, "въ деревни X Ретовскаго прихода" or "Ретовскихъ Прихожанъ" (= of Rietavas parish). Months may be written Генварь. Rows that hold only the printed column headings of the form are marked by LT glossary 8.7. `margin_surname` is empty in this book.
Priests of this book, settled on the page images on 2026-12-17 (LT glossary 12.2 does not apply). Abbreviations before the surname are RANKS, never given names: "Аль." / "Аль:" / "Алт." = Альтаристомъ (the altarist; Lithuanian "kunigas altaristas X", Polish "ksiądz altarysta X"), "Вик." = Викарнымъ (vicar), "Настоятелемъ" = parish priest. Fixed forms, the same in English, Lithuanian and Polish; a given name only where the entry writes it; a rank only where the entry writes it:
- Федоровичемъ (Юстиномъ / Ю.) → Fedorowicz (Justyn), vicar, Oct 1855 – Feb 1859;
- Маевскимъ → Majewski, vicar (twice altarist), 1859–1860;
- Нугаревичемъ (Винкентіемъ; drafted Пугаревичемъ, Лугаревичемъ, Кугаревичемъ) → Nugarewicz (Wincenty), vicar, 1855;
- Фортунатомъ Петровичемъ → Fortunat Petrowicz, altarist, 1855;
- Герубовичемъ (Михаиломъ; drafted Перубовичемъ; in 1859–60 sometimes drafted Петровичемъ after Настоятелемъ) → Gerubowicz (Michał), parish priest, 1855–1860;
- Шадзевичемъ (Францишкомъ) → Szadzewicz (Franciszek), altarist, 1855 – Jan 1858;
- Стабровскимъ (Сигизмундъ) → Stabrowski (Zygmunt), altarist, Dec 1855 – 1859;
- Боретейкомъ / Боретейгомъ / Борстейгомъ (Адамъ) → Boretejko [?] (Adam), altarist, Mar 1858 – 1860: keep this [?];
- Сребаловичемъ → Srebalowicz, Mar–May 1856; Левановичемъ → Lewanowicz, altarist, 1860.
A priest is given his fixed form when the draft is within two or three letters of one of these spellings and the year fits.
Do not repair a garbled personal name or village from another entry; a village is given its listed form (LT glossary 12.4, PL glossary 11.6) only where the draft is within one or two letters of the listed Russian spelling. A priest is given a fixed form only when the draft is within two or three letters of a listed Russian spelling; otherwise mechanical form + [?], and report the drafted spellings and their counts in your summary. Everything else: mechanical form + [?].
