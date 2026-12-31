<div align="center">

# Samogitia parish registers

These are baptism registers of the Roman Catholic diocese of Samogitia (Telšiai), read by machine from scans of the
original handwriting, translated, and made searchable. It is an attempt to digitize the records of the parishes in this
corner of Lithuania.

**Open a register at [samogitia.brezgis.com](https://samogitia.brezgis.com).**

<img src="docs/demo.webp" alt="Turning the pages of a register and reading an entry in translation beside the handwriting" width="100%">

</div>

The site opens on one of fifteen books, at a random spread. They come from three parishes, Plungė, Rietavas and
Salantai, cover the years 1849 to 1907 with gaps, and hold 23,826 entries. The registers were written in Russian. You
can turn the pages, read each entry beside the scan it came from, switch between English, Lithuanian and Polish
translations, and search by name, village or date.

<p align="center"><img src="docs/search.webp" alt="Searching for Plungė 1890 and finding the baptisms that match" width="100%"></p>

## How far to trust it

**The scan is the record, and everything else is a reading of it.** The transcriptions are machine drafts and the
translations are made from them. Most have not been checked by a person who reads these hands, and names in particular
are often misread. If a name matters to you, look at the page image.

Spellings in these registers vary, and the same person can appear under several. The project keeps three kinds of
statement apart.

1. **The recorded form** is what the register says, as read. Every translated name keeps the Cyrillic it was read from.
2. **A proposed rendering** is the name written in English, Lithuanian or Polish by the rules in the
   [Lithuanian](docs/LT_GLOSSARY.md) and [Polish](docs/PL_GLOSSARY.md) glossaries. It is a convenience for reading and search,
   not a claim about what the family called itself.
3. **A claim that two records are the same person** is a hypothesis, and the project makes none yet. Search collapses
   spelling variants so that you can find candidates, which is not the same as identifying them.

## How it works

1. The scans are cut into page sides, entries, cells and lines.
2. A handwriting model, fine-tuned on checked lines from these same books, drafts the Russian text of every line.
3. A parser finds the dates, names, villages and clergy in the formula that each entry follows.
4. Language models read the difficult passages again and translate the entries into English, Lithuanian and Polish.
5. A build script turns each book into the reading site in `site/`.

The transcription conventions are in [docs/LABELING_GUIDE.md](docs/LABELING_GUIDE.md), and the methods, measurements and
mistakes are logged by date in [docs/NIGHT_LOG.md](docs/NIGHT_LOG.md). The models and the labelled lines are on Hugging Face as
[brezgis/samogitia-plunge-htr](https://huggingface.co/brezgis/samogitia-plunge-htr) and
[brezgis/samogitia-plunge-lines](https://huggingface.co/datasets/brezgis/samogitia-plunge-lines).

## Run it

The reading site is static, and this serves it on your own machine. The page images are not in the repository, so the
published books load them from Hugging Face.

```sh
git clone https://github.com/brezgis/samogitia-records.git
cd samogitia-records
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
