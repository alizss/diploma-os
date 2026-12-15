import fs from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { listChapters, safeResolve } from './workspace.mjs';

const AI_TELLS = [
  { phrase: 'v današnjem hitro spreminjajočem se svetu', tip: 'Zamenjaj s konkretnim dejstvom ali podatkom.' },
  { phrase: 'ključno je poudariti', tip: 'Povej naravnost brez mašila.' },
  { phrase: 'pomembno je omeniti', tip: 'Začni stavek z glavno vsebino.' },
  { phrase: 'neprecenljivega pomena', tip: 'Uporabi natančnejši akademski izraz.' },
  { phrase: 'revolucionaren', tip: 'Izogibaj se marketinškim pridevnikom.' },
  { phrase: 'brezhibno', tip: 'Preveč splošno — opiši konkreten učinek.' },
  { phrase: 'in today\'s fast-paced world', tip: 'Replace with a concrete fact or citation.' },
  { phrase: 'it is crucial to note', tip: 'State the point directly.' },
  { phrase: 'delve into', tip: 'Use examine, analyze, or investigate.' },
  { phrase: 'tapestry', tip: 'Avoid generic AI metaphors.' },
  { phrase: 'game-changing', tip: 'Use measured academic phrasing.' },
  { phrase: 'seamless', tip: 'Describe the specific mechanism instead.' },
];

const COMMON_IGNORE = new Set([
  'PDF', 'URL', 'DOI', 'APA', 'HTML', 'CSS', 'CSV', 'PNG', 'JPG', 'DOCX',
  'SLO', 'ENG', 'TBD', 'OK', 'II', 'III', 'IV', 'VI', 'VII', 'RV1', 'RV2', 'RQ1', 'RQ2',
]);

function runPythonScript(scriptPath, args, cwd) {
  const candidates = process.platform === 'win32'
    ? [['py', ['-3', scriptPath, ...args]], ['python', [scriptPath, ...args]]]
    : [['python3', [scriptPath, ...args]], ['python', [scriptPath, ...args]]];

  return new Promise((resolve) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidates.length) {
        resolve({ available: false, stdout: '', stderr: '' });
        return;
      }
      const [cmd, cmdArgs] = candidates[idx++];
      execFile(cmd, cmdArgs, { cwd, timeout: 8000 }, (err, stdout, stderr) => {
        if (err && err.code === 'ENOENT') {
          tryNext();
          return;
        }
        resolve({ available: true, ok: !err, stdout: String(stdout || ''), stderr: String(stderr || '') });
      });
    };
    tryNext();
  });
}

export async function runQualityChecks(rootDir) {
  const t0 = Date.now();
  const chapters = await listChapters(rootDir);

  const acronymCounts = new Map();
  const acronymFirstChapter = new Map();
  const aiTellHits = [];
  const citationCounts = { total: 0, byChapter: [] };
  const numberMentions = new Map();

  for (const ch of chapters) {
    const content = await fs.readFile(safeResolve(rootDir, '04_Poglavja', ch.file), 'utf8');
    const lower = content.toLowerCase();

    // 1. Acronyms
    const matches = content.match(/\b[A-ZČŠŽ]{2,6}\b/g) || [];
    for (const acr of matches) {
      if (COMMON_IGNORE.has(acr)) continue;
      acronymCounts.set(acr, (acronymCounts.get(acr) || 0) + 1);
      if (!acronymFirstChapter.has(acr)) {
        const expandedRegex = new RegExp(`\\(${acr}\\)|${acr}\\s*\\(`, 'i');
        acronymFirstChapter.set(acr, { file: ch.file, expanded: expandedRegex.test(content) });
      }
    }

    // 2. AI tells
    for (const tell of AI_TELLS) {
      if (lower.includes(tell.phrase)) {
        aiTellHits.push({ chapter: ch.file, phrase: tell.phrase, tip: tell.tip });
      }
    }

    // 3. Inline citations (Author, 2024) or (Author et al., 2023)
    const cites = content.match(/\([A-ZČŠŽ][^()\n]{1,45},\s*(19|20)\d{2}[a-z]?\)/g) || [];
    citationCounts.total += cites.length;
    citationCounts.byChapter.push({ file: ch.file, title: ch.title, citations: cites.length, words: ch.words });

    // 4. Key percentage / metric mentions
    const pcts = content.match(/\b\d+(?:[.,]\d+)?\s*%/g) || [];
    for (const p of pcts) {
      const normalized = p.replace(/\s+/g, '');
      const list = numberMentions.get(normalized) || [];
      if (!list.includes(ch.file)) list.push(ch.file);
      numberMentions.set(normalized, list);
    }
  }

  const acronyms = [...acronymCounts.entries()]
    .map(([acronym, count]) => ({
      acronym,
      count,
      firstFile: acronymFirstChapter.get(acronym)?.file || '',
      expandedOnFirstUse: Boolean(acronymFirstChapter.get(acronym)?.expanded),
    }))
    .sort((a, b) => Number(a.expandedOnFirstUse) - Number(b.expandedOnFirstUse) || b.count - a.count)
    .slice(0, 40);

  // Also run real Python scripts if available
  const scriptsDir = safeResolve(rootDir, '.agents', 'skills', 'diploma-os', 'scripts');
  const [pyAcronyms, pyConsistency] = await Promise.all([
    runPythonScript(safeResolve(scriptsDir, 'check_acronyms.py'), ['04_Poglavja'], rootDir),
    runPythonScript(safeResolve(scriptsDir, 'check_consistency.py'), ['04_Poglavja'], rootDir),
  ]);

  return {
    durationMs: Date.now() - t0,
    totalWords: chapters.reduce((s, c) => s + c.words, 0),
    chapterCount: chapters.length,
    acronyms,
    unexpandedAcronyms: acronyms.filter((a) => !a.expandedOnFirstUse).length,
    aiTells: aiTellHits,
    citations: citationCounts,
    metrics: [...numberMentions.entries()].slice(0, 20).map(([value, files]) => ({ value, files })),
    pythonScripts: {
      available: pyAcronyms.available || pyConsistency.available,
      acronymsOutput: pyAcronyms.stdout.trim(),
      consistencyOutput: pyConsistency.stdout.trim(),
    },
  };
}
