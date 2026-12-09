// A figure is a {figure} directive: numbered, captioned, and placed as a block in the PDF. An
// image inside a paragraph, from an HTML <img> or a markdown ![](...), has neither number nor
// caption. A <br> spacer is a blank line instead.
import { fail, orPass } from './lib.mjs';

export default {
  validate(paper) {
    const found = [];
    for (const page of paper.pages) {
      const at = (node) => ({ file: page.file, position: paper.positionOf(node) });
      const spacers = [
        ...paper.selectAll('html', page.mdast).filter((n) => /<br\s*\/?>/i.test(String(n.value ?? ''))),
        // MyST reads a line of <br/> as a paragraph of `break` nodes.
        ...paper
          .selectAll('paragraph', page.mdast)
          .filter((n) => n.children.length && n.children.every((c) => c.type === 'break' || (c.type === 'text' && !c.value.trim()))),
      ];
      for (const node of paper.selectAll('paragraph > image', page.mdast)) {
        found.push(
          fail(`Image "${node.url}" sits inside a paragraph, with no number or caption`, {
            ...at(node),
            help: 'Use a ```{figure} directive with a caption and a :label:',
          }),
        );
      }
      for (const node of spacers) {
        found.push(fail('An HTML <br> spacer', { ...at(node), help: 'Use a blank line', optional: true }));
      }
    }
    return orPass(found, 'Every image is a figure');
  },
};
