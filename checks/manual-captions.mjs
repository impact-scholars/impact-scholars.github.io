// Figures, tables and equations are numbered by MyST, and their captions live inside the
// directive. So no caption written as a paragraph above a table or image ("**Table 1.** ..."), no
// hand-written number at the start of a caption ("Figure S1." collides with the generated
// number), no "Equation (1):" line above an equation, and no labelled {image}: its label works on
// the website but breaks the PDF, so a referenced image goes in a {figure}. In the editions
// `warn_in` names, these are warnings.
// Options: `warn_in`, a list of edition names (default none).
import { fail, orPass, topLevel, warnsIn } from './lib.mjs';

const NUMBER = /^\s*(supplementary\s+)?(table|figure|fig\.?)\s*S?\d+[A-Za-z]?\s*[.:|-]/i;
const EQUATION = /^\s*(equation|eq\.?)\s*\(?\s*S?\d+\s*\)?\s*:?\s*$/i;

export default {
  validate(paper, options) {
    const optional = warnsIn(paper, options);
    const found = [];
    for (const page of paper.pages) {
      const file = page.file;
      const top = topLevel(page);
      top.forEach((n, i) => {
        if (n.type !== 'paragraph') return;
        const text = paper.toText(n);
        const position = paper.positionOf(n);
        const next = top[i + 1];
        if (NUMBER.test(text)) {
          found.push(
            fail(`"${text.slice(0, 60)}" is a caption written as a paragraph`, {
              file,
              position,
              help: 'Move it into a :::{table} or ```{figure} directive as its caption, without the number; MyST numbers it',
              optional,
            }),
          );
        } else if (EQUATION.test(text)) {
          found.push(
            fail(`"${text.trim()}" numbers an equation by hand`, {
              file,
              position,
              help: 'Remove the line; MyST numbers $$ equations. If the text refers to it, add a label and link it',
              optional: true,
            }),
          );
        } else if (next?.type === 'image') {
          found.push(
            fail(`"${text.slice(0, 60)}" sits above an image like a caption`, {
              file,
              position,
              help: 'Make the image a {figure} with this text as its caption',
              optional: true,
            }),
          );
        }
      });
      const inFigure = new Set(paper.selectAll('container > image', page.mdast));
      for (const node of paper.selectAll('image[identifier]', page.mdast)) {
        if (inFigure.has(node)) continue;
        found.push(
          fail(`The {image} "${node.identifier}" has a label, which breaks the PDF`, {
            file,
            position: paper.positionOf(node),
            help: 'Use a {figure} directive for an image that is referenced or has a caption',
            optional,
          }),
        );
      }
      // MyST adds the generated "Figure 1:" as a captionNumber node; only the author's text counts.
      const own = (n) => (n.type === 'captionNumber' ? '' : n.value ?? (n.children ?? []).map(own).join(''));
      for (const node of paper.selectAll('caption', page.mdast)) {
        const text = own(node);
        if (NUMBER.test(text)) {
          found.push(
            fail(`Caption starts with a hand-written number: "${text.slice(0, 40)}"`, {
              file,
              position: paper.positionOf(node),
              help: 'Remove the number; MyST numbers figures and tables',
              optional,
            }),
          );
        }
      }
    }
    return orPass(found, 'Captions and numbers are left to MyST');
  },
};
