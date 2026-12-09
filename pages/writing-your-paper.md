---
title: Writing your paper
description: What the Impact Scholars Program expects of a paper, and how a research group writes and publishes it
---

# Writing your paper

Each research group writes one micropublication. The paper lives in its own GitHub repository in the [impact-scholars](https://github.com/impact-scholars) organisation. [oaktree-sapling](https://scholar.nexus/oaktree-sapling/) (oak), the engine behind this journal, builds it as a website and a PDF, checks it, and publishes it.

## Your repository

The editors create your group's repository with oak and add each scholar as a collaborator. You cannot push to `main`: you work on a branch and open a pull request. On every pull request, a bot comments with the result of the journal's checks and a preview of the paper's website to download. An editor reviews the pull request and merges it once the checks pass. The paper's website, at `https://impact-scholars.github.io/<repository>/`, then updates.

TODO(editor): how a group asks for its repository, and who to contact.

TODO(editor): the repository name and paper id for the 2026-2027 cohort. The checks reject an id that does not match the journal's pattern.

[Your paper repository](https://scholar.nexus/oaktree-sapling/start/paper) in oak's documentation covers the steps: editing from the browser, previewing on your own machine, and opening the pull request.

## What a paper needs

| | Where |
|---|---|
| Title | `title` in `myst.yml` |
| Authors | `authors` in `myst.yml`, one entry for each member of the group |
| Abstract | `abstract:` in the frontmatter of `index.md` |
| Keywords | `keywords` in `myst.yml` |
| Plain language summary | `summary:` in the frontmatter of `index.md`; the PDF prints it under "Plain Language Summary" |
| References | `bib.bib`, cited in the text as `[@key]` |
| Thumbnail | `thumbnails/thumbnail.png`, the picture shown beside your paper in this gallery |

If you list what each author did under their `roles`, use the [CRediT](https://credit.niso.org/) role names, such as `conceptualization` or `writing - original draft`. [MyST's author fields](https://mystmd.org/guide/frontmatter#frontmatter-authors) list them.

The checks require authors, an abstract, keywords, a valid `myst.yml` and frontmatter, math that renders, cross-references that resolve, and the bibliography file. The editors look for the rest in review.

TODO(editor): length limits, if any (words, figures).

TODO(editor): the timeline: when the first draft and the final version are due.

## Writing in MyST

The paper is written in [MyST markdown](https://mystmd.org/guide).

- [MyST guide](https://mystmd.org/guide): headings, figures, tables, equations and cross-references.
- [Citations](https://mystmd.org/guide/citations): citing entries from `bib.bib`.
- [Document parts](https://mystmd.org/guide/document-parts#parts-frontmatter): the abstract, summary and acknowledgments in the frontmatter.
- [Interactive figures](https://scholar.nexus/oaktree-sapling/guide/interactive-figure): a chart that is interactive on the website and an image in the PDF.
- [Editorial checks](https://scholar.nexus/oaktree-sapling/guide/checks): what each check requires.

## Publishing

When the paper is ready, the editors publish it on Zenodo, which gives it a DOI, and list it in this gallery under its edition. [Publish a paper on Zenodo](https://scholar.nexus/oaktree-sapling/guide/publish) describes the steps.
