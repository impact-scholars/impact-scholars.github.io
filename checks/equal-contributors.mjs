// Co-first authors are marked with `equal_contributor: true` on each of them, so the site and
// the PDF show it. This flags a paper whose text says some authors contributed equally while no
// author carries the field. An editor decides which authors it means.
import { fail, lineIn, mystYml, orPass } from './lib.mjs';

const CLAIM = /contributed equally|equal(ly)? contribut|co-first|joint first|†/i;

export default {
  validate(paper) {
    if ((paper.project.authors ?? []).some((a) => a.equal_contributor)) {
      return orPass([], 'Equal contribution is marked on the authors');
    }
    const found = [];
    const claim = (file, line) =>
      found.push(
        fail('The text mentions equal contribution, but no author has `equal_contributor: true`', {
          file,
          line,
          help: 'Add `equal_contributor: true` to each co-first author in myst.yml, and drop the marker from the text',
        }),
      );
    if (CLAIM.test(JSON.stringify(paper.config))) claim(mystYml(paper), lineIn(mystYml(paper), CLAIM));
    // The whole page file: a claim may sit in the frontmatter, its parts or the body.
    for (const page of paper.pages) {
      const line = lineIn(page.file, CLAIM);
      if (line) claim(page.file, line);
    }
    return orPass(found, 'No unmarked equal contribution');
  },
};
