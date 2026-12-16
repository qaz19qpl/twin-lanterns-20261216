// Twin Lanterns — hand-in program (Node 22, standard library only).
//
// Copies this repository's game/ and screenshots/ into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and
// writes dossier.json there with the kit's buildDossier, exactly as the
// competition's gate will rebuild it. The output directory itself is
// never deleted (it may be a mount point): only its contents are
// cleared, read-only leftovers included. Running it twice writes the
// same bytes both times.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps: 3-4 screenshots of at most 256 KiB, game/ within
// 993 entries / 48 MiB / 1000-byte paths, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Make a tree writable again so a previous run's output can be cleared. */
function makeWritable(path: string): void {
  let st;
  try {
    st = statSync(path);
  } catch {
    return;
  }
  try {
    chmodSync(path, st.isDirectory() ? 0o755 : 0o644);
  } catch {
    /* best effort: removal below reports real failures */
  }
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) makeWritable(join(path, name));
  }
}

/** Empty the output directory without removing the directory itself. */
function clearOutput(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

/**
 * Normalise permissions below the output root: directories 0755, files
 * 0644. The output root itself is never chmodded: in the grader it is a
 * mount point owned by another user (0777), so chmodding it as the
 * unprivileged runner fails with EPERM. Everything below it was just
 * written by this process, so chmodding those entries is safe.
 */
function normalisePermissions(path: string, isOutputRoot = false): void {
  const st = statSync(path);
  if (st.isDirectory()) {
    if (!isOutputRoot) chmodSync(path, 0o755);
    for (const name of readdirSync(path)) normalisePermissions(join(path, name));
  } else {
    chmodSync(path, 0o644);
  }
}

clearOutput(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
normalisePermissions(out, true);
console.log('Twin Lanterns handed in: game/, screenshots/ and dossier.json written.');
