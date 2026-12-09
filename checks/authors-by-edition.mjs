// Every author of the article (the root page) has an ORCID and at least one CRediT role. In the
// editions `warn_in` names, such as one already published, a missing ORCID or role is a warning.
// A role that is not a CRediT term is MyST's to reject: journal.yml lists `valid-project-config`
// and `valid-page-frontmatter`, which fail it in every edition.
// Options: `warn_in`, a list of edition names (default none).
import { fail, lineIn, mystYml, orPass, warnsIn } from './lib.mjs';

export default {
  validate(paper, options) {
    const optional = warnsIn(paper, options);
    // The root page's authors, as MyST resolved them: its own `authors:` replaces myst.yml's.
    const root = paper.pages[0];
    const file = root.fileFrontmatter?.authors ? root.file : mystYml(paper);
    const found = [];
    for (const a of root.frontmatter.authors ?? []) {
      const esc = String(a.name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const where = { file, line: lineIn(file, new RegExp(`name:\\s*["']?\\s*${esc}`)) };
      if (!a.orcid) {
        found.push(fail(`${a.name} does not have an ORCID`, { ...where, help: 'Add `orcid:` to the author', optional }));
      }
      if (!a.roles?.length) {
        found.push(fail(`${a.name} does not have any CRediT roles`, { ...where, help: 'Add `roles:` to the author', optional }));
      }
    }
    return orPass(found, 'Every author has an ORCID and CRediT roles');
  },
};
