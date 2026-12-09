// The data availability statement credits where the paper is published, the journal's
// repository, next to the authors' development repository:
//   Published via [Impact Scholars](https://github.com/impact-scholars/<repo>); original [development repository](<url>).
// A body "Code availability" section that already links the development repository may carry the
// credit instead. This checks the published link only; whether the development repository is the
// right one is an editor's call.
// In the editions `warn_in` names, a missing credit is a warning.
// Options: `org` (default `impact-scholars`), `warn_in`, a list of edition names (default none).
import { fail, lineIn, pass, warnsIn } from './lib.mjs';

export default {
  validate(paper, options) {
    const org = String(options.org ?? 'impact-scholars').toLowerCase();
    const target = (paper.repo ? `github.com/${paper.repo}` : `github.com/${org}/`).toLowerCase();
    const index = paper.pages[0];
    const linksTarget = (tree) =>
      paper.selectAll('link', tree).some((n) => String(n.url).toLowerCase().includes(target)) ||
      paper.toText(tree).toLowerCase().includes(target);
    const statement = index.parts.data_availability ?? index.parts.availability;
    if (statement && linksTarget(statement)) return pass('Data availability credits the published repository');
    if (linksTarget(index.mdast)) return pass('The body links the published repository');
    return fail(`Data availability does not link the published repository (${target})`, {
      file: index.file,
      line: lineIn(index.file, /^(data_availability|availability)\s*:/),
      optional: warnsIn(paper, options),
      help: `Add "Published via [Impact Scholars](https://${paper.repo ? target : `github.com/${org}/<repo>`}); original [development repository](<url>)." to \`data_availability:\` in index.md`,
    });
  },
};
