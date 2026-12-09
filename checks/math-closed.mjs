// Every $$ display equation is closed. An odd number of $$ in a page means one never ends, and
// MyST then reads the text after it as part of the equation. Counted in the file as written.
import { fail, orPass, readText } from './lib.mjs';

export default {
  validate(paper) {
    const found = [];
    for (const page of paper.pages) {
      const text = readText(page.file) ?? '';
      const lines = text.split('\n');
      let count = 0;
      let lastOpen;
      lines.forEach((l, i) => {
        const n = (l.match(/\$\$/g) ?? []).length;
        if (n % 2 && count % 2 === 0) lastOpen = i + 1;
        count += n;
      });
      if (count % 2) {
        found.push(
          fail(`An odd number of $$ (${count}): an equation is not closed`, {
            file: page.file,
            line: lastOpen,
            help: 'Find the $$ without its closing $$',
          }),
        );
      }
    }
    return orPass(found, 'Every $$ equation is closed');
  },
};
