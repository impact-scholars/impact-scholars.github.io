// Helpers shared by ISP's check files. Not a check itself: journal.yml does not list it.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * A failing result. `position` is a node's, from `paper.positionOf`; `line` is a line of `file`,
 * for a result about a YAML key, which has no position.
 */
export function fail(message, { file, line, position, help, optional } = {}) {
  const r = { status: 'fail', message };
  if (help) r.help = help;
  if (file) r.file = file;
  if (file && line) position = { start: { line, column: 1 }, end: { line, column: 1 } };
  if (file && position) r.position = position;
  if (optional) r.optional = true;
  return r;
}

export function pass(message) {
  return { status: 'pass', message };
}

/**
 * `true` when the paper's edition is one the check's `warn_in` option names, such as an edition
 * already published: the check's failures are then warnings. Else undefined.
 */
export function warnsIn(paper, options) {
  const edition = paper.project.options?.['oaktree-sapling']?.edition;
  return (options.warn_in ?? []).includes(edition) || undefined;
}

/** Results, or one pass row when there are none. */
export function orPass(found, message) {
  return found.length ? found : pass(message);
}

/** The page's top-level nodes, with MyST's `block` wrappers opened. */
export function topLevel(page) {
  return page.mdast.children.flatMap((n) => (n.type === 'block' ? n.children : [n]));
}

/** A file under the paper as text, or null. */
export function readText(path) {
  return existsSync(path) ? readFileSync(path, 'utf8') : null;
}

/** The paper's myst.yml path. */
export function mystYml(paper) {
  return join(paper.root, 'myst.yml');
}

/**
 * The 1-based line of the first line of `file` matching `re`, or undefined. oak gives YAML values
 * no position, so a result about a key in myst.yml or a page's frontmatter finds its line here.
 */
export function lineIn(file, re) {
  const text = readText(file);
  if (!text) return undefined;
  const i = text.split('\n').findIndex((l) => re.test(l));
  return i < 0 ? undefined : i + 1;
}
