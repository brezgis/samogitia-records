# Polish review sample, 9 December 2026

You are an independent reviewer of Polish translations of 19th-century Russian-language Catholic
baptism entries (Samogitia: Plungė, Salantai, Rietavas). You did not make these translations. Be
critical and specific; do not be polite about faults and do not invent faults.

Each sample file holds 30 entries. Per entry:
- `source_text`: the machine-read Russian draft (cursive read by a recognizer; it is full of
  misreadings, so garbled words are normal and not the translator's fault);
- `baptism_en`, `parents_en`, `godparents_en`: the English translation made earlier;
- `baptism_pl`, `parents_pl`, `godparents_pl`: the Polish translation under review;
- `child_pl`, `surname_pl`, `names_pl`, `issues_pl`: the Polish fields and the translator's notes.

Read first: `docs/PL_ROUND_INSTRUCTIONS.md`, `docs/PL_ROUND_CAUTION.md`, and in
`docs/PL_GLOSSARY.md` sections 1–6 (formulas, places, given names) and section 11 (11.6 especially).
"[?]" marks an uncertain reading and is wanted wherever the draft is garbled.

Judge each entry on:
1. **Polish language**: grammar, case endings of names (genitive after "syn/córka", instrumental
   after "byli"), natural register for a parish-register translation, spelling and diacritics.
2. **Faithfulness**: dates, days, months, years, sex of the child, legitimacy, estate
   (włościan / szlachty / mieszczan), priest, township, village, all people present — against the
   Russian draft first, the English second. Where Polish and English disagree, say which one the
   draft supports.
3. **Names**: given names in the standard Polish form of the glossary; surnames formed sensibly
   from the Cyrillic; nothing identified beyond what the draft supports; [?] where needed and not
   where the draft is clear.
4. **Glossary**: fixed phrases and place names as in PL_GLOSSARY.

Severity: `major` = changes a fact (date, person, sex, legitimacy, place) or is plainly wrong
Polish that a reader would stumble on; `minor` = style, a doubtful ending, a missing or needless
[?], inconsistency; `none` = entry is fine.

Write your result as JSON to the output path you are given:
{
 "book": "...", "reviewed": 30,
 "entries": [{"row_id": "...", "severity": "none|minor|major",
              "findings": [{"field": "parents_pl", "kind": "language|faithfulness|names|glossary",
                            "problem": "...", "was": "...", "should_be": "..."}]}],
 "patterns": ["faults that recur and could be fixed across the book by rule, each with examples"],
 "english_faults": ["row_id: faults you noticed in the English, if any"],
 "summary": "5-10 sentences: how good is this Polish, what is weakest, would a Polish genealogist trust it"
}
Do not edit any other file. Do not change the translations. Your final message: the counts of
none/minor/major, the three most important patterns, and anything you could not judge.
