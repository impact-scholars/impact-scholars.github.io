// Headings carry text only; the template styles and numbers them. So no `# Description`
// heading (the template's placeholder), no bold or italic heading, no hand-written number or
// letter ("2.1 Methods", "a. Data", "S1. Model"), no trailing colon, and no heading used as a
// figure or table label ("### Figure S1").
import { fail, lineIn, orPass, warnsIn } from './lib.mjs';

const NUMBERED = /^(\d+(\.\d+)*\.?|[a-zA-Z][.)]|S\d+(\.\d+)*\.?|[IVX]+\.)\s+\S/;
const LABEL = /^(figure|fig\.?|table|supplementary (figure|table))\s+S?\d+[a-z]?\b/i;

export default {
  validate(paper, options = {}) {
    const found = [];
    // A published paper's own "Description" heading stays, as a warning, in the editions `warn_in` names.
    const published = warnsIn(paper, options);
    for (const page of paper.pages) {
      // MyST lifts a page's first `# Title` into its frontmatter, out of the tree.
      const title = page.frontmatter.title;
      if (page !== paper.pages[0] && typeof title === 'string' && /:\s*$/.test(title)) {
        found.push(
          fail(`Page title "${title}" ends with a colon`, {
            file: page.file,
            line: lineIn(page.file, /^#\s/),
            help: 'Remove the colon',
            optional: true,
          }),
        );
      }
      for (const node of paper.selectAll('heading', page.mdast)) {
        const text = paper.toText(node).trim();
        const where = { file: page.file, position: paper.positionOf(node) };
        if (/^description$/i.test(text.replace(/[*_]/g, ''))) {
          found.push(fail('A "Description" heading, left from the template', { ...where, help: 'Remove the heading', optional: published }));
          continue;
        }
        const parts = node.children.filter((c) => c.type !== 'text' || c.value.trim());
        if (parts.length && parts.every((c) => c.type === 'strong' || c.type === 'emphasis')) {
          found.push(fail(`Heading "${text}" is bold or italic`, { ...where, help: 'Remove the ** or * around the heading text' }));
        }
        if (LABEL.test(text)) {
          found.push(
            fail(`Heading "${text}" labels a figure or table`, {
              ...where,
              help: 'Put the text in the caption of a {figure} or {table} directive; MyST numbers it',
              optional: true,
            }),
          );
        } else if (NUMBERED.test(text)) {
          found.push(
            fail(`Heading "${text}" has a hand-written number`, {
              ...where,
              help: 'Remove the number. If the text refers to the section by it, give the heading a (label)= and link it with [](#label)',
              optional: true,
            }),
          );
        }
        if (/:\s*$/.test(text)) {
          found.push(fail(`Heading "${text}" ends with a colon`, { ...where, help: 'Remove the colon', optional: true }));
        }
      }
    }
    return orPass(found, 'Headings are plain text');
  },
};
