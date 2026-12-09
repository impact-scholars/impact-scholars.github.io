// Supplementary material in its own file is part of the paper: it is listed in the table of
// contents (`project.toc`), so the website shows it, and it is an article of the PDF export, so
// the PDF has it after the main text. Every page in the table of contents is in the PDF. Other
// markdown files (protocols, notes) are the authors' extras and are left alone.
import { readdirSync } from 'node:fs';
import { basename, relative } from 'node:path';
import { fail, lineIn, mystYml, orPass } from './lib.mjs';

const SUPP = /supp/i;

export default {
  validate(paper) {
    const found = [];
    const myst = mystYml(paper);
    const pages = new Set(paper.pages.map((p) => relative(paper.root, p.file)));
    for (const f of readdirSync(paper.root)) {
      if (f.endsWith('.md') && SUPP.test(f) && !pages.has(f)) {
        found.push(
          fail(`${f} is not in the table of contents`, {
            file: myst,
            line: lineIn(myst, /^\s*toc:/),
            help: `Add \`- file: ${f}\` under project.toc and to the PDF export's articles${f === 'supplementary.md' ? '' : '; rename it supplementary.md'}`,
          }),
        );
      }
    }
    const typst = (paper.project.exports ?? []).find((e) => e.format === 'typst' || e.id === 'typst-pdf');
    const articles = new Set((typst?.articles ?? []).map((a) => (typeof a === 'string' ? a : a.file)).filter(Boolean));
    if (typst) {
      for (const p of pages) {
        if (!articles.has(p)) {
          found.push(
            fail(`${p} is on the website but not in the PDF`, {
              file: myst,
              line: lineIn(myst, /^\s*exports:/) ?? lineIn(myst, /^\s*toc:/),
              help: `Add it to the typst export: exports: [{ id: typst-pdf, format: typst, articles: [{file: index.md}, {file: ${basename(p)}}] }]`,
            }),
          );
        }
      }
    }
    return orPass(found, 'Supplementary material is on the website and in the PDF');
  },
};
