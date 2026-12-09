// ISP lists authors by full name: "Gita Iyer", not "Iyer, G." or "G. Iyer". A name also carries
// no markers such as "†" or "*": equal contribution and notes have their own fields. In the
// editions `warn_in` names, such as the legacy ones whose names are as published, these are warnings.
// Options: `warn_in`, a list of edition names (default none).
import { fail, lineIn, mystYml, orPass, warnsIn } from './lib.mjs';

const INITIALS = /^(\p{Lu}\.?[\s.-]*)+$/u; // "G.", "A. R.", "S.B.", "JM"
const MARKER = /[†‡*§¶#\d]/u;

export default {
  validate(paper, options) {
    const optional = warnsIn(paper, options);
    const file = mystYml(paper);
    const found = [];
    for (const a of paper.project.authors ?? []) {
      const name = a.name ?? '';
      const given = a.nameParsed?.given ?? '';
      const family = a.nameParsed?.family ?? '';
      const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const line = lineIn(file, new RegExp(`name:\\s*["']?\\s*${esc}`));
      if (INITIALS.test(given.trim()) || INITIALS.test(family.trim()) || /,/.test(name)) {
        found.push(
          fail(`Author "${name}" is abbreviated or written "Family, Given"`, {
            file,
            line,
            optional,
            help: 'Write the full given and family name, given name first, such as "Gita Iyer"',
          }),
        );
      } else if (MARKER.test(name)) {
        found.push(
          fail(`Author "${name}" carries a marker in the name`, {
            file,
            line,
            optional,
            help: 'Remove it; mark equal contribution with `equal_contributor: true` on the author',
          }),
        );
      }
    }
    return orPass(found, 'Every author is listed by full name');
  },
};
