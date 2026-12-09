// myst.yml holds only what the paper uses. oak supplies the journal's shared config itself and
// replaces a paper's own `extends:` when it builds, so an `extends:` line (such as the old ISP
// template's, pinned to a tag) does nothing and misleads. Commented-out template placeholders
// (`# doi:`, `# date:`, `#downloads:`) are removed too; comments are not in `paper.config`, so
// those are found in the file's text.
import { fail, lineIn, mystYml, orPass } from './lib.mjs';

export default {
  validate(paper) {
    const file = mystYml(paper);
    const found = [];
    if (paper.config.extends) {
      found.push(
        fail('myst.yml has `extends:`, which the journal build replaces', {
          file,
          line: lineIn(file, /^extends:/),
          help: 'Remove the `extends:` list; the journal adds its shared settings itself',
          optional: true,
        }),
      );
    }
    const placeholder = lineIn(file, /^\s*#\s*(doi|date|downloads)\s*:/);
    if (placeholder) {
      found.push(
        fail('myst.yml keeps commented-out template placeholders', {
          file,
          line: placeholder,
          help: 'Delete the commented `doi:`, `date:` or `downloads:` lines',
          optional: true,
        }),
      );
    }
    return orPass(found, 'myst.yml has no template leftovers');
  },
};
