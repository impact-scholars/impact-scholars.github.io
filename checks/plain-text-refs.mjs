// A figure or table is referred to with a link, [](#label), so the number always matches and
// the reader can follow it. Flags "Figure 1" or "Table S2" typed as plain text, and a link that
// carries its own text ([Table S2](#label)), which the PDF does not render correctly. Panel
// letters follow the link: [](#figure-main)A. A warning: the text may mean another paper's figure.
import { fail, orPass } from './lib.mjs';

const PLAIN = /\b(fig(ure)?s?\.?|tables?)\s+S?\d+[A-Za-z]?\b/i;
const CAPTION = /^\s*(supplementary\s+)?(table|figure|fig\.?)\s*S?\d+[A-Za-z]?\s*[.:|-]/i;
const SKIP = new Set(['crossReference', 'link', 'caption', 'cite', 'citeGroup', 'inlineCode', 'code', 'math', 'inlineMath']);

export default {
  validate(paper) {
    const found = [];
    for (const page of paper.pages) {
      const file = page.file;
      const seenLines = new Set();
      let last;
      const go = (node) => {
        if (node.position?.start?.line) last = node.position.start.line;
        if (node.type === 'crossReference' && ['figure', 'table'].includes(node.kind)) {
          const text = paper.toText(node).trim();
          const auto = node.template && node.enumerator ? node.template.replace('%s', node.enumerator) : null;
          if (auto && text && text !== auto) {
            found.push(
              fail(`The link "${text}" to ${node.identifier} carries its own text`, {
                file,
                line: last,
                help: `Write [](#${node.identifier}) and put any panel letter after it`,
                optional: true,
              }),
            );
          }
        }
        if (SKIP.has(node.type)) return;
        if (node.type === 'paragraph' && CAPTION.test(paper.toText(node))) return; // manual-captions.mjs reports it
        if (node.type === 'text' && PLAIN.test(node.value) && !seenLines.has(last)) {
          seenLines.add(last);
          found.push(
            fail(`"${node.value.match(PLAIN)[0]}" is plain text, not a link`, {
              file,
              line: last,
              help: 'Link it with [](#label), giving the figure or table a :label: if it has none',
              optional: true,
            }),
          );
        }
        for (const c of node.children ?? []) go(c);
      };
      go(page.mdast);
    }
    return orPass(found, 'Figures and tables are referred to by links');
  },
};
