// A bold or italic line used as a heading is a paragraph to MyST: no number, no contents entry,
// no link target. It is either a real heading (## ...) or part of the text. Catches a styled line
// on its own, and one directly followed by text on the next line ("**a. Data**" then the text).
// Top-level paragraphs only, so captions and table cells are left alone; a "Table N." or
// "Keywords:" line is left to manual-captions.mjs and metadata-in-one-place.mjs.
import { fail, orPass, topLevel } from './lib.mjs';

const STYLED = new Set(['strong', 'emphasis']);
const OTHER_RULE = /^\s*(table|figure|fig\.?|keywords?)\b/i;

export default {
  validate(paper) {
    const found = [];
    for (const page of paper.pages) {
      for (const p of topLevel(page).filter((n) => n.type === 'paragraph')) {
        const kids = p.children.filter((c) => c.type !== 'text' || c.value.trim());
        const first = p.children[0];
        const alone = kids.length === 1 && STYLED.has(kids[0].type);
        const leads = STYLED.has(first?.type) && p.children[1]?.type === 'text' && /^\s*\n/.test(p.children[1].value);
        if (!alone && !leads) continue;
        const title = paper.toText(first).trim();
        if (OTHER_RULE.test(title) || title.length > 120) continue;
        found.push(
          fail(`"${title}" is styled as a heading`, {
            file: page.file,
            line: p.position?.start?.line,
            help: 'Make it a heading (## ...) with a blank line after it, or part of the text',
          }),
        );
      }
    }
    return orPass(found, 'No bold or italic lines used as headings');
  },
};
