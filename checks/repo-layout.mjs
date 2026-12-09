// The repository root stays as the template has it: myst.yml, index.md, the bibliography, at
// most one figure, thumbnails/. More figures go in figures/ and analysis code in code/. Warnings:
// moving files is the authors' call, and nothing breaks if they stay.
// Options: `readme_marker`, a phrase README.md must contain (such as the archival notice's
// heading); unset, README.md is not read.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fail, orPass, readText } from './lib.mjs';

const IMAGE = /\.(png|jpe?g|gif|svg|tiff?|pdf|webp)$/i;
const CODE = /\.(py|r|ipynb|m|jl|mat)$/i;

export default {
  validate(paper, options) {
    const files = readdirSync(paper.root).filter((f) => statSync(join(paper.root, f)).isFile());
    const found = [];
    const images = files.filter((f) => IMAGE.test(f));
    if (images.length > 1) {
      found.push(
        fail(`${images.length} figure files at the repository root (${images.slice(0, 4).join(', ')}${images.length > 4 ? ', ...' : ''})`, {
          help: 'Move them into figures/ and update the paths in the {figure} directives',
          optional: true,
        }),
      );
    }
    const code = files.filter((f) => CODE.test(f));
    if (code.length) {
      found.push(
        fail(`Code at the repository root (${code.slice(0, 4).join(', ')}${code.length > 4 ? ', ...' : ''})`, {
          help: 'Move analysis code into code/',
          optional: true,
        }),
      );
    }
    if (options.readme_marker) {
      const readme = readText(join(paper.root, 'README.md'));
      if (!readme?.includes(String(options.readme_marker))) {
        found.push(
          fail(`README.md does not contain "${options.readme_marker}"`, {
            help: 'Add the journal\'s README notice',
            optional: true,
          }),
        );
      }
    }
    return orPass(found, 'The repository root is tidy');
  },
};
