// main.ts — the entry program. It copies game/ and screenshots/ from this
// repository into the output directory and writes /output/dossier.json with
// buildDossier from vendor/makefun-game.ts. It runs twice in the grader and
// both runs must write byte-identical output, so it never writes timestamps,
// never reads the clock, and copies files in sorted order.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
//
// The output directory itself is never deleted: the grader mounts it
// root-owned, so removing it fails with EPERM as uid 65534. Only its
// children are removed, then recreated.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const REPO_ROOT = new URL('.', import.meta.url).pathname;

function clearChildren(dir: string): void {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src, { withFileTypes: true }).sort((a, b) =>
    a.name < b.name ? -1 : a.name > b.name ? 1 : 0,
  );
  for (const entry of entries) {
    const from = join(src, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else if (entry.isFile()) cpSync(from, to);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
clearChildren(OUTPUT_DIR);
copyTree(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));
copyTree(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
writeFileSync(
  join(OUTPUT_DIR, 'dossier.json'),
  buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
