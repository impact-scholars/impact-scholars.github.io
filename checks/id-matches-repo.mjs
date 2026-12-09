// A paper's `id` is `isp-<repository name>`, or the repository name when it starts with `isp-`, so the id, the repository and the deposit name
// one paper. oak's `id_pattern` and `id_sentinel` check the shape and the template's placeholder;
// this compares the id with the repository. A published paper whose registry entry binds another
// id to this repository keeps it.
// Options: `prefix` (default `isp-`).
import { fail, lineIn, mystYml, pass } from './lib.mjs';

export default {
  validate(paper, options) {
    const prefix = String(options.prefix ?? 'isp-');
    const repo = paper.repo;
    if (!repo) return pass('The repository is unknown; skipped');
    const name = repo.split('/')[1].toLowerCase();
    const expected = name.startsWith(prefix) ? name : `${prefix}${name}`;
    const id = paper.project.id;
    if (id === expected) return pass(`id is ${id}`);
    const bound = (e) => e.id === id && e.location?.toLowerCase() === repo.toLowerCase();
    if (paper.journal.registry.some(bound)) return pass(`id ${id} is registered to ${repo}`);
    const file = mystYml(paper);
    return fail(`id is "${id}", expected "${expected}"`, {
      file,
      line: lineIn(file, /^\s*id:/),
      help: `Set \`id: ${expected}\` in myst.yml`,
    });
  },
};
