// Boost-X entry runner (Node 22, standard library only, no network).
// Copies POSTS.json from the bot dir to the output dir, validating it first:
// it must parse as JSON with a `posts` array of 1-4 strings, each an
// https://x.com/ URL. Exit 0 on success, non-zero with a message otherwise.
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

const sourcePath = join(BOT_DIR, 'POSTS.json');
let raw: string;
try {
  raw = readFileSync(sourcePath, 'utf8');
} catch (err) {
  fail(`could not read ${sourcePath}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must hold a "posts" array of 1-4 entries');
}
for (const entry of posts) {
  if (typeof entry !== 'string' || !entry.startsWith('https://x.com/')) {
    fail(`bad post entry (expected an https://x.com/ URL string): ${String(entry)}`);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
} catch (err) {
  fail(`could not write ${join(OUTPUT_DIR, 'POSTS.json')}: ${(err as Error).message}`);
}
