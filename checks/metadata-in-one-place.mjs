// Each piece of paper metadata has one home, and the template places it: authors and the
// bibliography in myst.yml; the abstract, acknowledgments and data availability in index.md's
// frontmatter; keywords in myst.yml. A second copy, such as an `## Abstract` section in the body,
// prints twice, and `authors:` in index.md replaces the myst.yml list (with its ORCIDs and roles).
import { fail, lineIn, mystYml, orPass, topLevel } from './lib.mjs';

const norm = (s) => s.toLowerCase().replace(/[*_:.]/g, '').replace(/\s+/g, ' ').trim();

export default {
  validate(paper) {
    const found = [];
    const myst = mystYml(paper);
    paper.pages.forEach((page, i) => {
      const fm = page.fileFrontmatter ?? {};
      const has = (re) => Object.keys(fm).some((k) => re.test(k)) || Object.keys(page.parts).some((k) => re.test(k));

      for (const key of ['authors', 'bibliography']) {
        if (key in fm) {
          found.push(
            fail(`\`${key}:\` is set in ${i ? 'this page' : 'index.md'}; it belongs in myst.yml only`, {
              file: page.file,
              line: lineIn(page.file, new RegExp(`^${key}\\s*:`)),
              help: `Remove \`${key}:\` from the page frontmatter`,
            }),
          );
        }
      }
      if (i === 0 && paper.projectParts.abstract) {
        found.push(
          fail('myst.yml sets `abstract:`; the abstract belongs in index.md', {
            file: myst,
            help: 'Move the abstract to `abstract:` in index.md frontmatter and remove it from myst.yml',
            optional: !has(/^abstract$/),
          }),
        );
      }

      for (const node of paper.selectAll('heading, bibliography', page.mdast)) {
        const where = { file: page.file, position: paper.positionOf(node) };
        if (node.type === 'bibliography') {
          found.push(fail('The body has a {bibliography} block; the reference list is added for you', { ...where, help: 'Remove the block and its heading' }));
          continue;
        }
        const t = norm(paper.toText(node));
        const row = (what, frontmatterKey, re) => {
          const dup = frontmatterKey && has(re);
          found.push(
            fail(`"${paper.toText(node)}" section in the body${dup ? `, and \`${frontmatterKey}:\` is set too` : ''}`, {
              ...where,
              help: frontmatterKey
                ? `Move the text to \`${frontmatterKey}: |\` in the frontmatter and remove the section`
                : `Remove the section; ${what}`,
              // A body "Code and data availability" section may stay (it often says more than the
              // statement), so that one only warns; a lone acknowledgments section warns too.
              optional: frontmatterKey === 'data_availability' || (frontmatterKey === 'acknowledgments' && !dup) ? true : undefined,
            }),
          );
        };
        if (t === 'abstract') row('', 'abstract', /^abstract$/);
        else if (/^keywords?$/.test(t)) row('keywords go in myst.yml `keywords:`');
        else if (/^(references|bibliography|literature cited)$/.test(t)) row('the reference list is added for you');
        else if (/^acknowledge?ments?$/.test(t)) row('', 'acknowledgments', /^acknowledge?ments$/);
        else if (/^(data|code|data and code|code and data)( availability)?( statement)?$/.test(t) && /availab/.test(t)) {
          row('', 'data_availability', /^(data_availability|availability)$/);
        }
      }
      for (const p of topLevel(page).filter((n) => n.type === 'paragraph')) {
        if (/^\s*keywords?\s*:/i.test(paper.toText(p))) {
          found.push(
            fail('A "Keywords:" line in the body', {
              file: page.file,
              position: paper.positionOf(p),
              help: 'Remove it; keywords go in myst.yml `keywords:`',
            }),
          );
        }
      }
    });
    return orPass(found, 'Each piece of metadata is set once, in its place');
  },
};
