// A submission carries no `doi:`. The journal reserves the DOI when it publishes the paper
// (`oak release reserve-doi`, which refuses to run when one is already set). A paper already in
// the journal's registry keeps the DOI it was given.
import { fail, lineIn, mystYml, pass } from './lib.mjs';

export default {
  validate(paper) {
    const doi = paper.config.project?.doi;
    if (!doi) return pass('No DOI set; the journal assigns one at publication');
    if (paper.journal.registry.some((e) => e.id === paper.project.id)) {
      return pass(`Published paper keeps its DOI ${doi}`);
    }
    const file = mystYml(paper);
    return fail(`myst.yml sets doi: ${doi}, but the paper is not published yet`, {
      file,
      line: lineIn(file, /^\s*doi:/),
      help: 'Remove `doi:`; the journal reserves the DOI when it publishes the paper',
    });
  },
};
