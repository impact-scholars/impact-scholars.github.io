// `github:` links the published paper's repository in the journal's organisation, not an
// author's personal or development repository; the development repository is credited in the
// data availability statement. When oak knows the paper's repository, that is the one expected.
// Options: `org`, the journal's GitHub organisation (default `impact-scholars`).
import { fail, lineIn, mystYml, pass } from './lib.mjs';

export default {
  validate(paper, options) {
    const org = String(options.org ?? 'impact-scholars');
    const file = mystYml(paper);
    const expected = paper.repo ? `https://github.com/${paper.repo}` : null;
    const raw = paper.config.project?.github;
    if (!raw) {
      return fail('No `github:` in myst.yml', {
        file,
        help: `Set it to ${expected ?? `https://github.com/${org}/<this repository>`}`,
        optional: true,
      });
    }
    const url = String(raw).replace(/\.git$/, '').replace(/\/+$/, '');
    const ok = expected
      ? url.toLowerCase() === expected.toLowerCase()
      : url.toLowerCase().startsWith(`https://github.com/${org.toLowerCase()}/`);
    if (ok) return pass(`\`github:\` is ${url}`);
    return fail(`\`github:\` is ${url}, not the published repository`, {
      file,
      line: lineIn(file, /^\s*github:/),
      help: `Set it to ${expected ?? `https://github.com/${org}/<this repository>`}; credit the development repository in data_availability`,
    });
  },
};
