// DealBeacon entrypoint (Node 22, standard library only).
//
// What it does: copies this repository's app/ and screenshots/ into the
// grader's output directory and writes dossier.json there, using the
// vendored make.fun library — the same library the scorer runs again to
// check the dossier byte for byte. vendor/makefun-frontend.ts must stay
// exactly as the kit shipped it.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const shotsDir = join(root, "screenshots");

// The grader runs this program twice and demands identical bytes both
// times; copying over the same files writes the same bytes every run.
mkdirSync(outDir, { recursive: true });
cpSync(join(root, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The caps are the scorer's own (see the kit's gate): at most 4
// screenshots of 256 KiB, at most 993 files and 16 MiB under app/, and
// the dossier text capped at 160 KiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
