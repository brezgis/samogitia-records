<div align="center">

<img src="docs/banner.webp" alt="Žemaičių metrikai, woven into a sash with the years 1886 to 1889" width="100%">

# Samogitia parish registers

Baptism registers of the Roman Catholic diocese of Samogitia (Telšiai), in north-west Lithuania, read by machine from
scans of the original handwriting, translated into three languages, and made searchable.

**Open a register at [samogitia.brezgis.com](https://samogitia.brezgis.com).**

[Datasets](#the-datasets) · [Model](#the-handwriting-model) · [How far to trust it](#how-far-to-trust-it) · [Run it yourself](#run-it-yourself) · [Licences](#sources-and-licences)

<img src="docs/demo.webp" alt="Pointing at the printed headings and at two entries to read them in translation, then turning the pages" width="100%">

</div>

If your family came from around Plungė, Rietavas, Salantai or Kantaučiai, their baptisms may be in here: 25,221 entries from
sixteen books, 1849 to 1907. The registers were kept in Russian, in nineteenth-century handwriting, whatever language the family
spoke, which puts them out of reach of most of the people who are looking for them. This project makes them readable, and
publishes the data and the model for anyone working on historical handwriting.

## What you can do on the site

- **Read an entry where it stands.** Point at a row for its translation, in columns that follow the clerk's own. Click to
  keep it open, and its address then leads back to that entry.
- **Search by name, village or date**, in any spelling, in one parish or across every register.
- **Read in English, Lithuanian, Polish or Russian.** The Russian text as it was read is one click from any translation.
- **Look closely.** A magnifier enlarges the handwriting under the pointer.
- **Move through a book on the sash** at the top of the page, which carries the years and your place among them.

<p align="center"><img src="docs/search.webp" alt="Searching for Plungė 1890 and opening one of the baptisms found" width="90%"></p>

## The books

| Parish | Years | Archive file | Entries |
|---|---|---|---:|
| Plungė | 1849–1854 | LVIA 1827/1/18 | 1,606 |
| Plungė | 1854–1857 | LVIA 1827/1/20 | 797 |
| Plungė | 1867–1874 | LVIA 1827/1/22 | 2,080 |
| Plungė | 1886–1890 | LVIA 1827/1/23 | 1,706 |
| Plungė | 1896–1902 | LVIA 1827/1/24 | 2,614 |
| Plungė | 1902–1907 | LVIA 1827/1/25 | 2,123 |
| Rietavas | 1855–1860 | LVIA 1828/1/2 | 1,290 |
| Rietavas | 1863–1870 | LVIA 1828/1/3 | 1,708 |
| Rietavas | 1870–1877 | LVIA 1828/1/6 | 1,566 |
| Rietavas | 1877–1882 | LVIA 1828/1/7 | 1,212 |
| Rietavas | 1882–1887 | LVIA 1828/1/8 | 1,276 |
| Rietavas | 1887–1892 | LVIA 1828/1/10 | 1,393 |
| Rietavas | 1892–1899 | LVIA 1828/1/12 | 2,195 |
| Rietavas | 1899–1905 | LVIA 1828/1/15 | 1,781 |
| Salantai | 1856–1862 | LVIA 1517/1/1 | 711 |
| Kantaučiai | 1888–1903 | LVIA 1825/1/23 | 1,163 |

LVIA is the Lithuanian State Historical Archives. The margins, which hold the surname, the entry number and later notes,
have been read for Plungė, Salantai and Rietavas 1892–1899 (there without the later notes), but not yet for the other
Rietavas books or Kantaučiai.

## How far to trust it

**The scan is the record, and everything else is a reading of it.** The transcriptions are machine drafts and the
translations are made from them. Most have not been checked by a person who reads these hands, and names in particular
are often misread. In Rietavas 1892–1899 every parent's and godparent's name was compared with the page a second time,
also by a model, and nearly half the entries had a godparent's name to correct; the other books have not had that check.
If a name matters to you, look at the page image.

Spellings in these registers vary, and the same person can appear under several. The project keeps three kinds of
statement apart.

1. **The recorded form** is what the register says, as read. Every translated name keeps the Cyrillic it was read from.
2. **A proposed rendering** is the name written in English, Lithuanian or Polish by the rules in the
   [Lithuanian](docs/LT_GLOSSARY.md) and [Polish](docs/PL_GLOSSARY.md) glossaries. It is a convenience for reading and
   search, not a claim about what the family called itself.
3. **A claim that two records are the same person** is a hypothesis, and the project makes none yet. Search collapses
   spelling variants so that you can find candidates, which is not the same as identifying them.

Dates are as written, in the Julian calendar: twelve days behind the modern one, and thirteen from March 1900.

## The datasets

| Dataset | What it holds | Size | Licence |
|---|---|---|---|
| [Entries](site) (this repository) | Russian readings, translations, names, dates and the place of each entry on its page | 25,221 entries | CC BY-NC 4.0 |
| [samogitia-plunge-lines](https://huggingface.co/datasets/brezgis/samogitia-plunge-lines) (Hugging Face) | Images of single handwritten lines with checked transcriptions, for training handwriting recognition | 1,726 lines | CC BY-NC 4.0 |
| [samogita-records](https://huggingface.co/datasets/brezgis/samogita-records) (Hugging Face) | Reading copies of every page, 1,300 pixels wide, greyscale | 6,950 images | NoC-NC |

### Entries

Each opening of a book is one JSON file, `site/<book>/spreads/<scan>.json`. From the root of the repository, with nothing
but Python:

```python
import json
from pathlib import Path

rows = []
for path in sorted(Path("site").glob("*/spreads/*.json")):
    for e in json.loads(path.read_text(encoding="utf-8"))["entries"]:
        rows.append({
            "book": path.parts[1], "scan": int(path.stem), "row": e["row"],
            "baptised": e["date"], "child": e["child"], "surname": e["surname"],
            "parents_ru": e["html"]["ru"]["parents"],
            "parents_en": e["html"].get("en", {}).get("parents"),
        })

print(len(rows), "entries")   # 24989 entries
```

| Field | Meaning |
|---|---|
| `row` | the entry's identifier: scan, page side and place on the page |
| `date`, `born` | days of baptism and birth, where they could be read |
| `child`, `surname` | the name as rendered in English; `childRu`, `surnameRu` as read |
| `html` | the text by language (`ru`, `en`, `lt`, `pl`) and column (`baptism`, `parents`, `godparents`, and `side` for the margin). `<span class="u">` marks an uncertain reading |
| `names` | each name as read, paired with its renderings |
| `issues` | the translator's remarks on doubtful passages |
| `band`, `cells` | where the entry and its columns lie, in per cent of the page |

### Handwriting lines

```python
from datasets import load_dataset

lines = load_dataset("brezgis/samogitia-plunge-lines")
print(lines["test"][0]["text"])   # Іюня третьяго дня, въ
```

There are 1,199 lines for training, 256 for validation and 271 for testing, split by page spread so that no spread is in
two splits. The spelling is the original, with ъ, ѣ and і kept. The labels are careful AI readings, most of them made
twice independently and compared, and not the work of an expert palaeographer.

## The handwriting model

[samogitia-plunge-htr](https://huggingface.co/brezgis/samogitia-plunge-htr) reads one line of handwriting at a time. It is
a CRNN fine-tuned from [achimrabus/crnn-ctc-russian](https://huggingface.co/achimrabus/crnn-ctc-russian).

| Version | Character error rate | Measured on |
|---|---|---|
| `crnn-ru-v9`, the current model | 3.9% | 785 held-out lines from nineteen books |
| `crnn-ru-v7` | 4.7% | the same lines |

By parish, `crnn-ru-v9` makes 3.5% character errors on Plungė, 4.2% on Rietavas and 5.5% on Salantai; a few books are
read slightly better by the earlier model. These figures measure agreement with AI labels, and names are read less well
than the set phrases around them. The model card has the results by book, the training data and the known weaknesses.

## How it works

1. The scans are cut into page sides, entries, cells and lines.
2. The handwriting model drafts the Russian text of every line.
3. A parser finds the dates, names, villages and clergy in the formula that each entry follows.
4. Language models read the difficult passages again and translate the entries into English, Lithuanian and Polish.
5. A build script turns each book into the reading site in `site/`.

The transcription conventions are in [docs/LABELING_GUIDE.md](docs/LABELING_GUIDE.md), and the methods, measurements and
mistakes are logged by date in [docs/NIGHT_LOG.md](docs/NIGHT_LOG.md).

## Run it yourself

The site is static and needs only Python 3 and Git. This fetches the site and the entries, about 300 MB, and leaves out the
working data, which takes the full repository to about 2 GB. The page images load from Hugging Face.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/brezgis/samogitia-records.git
cd samogitia-records
git sparse-checkout set site
python3 site/serve.py 8000 127.0.0.1 .
# open http://localhost:8000
```

| Folder | What it holds |
|---|---|
| `site/` | the reading site, with one folder per book |
| `pipeline/` | layout, line cutting, recognition, parsing, translation and checking |
| `data/` | one folder per book, with the drafts, readings, labels and translations |
| `docs/` | the conventions, the glossaries and the work log |
| `tests/` | the test suite |

To work on the pipeline, run `git sparse-checkout disable` to fetch the rest.

<details>
<summary>Working with the data</summary>

The data scripts use the packages in `requirements-data.txt`, and the recognition models use the ones in
`requirements-htr.txt`. Run the tests with `python -I -m unittest discover -s tests -v`.

To add a book, download its scans to `data/<book>/pages` with a `page_urls.txt`, then run
`pipeline/run_book.sh data/<book> <model>`. `site/make_book_site.py` creates the book's reading pages.

Within `data/plunge-1886-1890/`, the first book:

- `pages/`: original scans. `rows/`, `layout/`, `reads/`, `crops/`: preserved experiments.
- `review/adjudication.json`: image-review decisions and unresolved readings.
- `review/layout_overrides.json`: reviewed approximate boundaries/year exclusions.
- `review/village_candidates.json`: original strings, aliases, scores and provenance.
- `review/village_comparison.csv`: original A/B candidate-convergence experiment.
- `processed/pilot_reference.csv`: 31 entries × 12 fields, with statuses/source paths.
- `processed/pilot_reference.json`: full provenance and all earlier readings.
- `processed/queue.json`: corrected row crops and statuses. `expected_entry_no` is
  inferred ordering, **not a transcription**; `entry_no` records prior reads/anchors.
- `processed/batches/`: pending transcription jobs, at most 16 entries each.
- `processed/rows/`: context crops. Padding includes adjacent text; `focal_y` and
  `bbox` preserve the focal entry and crop coordinates in the original scan.
- `training/line_proposals.json`: proposed boundaries with no invented labels.
- `training/annotations.json`: checked/draft image–text pairs and provenance.
- `training/exports/<dataset-id>/`: checked `.png`/`.gt.txt` pairs and manifests.

The gazetteer is a modern radius-based list, not an authoritative historical parish
list. Scores are edit similarities, not confidence probabilities. Matching does
not overwrite transcriptions or automatically confirm a place.

</details>

## Sources and licences

- The original registers are held by the Lithuanian State Historical Archives (LVIA) and were published on epaveldas.lt
  with the rights statement NOC-NC, which allows non-commercial use only.
- Everything derived from the scans, including the transcriptions, labels and translations, is released under
  CC BY-NC 4.0, and so are the fine-tuned models.
- The base models are PP-OCRv6 small for kraken (Zenodo 10.5281/zenodo.21788405) and
  [achimrabus/crnn-ctc-russian](https://huggingface.co/achimrabus/crnn-ctc-russian), both Apache-2.0.
- The gazetteer uses data © OpenStreetMap contributors, ODbL 1.0.
- The code is [MIT licensed](LICENSE). That licence does not cover the data or the models.

[LICENSE-DATA.md](LICENSE-DATA.md) has the full terms and the attribution to use. Please keep the provenance and the source
licences with anything you derive.
