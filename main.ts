import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Copy the front-page image next to this script into the output directory.
// Pure Node, no network, deterministic: the same input always yields the
// same output bytes.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Competition cap: the entry image must fit in 1 MiB. Fail fast before
// copying anything so an oversized input can never produce an output.
const MAX_BYTES = 1048576;
const srcPath = join(here, "entry.png");
const srcSize = statSync(srcPath).size;
if (srcSize > MAX_BYTES) {
  throw new Error(
    `entry.png is ${srcSize} bytes, over the 1 MiB (${MAX_BYTES} byte) cap`,
  );
}

mkdirSync(outDir, { recursive: true });
const destPath = join(outDir, "entry.png");
copyFileSync(srcPath, destPath);

// Integrity gate: the copied output must exist and be byte-for-byte the
// same size as the source, otherwise the run is not a valid entry.
const destSize = statSync(destPath).size;
if (destSize !== srcSize) {
  throw new Error(
    `output verification failed: copied entry.png is ${destSize} bytes, expected ${srcSize} bytes`,
  );
}
