// Every ORCID names a real record, and the record's family name matches the author's. MyST
// already rejects a malformed iD (the `valid-project-config` rule); this catches a well-formed iD
// that belongs to nobody or to someone else. Reads ORCID's public API, so it needs the network:
// an unreachable API gives a warning, never a failure.
import { fail, lineIn, mystYml, orPass } from './lib.mjs';

const fold = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();

async function lookup(orcid) {
  const res = await fetch(`https://pub.orcid.org/v3.0/${orcid}/personal-details`, {
    headers: { Accept: 'application/json', 'User-Agent': 'journal-checks' },
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404) return { missing: true };
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  return { family: body?.name?.['family-name']?.value, given: body?.name?.['given-names']?.value };
}

export default {
  async validate(paper) {
    const file = mystYml(paper);
    const found = [];
    for (const a of paper.project.authors ?? []) {
      if (!a.orcid) continue; // authors-by-edition.mjs reports a missing one
      const line = lineIn(file, new RegExp(`orcid:.*${a.orcid}`));
      let rec;
      try {
        rec = await lookup(a.orcid);
      } catch (e) {
        found.push({
          status: 'error',
          message: `Could not reach ORCID to check ${a.orcid} (${a.name}): ${e.message}`,
          optional: true,
        });
        continue;
      }
      if (rec.missing) {
        found.push(fail(`ORCID ${a.orcid} (${a.name}) does not exist`, { file, line, help: 'Check the iD on orcid.org' }));
      } else if (rec.family && !fold(rec.family).split(/[\s-]+/).some((w) => w.length > 1 && fold(a.name).includes(w))) {
        found.push(
          fail(`ORCID ${a.orcid} belongs to ${rec.given ?? ''} ${rec.family}, not ${a.name}`, {
            file,
            line,
            help: 'Check the iD, or the spelling of the name',
            optional: true,
          }),
        );
      }
    }
    return orPass(found, 'Every ORCID resolves to its author');
  },
};
