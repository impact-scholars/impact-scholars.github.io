// myst.yml sets the paper's `title:`, in plain text: the template styles it, so no ** or *.
import { fail, lineIn, mystYml, pass } from './lib.mjs';

export default {
  validate(paper) {
    const file = mystYml(paper);
    const title = paper.project.title;
    if (!title) return fail('myst.yml has no `title:`', { file, help: 'Add `title:` under `project:`' });
    if (/[*_]{1,2}\S/.test(title)) {
      return fail(`The title "${title}" contains markdown styling`, {
        file,
        line: lineIn(file, /^\s*title:/),
        help: 'Remove the ** or * from the title',
      });
    }
    return pass(`Title: ${title}`);
  },
};
