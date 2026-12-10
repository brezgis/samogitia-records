# Polish round (2026-12-08): instructions for translators

You add a POLISH translation to baptism register entries (Roman Catholic parishes of Plungė,
Salantai and Rietavas, Samogitia, Lithuania; Russian in pre-1918 spelling, 1854–1907) that are
already translated into English and Lithuanian. Do not modify any existing file. Do not open
other translators' output files.

## Input

Each chunk file named in your task is a JSON object:
- `book`: the folder name of the register (see "Which glossary rules" below).
- `entries`: a list of {row_id, year, source, margin_surname, en, names, issues}.
  - `source.baptism / parents / godparents`: the three text columns of ONE entry as read by a
    handwriting-recognition model. They contain errors: wrong letters (х/к, е/с, и/н, а/о, л/м),
    spurious spaces inside words, joined words, dropped letters.
  - `en`: the finished English translation of the same three columns.
  - `names`: "Cyrillic as drafted -> English / Lithuanian" for the names of the entry.
  - `issues`: the English translator's note.
  - `margin_surname`: the family surname as read from the margin column, where the book has one.

## What decides what

- **The Russian source is what you translate.** The English is your guide to how the draft was
  read: which words are formula, which priest is meant, which misreading was repaired, what is
  illegible, where an entry lacks a part or holds two entries. Follow those decisions; do not
  re-decide them. Where the English says [illegible], [..] or [?], the Polish has [nieczytelne],
  [..] or [?] in the same place. Do not read more out of the draft than the English did, and do
  not leave out what the English kept.
- **The Polish glossary decides every Polish word and every name form.** Read
  /home/anna/projects/samogitia-parishes/docs/PL_GLOSSARY.md completely before you start: the
  revision notes at the top, sections 1–9, and section 11. The three formula changes at the top
  ("w kościele parafialnym rzymskokatolickim w Płungianach", "z dopełnieniem wszystkich obrzędów
  sakramentu chrztu", the child first in the parents field: "Syn / Córka włościan, prawowitych
  małżonków …") override the older wording further down. The "not decided" points stay as the
  sections below them say (-owna, l not ł in lay surnames, and so on).
- **Names are formed from the Cyrillic, by the glossary, never from the English or Lithuanian
  form.** The English uses another romanisation (zh, sh, ch, kh, v) and the Lithuanian uses
  Lithuanian endings and letters; neither may appear in the Polish. Given names: section 6.
  Surnames: section 7 (men 7.2, women 7.3, maiden names 7.4, patronymics 7.5). Villages: 4.3 and
  the fixed tables 4.4/4.5. The one exception is the priest: his fixed form is in section 5 (or
  11.3), and it is normally the form the English already shows.
- Where the English identified a garbled name with a clearer one (see `names` and `issues`), form
  the Polish from the identified Cyrillic spelling and keep the [?] if the English has one.

## Which glossary rules for which book

| `book` | Years | Rules |
|---|---|---|
| plunge-1827-1-20 | 1854–1857 | as Book 18; section 11.1 |
| plunge-1827-1-22 | 1867–1874 | Book 22 |
| plunge-1886-1890 | 1886–1890 | Book 1 |
| plunge-1827-1-24 | 1896–1902 | Book 24 |
| plunge-1827-1-25 | 1902–1907 | Book 25 |
| salantai-1517-1-1 | 1856–1862 | as Book 18; section 11 |
| rietavas-1828-1-7 | 1877–1881 | as Book 1; section 11 |

## Examples

Read /home/anna/projects/samogitia-parishes/docs/PL_EXAMPLES_book18.json: six finished entries of
the book of 1849–1854 (source, English, Polish) in the current wording. Use the same sentence
patterns.

## Rules

1. Fluent Polish sentences, the register of the glossary; never word-by-word glosses. Dates in
   numerals as the glossary's section 3 says, with the day, month and year the draft gives; do
   not compute or correct a date (an impossible year stays, with [?] or [sic] as the English has it).
2. Never correct, guess or normalise a personal name, surname or village beyond what the glossary
   allows. A garbled name: the mechanical form + [?]. Never invent content. An empty column gives "".
3. Deviations from the formula (twins, illegitimate birth, foundling, emergency baptism, another
   parish, another officiant, nobles, later notes) are translated as section 8 says, not dropped.
4. An entry that the English renders as two or more entries (numbered or "STILL TWO ENTRIES") is
   rendered the same way in Polish, in the same order (section 8.6).
5. Polish alphabet only in the three sentences: no Cyrillic, no Lithuanian letters, no v/x/q in a
   name, no English sh/ch/zh/kh/ts. Cyrillic appears only in `names_pl` (left of the arrow) and,
   quoted, in `issues_pl`.
6. `issues_pl`: the English note rendered in Polish, short, limited to what concerns this entry;
   add anything you had to decide for the Polish. Empty if there is nothing.

## Output

For each chunk write ONE file with the Write tool, at the path given in your task: a JSON list
with one object per input entry, in the same order, for ALL entries of the chunk:

{"row_id": "...", "baptism_pl": "...", "parents_pl": "...", "godparents_pl": "...",
 "issues_pl": "...", "child_pl": "the child's given name(s) as in baptism_pl",
 "surname_pl": "the family surname as in parents_pl, with its [?] if it has one",
 "names_pl": ["Cyrillic as drafted -> Polish", ...]}

Before you finish, check each file (a short Python check is fine): it parses as JSON, has exactly
one object per input entry with the same row_id values in the same order, and holds no Cyrillic
and none of č š ž ė ū į ų in the three sentence fields. Run the checklist of glossary section 9
over your own output.

Then reply with a short summary: entries translated per chunk, priests or townships not in the
glossary, and any glossary rule that was unclear or seemed wrong (say which section).
