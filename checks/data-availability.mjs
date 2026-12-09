// The paper has a data availability statement, as `data_availability:` in the frontmatter of
// index.md (or myst.yml), so the template places it. In the editions `warn_in` names, a missing
// statement, or one kept as a body section, is a warning.
// Options: `warn_in`, a list of edition names (default none).
import { fail, pass, warnsIn } from './lib.mjs';

const PART = /^(data_)?availability$/;

export default {
  validate(paper, options) {
    const root = paper.pages[0];
    const inFrontmatter = Object.keys({ ...paper.projectParts, ...root.parts }).some((k) => PART.test(k));
    if (inFrontmatter) return pass('The data availability statement is in the frontmatter');
    const optional = warnsIn(paper, options);
    const help = 'Move the statement to `data_availability: |` in the frontmatter of index.md';
    // A `+++ {"part": "data_availability"}` block, or a body section such as "Code availability".
    const inBody =
      root.mdast.children.find((n) => n.type === 'block' && PART.test(String(n.data?.part ?? ''))) ??
      paper.selectAll('heading', root.mdast).find((h) => /availab/i.test(paper.toText(h)));
    if (inBody) {
      return fail('The data availability statement is in the body, not the frontmatter', {
        file: root.file,
        position: paper.positionOf(inBody),
        help,
        optional,
      });
    }
    return fail('No data availability statement', { file: root.file, help, optional });
  },
};
