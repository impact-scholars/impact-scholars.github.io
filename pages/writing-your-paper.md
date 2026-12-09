---
title: Writing your paper
description: What the Impact Scholars Program expects of a paper, and how a research group writes and publishes it
---

# Writing your paper

Each research group writes one micropublication. The paper lives in its own GitHub repository in the [impact-scholars](https://github.com/impact-scholars) organisation. [oaktree-sapling](https://scholar.nexus/oaktree-sapling/) (oak), the engine behind this journal, builds it as a website and a PDF, checks it, and publishes it.

## Your repository

You can use oak's guide to [your paper repository](https://scholar.nexus/oaktree-sapling/start/paper) as a reference to fork the repository, preview the paper on your own machine, write it, and open a pull request.

## What a paper needs

| | Where |
|---|---|
| Title | `title` in `myst.yml` |
| Authors | `authors` in `myst.yml`, one entry for each member of the group |
| Abstract | `abstract:` in the frontmatter of `index.md` |
| Keywords | `keywords` in `myst.yml` |
| References | `bib.bib`, cited in the text as `[@key]` |
| Thumbnail | `thumbnails/thumbnail.png`, the picture shown beside your paper in this gallery |

List what each author did under their `roles`, using the [CRediT](https://credit.niso.org/) role names, such as `conceptualization` or `writing - original draft`. [MyST's author fields](https://mystmd.org/guide/frontmatter#frontmatter-authors) lists the accepted names.

## Writing in MyST

The paper is written in [MyST markdown](https://mystmd.org/guide).

- [MyST guide](https://mystmd.org/guide): headings, figures, tables, equations and cross-references.
- [Citations](https://mystmd.org/guide/citations): citing entries from `bib.bib`.
- [Document parts](https://mystmd.org/guide/document-parts#parts-frontmatter): the abstract, summary and acknowledgments in the frontmatter.
- [Interactive figures](https://scholar.nexus/oaktree-sapling/guide/interactive-figure): a chart that is interactive on the website and an image in the PDF.

## Publishing

When the paper is ready, the editors publish it on Zenodo, which gives it a DOI, and list it in this gallery under its edition. [Publish a paper on Zenodo](https://scholar.nexus/oaktree-sapling/guide/publish) describes the steps.
