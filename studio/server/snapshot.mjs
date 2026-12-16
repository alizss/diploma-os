import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSnapshot } from './workspace.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = process.env.DIPLOMA_OS_ROOT
  ? path.resolve(process.env.DIPLOMA_OS_ROOT)
  : path.resolve(STUDIO_DIR, '..');

const note = process.argv.slice(2).join(' ').trim() || 'Before mentor revisions';

const snap = await createSnapshot(ROOT_DIR, { note, dedupe: true });
console.log(`Saved snapshot ${snap.label}${snap.note ? ` — ${snap.note}` : ''} (${snap.chapterCount} chapters, ${snap.totalWords} words)`);
