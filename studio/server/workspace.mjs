import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';

export const FOLDERS = [
  { id: 'official', dir: '00_Uradni_dokumenti', labelSl: 'Uradni dokumenti', labelEn: 'Official documents', descSl: 'Dispozicija, prijava teme, sklep', descEn: 'Disposition, proposal, approval' },
  { id: 'rules', dir: '01_Pravila_fakultete', labelSl: 'Pravila fakultete', labelEn: 'Faculty rules', descSl: 'Navodila PDF, Word predloga, AI pravila', descEn: 'Guidelines PDF, Word template, AI policy' },
  { id: 'mentor', dir: '02_Primeri_mentorja', labelSl: 'Primeri mentorja', labelEn: 'Mentor examples', descSl: '2–3 nedavne diplomske z DKUM/RUL', descEn: '2–3 recent theses by your advisor' },
  { id: 'literature', dir: '03_Literatura', labelSl: 'Literatura in viri', labelEn: 'Literature & sources', descSl: 'Članki PDF, knjige, poročila', descEn: 'Paper PDFs, books, reports' },
  { id: 'data', dir: '05_Podatki_in_slike', labelSl: 'Podatki in slike', labelEn: 'Data & figures', descSl: 'Excel, ankete, grafi, PNG slike', descEn: 'Excel, surveys, charts, PNG figures' },
  { id: 'exports', dir: '06_Oddaja_in_zagovor', labelSl: 'Oddaja in izvozi', labelEn: 'Submissions & exports', descSl: 'Izvožene Word (.docx) verzije, zagovor', descEn: 'Exported Word (.docx) builds, defense' },
  { id: 'system', dir: '_sistem', labelSl: 'AI spomin (_sistem)', labelEn: 'AI memory (_sistem)', descSl: 'Kontekst, pravila, viri, napredek', descEn: 'Context, rules, sources, progress' },
];

export const DEFAULT_CHAPTERS_SL = [
  { file: '00_povzetek.md', title: 'Povzetek in ključne besede', target: 350, content: '# Povzetek\n\n*Napiši povzetek na koncu (približno 150–250 besed): problem, namen, uporabljene metode, ključni rezultati in prispevek naloge.*\n\n**Ključne besede:** beseda 1, beseda 2, beseda 3, beseda 4, beseda 5.\n\n## Abstract\n\n*English version of the abstract goes here.*\n\n**Keywords:** keyword 1, keyword 2, keyword 3, keyword 4, keyword 5.\n' },
  { file: '01_uvod.md', title: '1. Uvod', target: 450, content: '# 1. Uvod\n\nUvod predstavi širši kontekst problema, zakaj je tema aktualna in kakšen je glavni namen zaključnega dela.\n\n## 1.1 Opredelitev problema\n\nOpiši konkreten izziv ali vrzel v praksi oziroma literaturi.\n\n## 1.2 Namen, cilji in struktura naloge\n\nNamen naloge je ...\n' },
  { file: '02_metodologija.md', title: '2. Metodologija', target: 700, content: '# 2. Metodologija\n\n## 2.1 Raziskovalna vprašanja\n\n- **RV1:** ...\n- **RV2:** ...\n\n## 2.2 Metode dela in zbiranja podatkov\n\nOpiši uporabljene metode (pregled literature, študija primera, anketa, analiza podatkov) ter omejitve.\n' },
  { file: '03_teorija_1.md', title: '3. Teoretična izhodišča', target: 3500, content: '# 3. Teoretična izhodišča\n\nZačni pisati tukaj — teorija je najlažji začetek, ker se opira neposredno na preverjene vire v mapi Literatura.\n\n## 3.1 Temeljni pojmi\n\nTukaj sintetiziraj ključne definicije iz preverjenih virov.\n\n## 3.2 Pregled obstoječih raziskav\n\nPrimerjaj različne poglede avtorjev namesto preprostega naštevanja.\n' },
  { file: '04_teorija_2.md', title: '4. Napredni pristopi in rešitve', target: 3000, content: '# 4. Napredni pristopi in rešitve\n\n## 4.1 Sodobne metode in orodja\n\n## 4.2 Kritična primerjava pristopov\n\n| Kriterij | Pristop A | Pristop B |\n| --- | --- | --- |\n| Prednosti | ... | ... |\n| Omejitve | ... | ... |\n' },
  { file: '05_analiza.md', title: '5. Empirični del in analiza stanja', target: 3500, content: '# 5. Empirični del in analiza stanja\n\n## 5.1 Predstavitev obravnavanega okolja\n\n## 5.2 Analiza obstoječega stanja\n\nPredstavi realne podatke, meritve ali rezultate ankete.\n' },
  { file: '06_predlog.md', title: '6. Predlog izboljšav in razprava', target: 3000, content: '# 6. Predlog izboljšav in razprava\n\n## 6.1 Predlagana rešitev\n\n## 6.2 Ocena učinkov in tveganj\n\n## 6.3 Omejitve raziskave in nadaljnje delo\n\nVsaka kakovostna naloga odkrito opredeli svoje omejitve.\n' },
  { file: '07_zakljucek.md', title: '7. Zaključek', target: 500, content: '# 7. Zaključek\n\nPovzemi odgovore na raziskovalna vprašanja iz poglavja 2, ključne ugotovitve ter praktični prispevek dela.\n' },
];

export const DEFAULT_CHAPTERS_EN = [
  { file: '00_povzetek.md', title: 'Abstract & Keywords', target: 350, content: '# Abstract\n\n*Write the abstract last (150–250 words): problem, purpose, methodology, key results, and contribution.*\n\n**Keywords:** keyword 1, keyword 2, keyword 3, keyword 4, keyword 5.\n' },
  { file: '01_uvod.md', title: '1. Introduction', target: 450, content: '# 1. Introduction\n\nIntroduce the broader context of the problem, why it matters today, and the main purpose of your thesis.\n\n## 1.1 Problem Statement\n\nDescribe the concrete gap in practice or literature.\n\n## 1.2 Purpose, Goals & Structure\n\nThe purpose of this thesis is to ...\n' },
  { file: '02_metodologija.md', title: '2. Methodology', target: 700, content: '# 2. Methodology\n\n## 2.1 Research Questions\n\n- **RQ1:** ...\n- **RQ2:** ...\n\n## 2.2 Methods & Data Collection\n\nDescribe the methods used (literature review, case study, survey, data analysis) and scope limitations.\n' },
  { file: '03_teorija_1.md', title: '3. Theoretical Background', target: 3500, content: '# 3. Theoretical Background\n\nStart writing here — theory builds directly on verified sources in your Literature folder.\n\n## 3.1 Core Concepts\n\nSynthesize definitions across verified peer-reviewed sources.\n\n## 3.2 Review of Existing Research\n\nCompare perspectives rather than listing summaries one by one.\n' },
  { file: '04_teorija_2.md', title: '4. Methods & Modern Approaches', target: 3000, content: '# 4. Methods & Modern Approaches\n\n## 4.1 Contemporary Frameworks\n\n## 4.2 Critical Comparison\n\n| Criterion | Approach A | Approach B |\n| --- | --- | --- |\n| Strengths | ... | ... |\n| Limitations | ... | ... |\n' },
  { file: '05_analiza.md', title: '5. Empirical Analysis', target: 3500, content: '# 5. Empirical Analysis\n\n## 5.1 Case / Sample Context\n\n## 5.2 Findings & Current State\n\nPresent real data, observations, or survey results clearly.\n' },
  { file: '06_predlog.md', title: '6. Proposed Solution & Discussion', target: 3000, content: '# 6. Proposed Solution & Discussion\n\n## 6.1 Proposed Improvements\n\n## 6.2 Expected Impact & Risks\n\n## 6.3 Limitations & Future Work\n\nState methodological and practical limitations transparently.\n' },
  { file: '07_zakljucek.md', title: '7. Conclusion', target: 500, content: '# 7. Conclusion\n\nDirectly answer each research question from Chapter 2 and summarize your practical contribution.\n' },
];

export function safeResolve(rootDir, ...segments) {
  const root = path.resolve(rootDir);
  const resolved = path.resolve(root, ...segments);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new Error('Path traversal blocked');
  }
  return resolved;
}

export function sanitizeFilename(name) {
  const base = path.basename(String(name || 'file')).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').trim();
  return base || `file_${Date.now()}`;
}

export function countWords(md) {
  if (!md) return 0;
  const cleaned = md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~|\[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').filter(Boolean).length;
}

export function extractTitle(md, fallback) {
  const match = String(md || '').match(/^#\s+(.+)$/m);
  if (match && match[1]) {
    return match[1].replace(/[*_`]/g, '').trim();
  }
  return fallback.replace(/\.md$/i, '').replace(/^\d+_/, '').replace(/_/g, ' ');
}

export async function readTextSafe(filePath, fallback = '') {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch {
    return fallback;
  }
}

export async function listChapters(rootDir) {
  const chaptersDir = safeResolve(rootDir, '04_Poglavja');
  await fs.mkdir(chaptersDir, { recursive: true });
  const entries = await fs.readdir(chaptersDir, { withFileTypes: true });
  const mdFiles = entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.md') && e.name.toLowerCase() !== 'readme.md')
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const progressMd = await readTextSafe(safeResolve(rootDir, '_sistem', 'PROGRESS.md'));
  const statusMap = new Map();
  for (const line of progressMd.split('\n')) {
    const m = line.match(/`([^`]+\.md)`.*?`(\[[^\]]+\])`/);
    if (m) statusMap.set(m[1], m[2]);
  }

  const chapters = await Promise.all(
    mdFiles.map(async (file) => {
      const fullPath = safeResolve(chaptersDir, file);
      const [content, stat] = await Promise.all([fs.readFile(fullPath, 'utf8'), fs.stat(fullPath)]);
      const words = countWords(content);
      return {
        file,
        title: extractTitle(content, file),
        words,
        pages: Math.max(0.1, Math.round((words / 300) * 10) / 10),
        status: statusMap.get(file) || (words > 250 ? '[→]' : '[ ]'),
        updatedAt: stat.mtime.toISOString(),
        size: stat.size,
      };
    })
  );

  return chapters;
}

export async function getAllChaptersWithContent(rootDir) {
  const summaries = await listChapters(rootDir);
  const full = await Promise.all(
    summaries.map(async (ch) => {
      const content = await fs.readFile(safeResolve(rootDir, '04_Poglavja', ch.file), 'utf8');
      const headings = [];
      for (const line of content.split('\n')) {
        const m = line.match(/^(#{1,3})\s+(.+)$/);
        if (m) {
          headings.push({
            level: m[1].length,
            text: m[2].replace(/[*_`]/g, '').trim(),
          });
        }
      }
      return { ...ch, content, headings };
    })
  );
  return full;
}

export async function getChapter(rootDir, file) {
  const clean = sanitizeFilename(file);
  if (!clean.toLowerCase().endsWith('.md')) throw new Error('Invalid chapter filename');
  const fullPath = safeResolve(rootDir, '04_Poglavja', clean);
  const [content, stat] = await Promise.all([fs.readFile(fullPath, 'utf8'), fs.stat(fullPath)]);
  return {
    file: clean,
    title: extractTitle(content, clean),
    content,
    words: countWords(content),
    updatedAt: stat.mtime.toISOString(),
  };
}

export async function saveChapter(rootDir, file, content) {
  const clean = sanitizeFilename(file);
  if (!clean.toLowerCase().endsWith('.md')) throw new Error('Invalid chapter filename');
  const fullPath = safeResolve(rootDir, '04_Poglavja', clean);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, String(content ?? ''), 'utf8');
  const stat = await fs.stat(fullPath);
  const words = countWords(content);
  return {
    file: clean,
    title: extractTitle(content, clean),
    words,
    pages: Math.max(0.1, Math.round((words / 300) * 10) / 10),
    updatedAt: stat.mtime.toISOString(),
  };
}

export async function createChapter(rootDir, fileName, title) {
  let clean = sanitizeFilename(fileName || title || 'novo_poglavje');
  if (!clean.toLowerCase().endsWith('.md')) clean = `${clean.toLowerCase().replace(/\s+/g, '_')}.md`;
  const fullPath = safeResolve(rootDir, '04_Poglavja', clean);
  try {
    await fs.access(fullPath);
    throw new Error('Chapter already exists');
  } catch (err) {
    if (err && err.message === 'Chapter already exists') throw err;
  }
  const heading = title?.trim() || extractTitle('', clean);
  const initial = `# ${heading}\n\n`;
  await fs.writeFile(fullPath, initial, 'utf8');
  return getChapter(rootDir, clean);
}

export async function seedDefaultChapters(rootDir, lang = 'sl') {
  const list = lang === 'en' ? DEFAULT_CHAPTERS_EN : DEFAULT_CHAPTERS_SL;
  const chaptersDir = safeResolve(rootDir, '04_Poglavja');
  await fs.mkdir(chaptersDir, { recursive: true });
  const created = [];
  for (const item of list) {
    const p = safeResolve(chaptersDir, item.file);
    try {
      await fs.access(p);
    } catch {
      await fs.writeFile(p, item.content, 'utf8');
      created.push(item.file);
    }
  }
  return { created, chapters: await listChapters(rootDir) };
}

export async function listDropFolders(rootDir) {
  const results = await Promise.all(
    FOLDERS.map(async (folder) => {
      const dirPath = safeResolve(rootDir, folder.dir);
      await fs.mkdir(dirPath, { recursive: true });
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const files = [];
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        if (entry.name.startsWith('.') || entry.name.startsWith('~$')) continue;
        if (entry.name.toLowerCase() === 'readme.md') continue;
        const stat = await fs.stat(safeResolve(dirPath, entry.name));
        files.push({
          name: entry.name,
          size: stat.size,
          ext: path.extname(entry.name).toLowerCase().replace('.', ''),
          updatedAt: stat.mtime.toISOString(),
        });
      }
      files.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      return { ...folder, files };
    })
  );
  return results;
}

export async function syncAssetsInventoryToContext(rootDir) {
  const contextPath = safeResolve(rootDir, '_sistem', 'CONTEXT.md');
  let raw = await readTextSafe(contextPath);
  if (!raw) return;

  const folders = await listDropFolders(rootDir);
  const byId = new Map(folders.map((f) => [f.id, f.files]));

  const rowFor = (dir, files, minCount = 1) => {
    const count = files.length;
    const status = count >= minCount ? '`✅ Have`' : count > 0 ? '`⏳ Partial`' : '`⏳ Need`';
    const note = count > 0 ? files.slice(0, 3).map((f) => f.name).join(', ') + (count > 3 ? ` (+${count - 3})` : '') : '';
    return { dir, status, note };
  };

  const rows = [
    ['Topic Proposal / Dispozicija & Sklep', rowFor('00_Uradni_dokumenti/', byId.get('official') || [], 1)],
    ['Latest Faculty Rules PDF & Word Template', rowFor('01_Pravila_fakultete/', byId.get('rules') || [], 2)],
    ['2–3 Recent Mentor Theses (DKUM/RUL)', rowFor('02_Primeri_mentorja/', byId.get('mentor') || [], 2)],
    ['Literature PDFs', rowFor('03_Literatura/', byId.get('literature') || [], 3)],
    ['Raw Data / Interviews / Survey / Charts', rowFor('05_Podatki_in_slike/', byId.get('data') || [], 1)],
    ['Existing Draft / Word Versions', rowFor('06_Oddaja_in_zagovor/', byId.get('exports') || [], 1)],
  ];

  const tableLines = [
    '## Student Assets Inventory (Auto-tracked by AI)',
    '',
    '| Asset | Folder | Status (`✅ Have` / `⏳ Need` / `N/A`) | Notes |',
    '|-------|--------|----------------------------------------|-------|',
    ...rows.map(([label, r]) => `| ${label} | \`${r.dir}\` | ${r.status} | ${r.note} |`),
  ].join('\n');

  const sectionRegex = /## Student Assets Inventory[\s\S]*?(?=\n---|\n## |$)/;
  if (sectionRegex.test(raw)) {
    raw = raw.replace(sectionRegex, tableLines + '\n');
    await fs.writeFile(contextPath, raw, 'utf8');
  }
}

export function buildAssetReadiness(meta, folders, chapters, sources) {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const filesOf = (id) => byId.get(id)?.files || [];

  const officialFiles = filesOf('official');
  const rulesFiles = filesOf('rules');
  const mentorFiles = filesOf('mentor');
  const litFiles = filesOf('literature');
  const dataFiles = filesOf('data');
  const exportFiles = filesOf('exports');

  const hasRulesPdf = rulesFiles.some((f) => f.ext === 'pdf');
  const hasWordTemplate = rulesFiles.some((f) => f.ext === 'docx' || f.ext === 'doc');

  const items = [
    {
      id: 'official',
      folderId: 'official',
      dir: '00_Uradni_dokumenti',
      labelSl: 'Dispozicija in prijava teme',
      labelEn: 'Disposition & topic proposal',
      required: true,
      status: officialFiles.length >= 1 ? 'have' : 'missing',
      hintSl: officialFiles.length >= 1
        ? `${officialFiles.length} dat.`
        : 'Dodaj dispozicijo ali sklep o temi (PDF / DOCX)',
      hintEn: officialFiles.length >= 1
        ? `${officialFiles.length} file(s)`
        : 'Add your approved topic proposal or disposition (PDF / DOCX)',
      files: officialFiles,
    },
    {
      id: 'rules',
      folderId: 'rules',
      dir: '01_Pravila_fakultete',
      labelSl: 'Pravila fakultete (PDF) + Word predloga (.docx)',
      labelEn: 'Faculty rules (PDF) + official Word template (.docx)',
      required: true,
      status: hasRulesPdf && hasWordTemplate ? 'have' : rulesFiles.length > 0 ? 'partial' : 'missing',
      hintSl: hasRulesPdf && hasWordTemplate
        ? 'Imaš pravila PDF in uradno Word predlogo'
        : hasRulesPdf
          ? 'Imaš PDF pravila — manjka še uradna Word predloga (.docx)'
          : hasWordTemplate
            ? 'Imaš Word predlogo — manjkajo še PDF navodila fakultete'
            : 'Manjkata PDF navodila fakultete in uradna Word (.docx) predloga',
      hintEn: hasRulesPdf && hasWordTemplate
        ? 'Both rules PDF and official Word template present'
        : hasRulesPdf
          ? 'Rules PDF present — official Word template (.docx) still missing'
          : hasWordTemplate
            ? 'Word template present — faculty rules PDF still missing'
            : 'Missing both faculty guidelines PDF and official Word (.docx) template',
      files: rulesFiles,
    },
    {
      id: 'mentor',
      folderId: 'mentor',
      dir: '02_Primeri_mentorja',
      labelSl: 'Primeri diplomskih mentorja (2–3 PDF z DKUM/RUL)',
      labelEn: 'Recent mentor theses (2–3 PDFs from repository)',
      required: true,
      status: mentorFiles.length >= 2 ? 'have' : mentorFiles.length === 1 ? 'partial' : 'missing',
      hintSl: mentorFiles.length >= 2
        ? `${mentorFiles.length} primerov — AI lahko izvleče slog mentorja`
        : mentorFiles.length === 1
          ? 'Imaš 1 primer — dodaj še 1–2 novejši diplomski svojega mentorja'
          : 'Manjkajo 2–3 nedavne diplomske tvojega mentorja (AI ti lahko poišče linke)',
      hintEn: mentorFiles.length >= 2
        ? `${mentorFiles.length} examples — ready for mentor style extraction`
        : mentorFiles.length === 1
          ? '1 example added — add 1–2 more recent theses by your advisor'
          : 'Missing 2–3 recent theses by your advisor (AI can find direct links)',
      files: mentorFiles,
    },
    {
      id: 'literature',
      folderId: 'literature',
      dir: '03_Literatura',
      labelSl: 'Znanstvena literatura in viri (PDF članki)',
      labelEn: 'Peer-reviewed literature & sources (PDFs)',
      required: true,
      status: litFiles.length >= 3 || sources.length >= 3 ? 'have' : litFiles.length > 0 || sources.length > 0 ? 'partial' : 'missing',
      hintSl: litFiles.length >= 3
        ? `${litFiles.length} PDF člankov · ${sources.length} preverjenih virov v SOURCES.md`
        : `Trenutno ${litFiles.length} PDF-jev (priporočeno vsaj 3–5 za začetek poglavja 3)`,
      hintEn: litFiles.length >= 3
        ? `${litFiles.length} PDFs · ${sources.length} verified in SOURCES.md`
        : `Currently ${litFiles.length} PDFs (recommended at least 3–5 to start theory)`,
      files: litFiles,
    },
    {
      id: 'data',
      folderId: 'data',
      dir: '05_Podatki_in_slike',
      labelSl: 'Podatki, ankete, intervjuji ali grafi',
      labelEn: 'Empirical data, surveys, interviews, or figures',
      required: false,
      status: dataFiles.length >= 1 ? 'have' : 'optional',
      hintSl: dataFiles.length >= 1
        ? `${dataFiles.length} dat. pripravljenih za empirični del`
        : 'Neobvezno za teoretično nalogo; za empirično dodaj Excel, CSV ali slike',
      hintEn: dataFiles.length >= 1
        ? `${dataFiles.length} file(s) ready for empirical chapter`
        : 'Optional for theoretical theses; add Excel, CSV, or figures if empirical',
      files: dataFiles,
    },
    {
      id: 'exports',
      folderId: 'exports',
      dir: '06_Oddaja_in_zagovor',
      labelSl: 'Obstoječi Word osnutki / verzije za oddajo',
      labelEn: 'Existing Word drafts / submission versions',
      required: false,
      status: exportFiles.length >= 1 ? 'have' : 'optional',
      hintSl: exportFiles.length >= 1
        ? `${exportFiles.length} dat. (${exportFiles[0].name})`
        : 'Če že imaš delno napisan Word osnutek, ga spusti sem za AI pregled',
      hintEn: exportFiles.length >= 1
        ? `${exportFiles.length} file(s) (${exportFiles[0].name})`
        : 'If you already have a partial Word draft, drop it here for an AI audit',
      files: exportFiles,
    },
  ];

  const missingSl = [];
  const missingEn = [];
  for (const item of items) {
    if (item.required && item.status !== 'have') {
      missingSl.push(`${item.labelSl} (${item.hintSl})`);
      missingEn.push(`${item.labelEn} (${item.hintEn})`);
    }
  }

  const requiredItems = items.filter((i) => i.required);
  const doneRequired = requiredItems.filter((i) => i.status === 'have').length;
  const totalRequired = requiredItems.length;

  return {
    items,
    doneRequired,
    totalRequired,
    pct: totalRequired ? Math.round((doneRequired / totalRequired) * 100) : 100,
    missingSl,
    missingEn,
  };
}

export async function uploadToFolder(rootDir, folderId, fileName, buffer) {
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) throw new Error('Unknown folder');
  const clean = sanitizeFilename(fileName);
  const dirPath = safeResolve(rootDir, folder.dir);
  await fs.mkdir(dirPath, { recursive: true });
  const dest = safeResolve(dirPath, clean);
  await fs.writeFile(dest, buffer);
  const stat = await fs.stat(dest);
  await syncAssetsInventoryToContext(rootDir);
  return {
    folderId,
    dir: folder.dir,
    name: clean,
    size: stat.size,
    ext: path.extname(clean).toLowerCase().replace('.', ''),
    updatedAt: stat.mtime.toISOString(),
  };
}

export async function deleteFolderFile(rootDir, folderId, fileName) {
  const folder = FOLDERS.find((f) => f.id === folderId);
  if (!folder) throw new Error('Unknown folder');
  const clean = sanitizeFilename(fileName);
  if (clean.toLowerCase() === 'readme.md') throw new Error('Cannot delete README');
  const dest = safeResolve(rootDir, folder.dir, clean);
  await fs.unlink(dest);
  await syncAssetsInventoryToContext(rootDir);
  return { ok: true };
}

export function parseContextMetadata(md) {
  const getField = (label) => {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = md.match(new RegExp(`\\*\\*${escaped}:\\*\\*\\s*\`?([^\\n\`]+)\`?`, 'i'));
    if (!m) return '';
    const val = m[1].trim();
    if (/^\[TBD/i.test(val)) return '';
    return val;
  };
  return {
    status: getField('Status') || 'NOT_STARTED',
    phase: getField('Current Phase') || 'Phase 1 — Onboarding',
    nextStep: getField('Next Exact Step') || '',
    language: getField('Language (UI / Thesis)'),
    university: getField('University & Faculty'),
    program: getField('Study Program / Major (Smer) & Degree Level'),
    titleLocal: getField('Thesis Title (Local)'),
    titleEn: getField('Thesis Title (English)'),
    advisor: getField('Advisor (Mentor) & Co-Advisor'),
    thesisType: getField('Thesis Type'),
    anonymization: getField('Anonymization Required'),
    format: getField('Target Final Format') || 'Word .docx',
    deadline: getField('Official / Personal Deadline'),
  };
}

export async function readContext(rootDir) {
  const contextPath = safeResolve(rootDir, '_sistem', 'CONTEXT.md');
  const raw = await readTextSafe(contextPath);
  return { raw, meta: parseContextMetadata(raw) };
}

export async function updateContextMetadata(rootDir, updates) {
  const contextPath = safeResolve(rootDir, '_sistem', 'CONTEXT.md');
  let raw = await readTextSafe(contextPath);
  const map = [
    ['Status', updates.status, true],
    ['Current Phase', updates.phase, true],
    ['Next Exact Step', updates.nextStep, true],
    ['Language (UI / Thesis)', updates.language, false],
    ['University & Faculty', updates.university, false],
    ['Study Program / Major (Smer) & Degree Level', updates.program, false],
    ['Thesis Title (Local)', updates.titleLocal, false],
    ['Thesis Title (English)', updates.titleEn, false],
    ['Advisor (Mentor) & Co-Advisor', updates.advisor, false],
    ['Thesis Type', updates.thesisType, false],
    ['Anonymization Required', updates.anonymization, false],
    ['Target Final Format', updates.format, false],
    ['Official / Personal Deadline', updates.deadline, false],
  ];

  for (const [label, value, backtick] of map) {
    if (value === undefined) continue;
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(- \\*\\*${escaped}:\\*\\*)\\s*[^\\n]*`, 'i');
    const formatted = value ? (backtick ? `\`${value}\`` : `\`${value}\``) : '`[TBD]`';
    if (regex.test(raw)) {
      raw = raw.replace(regex, `$1 ${formatted}`);
    }
  }

  await fs.writeFile(contextPath, raw, 'utf8');
  return { raw, meta: parseContextMetadata(raw) };
}

// --- Snapshots (v1, v2, v3...) ---
const VERSIONS_DIR = '_sistem/.versions';

export async function listSnapshots(rootDir) {
  const base = safeResolve(rootDir, VERSIONS_DIR);
  await fs.mkdir(base, { recursive: true });
  const indexPath = safeResolve(base, 'index.json');
  try {
    const raw = await fs.readFile(indexPath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function createSnapshot(rootDir, { label, note, dedupe } = {}) {
  const base = safeResolve(rootDir, VERSIONS_DIR);
  await fs.mkdir(base, { recursive: true });
  const existing = await listSnapshots(rootDir);
  const chapters = await listChapters(rootDir);

  // If dedupe is enabled (e.g. repeated Copy-for-Word clicks), skip creating an identical snapshot
  if (dedupe && existing.length > 0) {
    const latest = existing[0];
    let identical = latest.chapterCount === chapters.length;
    if (identical) {
      for (const ch of chapters) {
        const cur = await fs.readFile(safeResolve(rootDir, '04_Poglavja', ch.file), 'utf8');
        const prev = await readTextSafe(safeResolve(base, latest.id, ch.file), null);
        if (prev !== cur) {
          identical = false;
          break;
        }
      }
    }
    if (identical) return latest;
  }

  const nextNum = existing.length + 1;
  const id = `v${nextNum}`;
  const snapLabel = label?.trim() || id;
  const snapDir = safeResolve(base, id);
  await fs.mkdir(snapDir, { recursive: true });

  let totalWords = 0;
  const chapterMeta = [];

  for (const ch of chapters) {
    const content = await fs.readFile(safeResolve(rootDir, '04_Poglavja', ch.file), 'utf8');
    await fs.writeFile(safeResolve(snapDir, ch.file), content, 'utf8');
    totalWords += ch.words;
    chapterMeta.push({ file: ch.file, title: ch.title, words: ch.words });
  }

  const record = {
    id,
    label: snapLabel,
    note: note?.trim() || '',
    createdAt: new Date().toISOString(),
    totalWords,
    chapterCount: chapters.length,
    chapters: chapterMeta,
  };

  const next = [record, ...existing];
  await fs.writeFile(safeResolve(base, 'index.json'), JSON.stringify(next, null, 2), 'utf8');
  return record;
}

export async function renameSnapshot(rootDir, snapshotId, note) {
  const base = safeResolve(rootDir, VERSIONS_DIR);
  const existing = await listSnapshots(rootDir);
  const cleanId = sanitizeFilename(snapshotId);
  let updated = null;
  const next = existing.map((sn) => {
    if (sn.id === cleanId) {
      updated = { ...sn, note: String(note ?? '').trim() };
      return updated;
    }
    return sn;
  });
  if (!updated) throw new Error('Snapshot not found');
  await fs.writeFile(safeResolve(base, 'index.json'), JSON.stringify(next, null, 2), 'utf8');
  return updated;
}

export async function getSnapshotChapter(rootDir, snapshotId, file) {
  const cleanId = sanitizeFilename(snapshotId);
  const cleanFile = sanitizeFilename(file);
  const p = safeResolve(rootDir, VERSIONS_DIR, cleanId, cleanFile);
  const content = await readTextSafe(p, '');
  return { snapshotId: cleanId, file: cleanFile, content };
}

export async function restoreSnapshotChapter(rootDir, snapshotId, file) {
  const { content } = await getSnapshotChapter(rootDir, snapshotId, file);
  return saveChapter(rootDir, file, content);
}

// --- Mentor Tickets ---
export async function listMentorTickets(rootDir) {
  const logPath = safeResolve(rootDir, '_sistem', 'MENTOR_FEEDBACK_LOG.md');
  const raw = await readTextSafe(logPath);
  const tickets = [];
  const lines = raw.split('\n');
  let currentRound = 'Round #1';
  let inComment = false;
  const verbatimByRound = new Map();
  let inVerbatim = false;

  for (const line of lines) {
    if (line.includes('<!--')) inComment = true;
    if (line.includes('-->')) {
      inComment = false;
      continue;
    }
    if (inComment) continue;

    const roundMatch = line.match(/^##\s+(.+)$/);
    if (roundMatch) {
      currentRound = roundMatch[1].trim();
      inVerbatim = false;
      continue;
    }

    if (/^###\s+.*(verbatim|original|sporočil|mail|feedback|komentar)/i.test(line)) {
      inVerbatim = true;
      continue;
    }
    if (/^###\s+/.test(line)) {
      inVerbatim = false;
    }

    if (inVerbatim && line.trimStart().startsWith('>')) {
      const cleaned = line.replace(/^\s*>\s?/, '');
      if (!verbatimByRound.has(currentRound)) verbatimByRound.set(currentRound, []);
      verbatimByRound.get(currentRound).push(cleaned);
    }

    const rowMatch = line.match(/^\|\s*(M\d+)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*`?(\[[ xX]\])`?\s*\|/);
    if (rowMatch) {
      tickets.push({
        id: rowMatch[1].trim(),
        summary: rowMatch[2].trim(),
        chapters: rowMatch[3].trim(),
        priority: rowMatch[4].trim(),
        done: rowMatch[5].toLowerCase() === '[x]',
        round: currentRound,
      });
    }
  }

  const rounds = [...verbatimByRound.entries()]
    .map(([round, textLines]) => ({ round, verbatim: textLines.join('\n').trim() }))
    .filter((r) => r.verbatim.length > 0);

  return { raw, tickets, rounds };
}

export async function addMentorFeedback(rootDir, { roundTitle, emailText, chapterHint }) {
  const logPath = safeResolve(rootDir, '_sistem', 'MENTOR_FEEDBACK_LOG.md');
  const existing = await listMentorTickets(rootDir);
  let nextNum = existing.tickets.length + 1;
  const dateStr = new Date().toISOString().slice(0, 10);

  // Split email text into clean actionable lines
  const candidateLines = String(emailText || '')
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\d.)]+\s*/, '').trim())
    .filter((l) => l.length > 6);

  const items = candidateLines.length > 0 ? candidateLines : [String(emailText || '').trim()].filter(Boolean);
  if (items.length === 0) throw new Error('Empty feedback');

  const heading = roundTitle?.trim() || `Feedback Round #${Math.max(1, new Set(existing.tickets.map((t) => t.round)).size + 1)} (${dateStr})`;
  const rows = items.map((item) => {
    const id = `M${nextNum++}`;
    const safeSummary = item.replace(/\|/g, '/').slice(0, 220);
    return `| ${id} | ${safeSummary} | ${chapterHint || 'All'} | Normal | \`[ ]\` |`;
  });

  const block = [
    '',
    `## ${heading}`,
    `- **Date Received:** ${dateStr}`,
    '- **Status:** In Revision',
    '',
    '### Verbatim Advisor Feedback',
    ...String(emailText || '')
      .trim()
      .split('\n')
      .map((l) => `> ${l}`),
    '',
    '### Numbered Tickets',
    '| ID | Summary | Chapters | Priority | Status |',
    '|----|---------|----------|----------|--------|',
    ...rows,
    '',
  ].join('\n');

  const raw = await readTextSafe(logPath);
  await fs.writeFile(logPath, raw.trimEnd() + '\n' + block, 'utf8');
  return listMentorTickets(rootDir);
}

export async function toggleMentorTicket(rootDir, ticketId) {
  const logPath = safeResolve(rootDir, '_sistem', 'MENTOR_FEEDBACK_LOG.md');
  let raw = await readTextSafe(logPath);
  const escaped = ticketId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^\\|\\s*${escaped}\\s*\\|[^\\n]*\\|\\s*\`?)(\\[[ xX]\\])(\`?\\s*\\|)`, 'm');
  if (!regex.test(raw)) throw new Error('Ticket not found');
  raw = raw.replace(regex, (_, pre, status, post) => {
    const next = status.toLowerCase() === '[x]' ? '[ ]' : '[x]';
    return `${pre}${next}${post}`;
  });
  await fs.writeFile(logPath, raw, 'utf8');
  return listMentorTickets(rootDir);
}

// --- Sources ---
export async function listSources(rootDir) {
  const sourcesPath = safeResolve(rootDir, '_sistem', 'SOURCES.md');
  const raw = await readTextSafe(sourcesPath);
  const stripped = raw.replace(/<!--[\s\S]*?-->/g, '');
  const sources = [];
  const blocks = stripped.split(/^##\s+/m).slice(1);
  for (const block of blocks) {
    const lines = block.split('\n');
    const title = (lines[0] || '').trim();
    const refMatch = block.match(/\*\*Full Reference:\*\*\s*(.+)/i);
    const verMatch = block.match(/\*\*Verification:\*\*\s*(.+)/i);
    const whereMatch = block.match(/\*\*Where to Cite:\*\*\s*(.+)/i);
    const claims = [...block.matchAll(/^\s+-\s+(.+)$/gm)].map((m) => m[1].trim());
    if (title) {
      sources.push({
        title,
        reference: refMatch ? refMatch[1].trim() : '',
        verification: verMatch ? verMatch[1].trim().replace(/`/g, '') : '',
        chapters: whereMatch ? whereMatch[1].trim().replace(/`/g, '') : '',
        claims,
      });
    }
  }
  return { raw, sources };
}

export async function addSource(rootDir, { title, reference, verification, chapters, claim }) {
  const sourcesPath = safeResolve(rootDir, '_sistem', 'SOURCES.md');
  const existing = await listSources(rootDir);
  const idx = existing.sources.length + 1;
  const block = [
    '',
    `## ${idx}. ${String(title || '').trim()}`,
    `- **Full Reference:** ${String(reference || title || '').trim()}`,
    `- **Verification:** \`${String(verification || '03_Literatura/').trim()}\``,
    '- **Key Claims & Findings:**',
    `  - ${String(claim || 'Verified source added via Studio.').trim()}`,
    `- **Where to Cite:** \`${String(chapters || '3.1').trim()}\``,
    '',
  ].join('\n');
  const raw = await readTextSafe(sourcesPath);
  await fs.writeFile(sourcesPath, raw.trimEnd() + '\n' + block, 'utf8');
  return listSources(rootDir);
}

// --- Settings (local only, gitignored) ---
const SETTINGS_FILE = '_sistem/.studio-settings.json';

export async function readSettings(rootDir) {
  const p = safeResolve(rootDir, SETTINGS_FILE);
  try {
    const data = JSON.parse(await fs.readFile(p, 'utf8'));
    return {
      provider: data.provider || 'sync',
      model: data.model || '',
      hasApiKey: Boolean(data.apiKey),
      apiKeyMasked: data.apiKey ? `${data.apiKey.slice(0, 6)}••••${data.apiKey.slice(-4)}` : '',
      exportFont: data.exportFont || 'Times New Roman',
      exportFontSize: data.exportFontSize || 12,
      exportLineSpacing: data.exportLineSpacing || 1.5,
      _rawApiKey: data.apiKey || '',
    };
  } catch {
    return {
      provider: 'sync',
      model: '',
      hasApiKey: false,
      apiKeyMasked: '',
      exportFont: 'Times New Roman',
      exportFontSize: 12,
      exportLineSpacing: 1.5,
      _rawApiKey: '',
    };
  }
}

export async function writeSettings(rootDir, patch) {
  const current = await readSettings(rootDir);
  const next = {
    provider: patch.provider ?? current.provider,
    model: patch.model ?? current.model,
    apiKey: patch.apiKey !== undefined ? patch.apiKey : current._rawApiKey,
    exportFont: patch.exportFont ?? current.exportFont,
    exportFontSize: patch.exportFontSize ?? current.exportFontSize,
    exportLineSpacing: patch.exportLineSpacing ?? current.exportLineSpacing,
  };
  await fs.writeFile(safeResolve(rootDir, SETTINGS_FILE), JSON.stringify(next, null, 2), 'utf8');
  const updated = await readSettings(rootDir);
  const { _rawApiKey, ...publicSettings } = updated;
  return publicSettings;
}

export function revealInOS(targetPath) {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      execFile('open', [targetPath], () => resolve(true));
    } else if (process.platform === 'win32') {
      execFile('explorer', [targetPath], () => resolve(true));
    } else {
      execFile('xdg-open', [targetPath], () => resolve(true));
    }
  });
}

export function openUrlInBrowser(url) {
  return new Promise((resolve) => {
    if (process.platform === 'darwin') {
      execFile('open', [url], () => resolve(true));
    } else if (process.platform === 'win32') {
      execFile('cmd', ['/c', 'start', '', url], () => resolve(true));
    } else {
      execFile('xdg-open', [url], () => resolve(true));
    }
  });
}
