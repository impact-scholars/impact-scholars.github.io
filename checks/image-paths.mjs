// Every figure and image path names a file exactly, capital letters included. The PDF build
// and a Linux server match case; a laptop's file system often does not, so "Figure1.PNG" for
// "figure1.png" works for the author and fails in the published PDF.
import { readdirSync, existsSync } from 'node:fs';
import { dirname, join, basename, isAbsolute } from 'node:path';
import { fail, orPass } from './lib.mjs';

function exactly(path) {
  const dir = dirname(path);
  return existsSync(dir) && readdirSync(dir).includes(basename(path));
}

export default {
  validate(paper) {
    const found = [];
    for (const page of paper.pages) {
      for (const node of paper.selectAll('image', page.mdast)) {
        const url = String(node.urlSource ?? node.url ?? '');
        if (!url || /^[a-z]+:/i.test(url) || url.includes('*')) continue; // remote, or a glob such as figures/name.*
        if (!exactly(isAbsolute(url) ? url : join(dirname(page.file), url))) {
          found.push(
            fail(`Image "${url}" does not match a file name exactly`, {
              file: page.file,
              position: paper.positionOf(node),
              help: 'Check the spelling and the capital letters against the file',
            }),
          );
        }
      }
    }
    return orPass(found, 'Every image path matches its file');
  },
};
