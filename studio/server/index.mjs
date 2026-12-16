import http from 'node:http';
import fs from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FOLDERS,
  addMentorFeedback,
  addSource,
  buildAssetReadiness,
  createChapter,
  createSnapshot,
  deleteFolderFile,
  getAllChaptersWithContent,
  getChapter,
  getSnapshotChapter,
  listChapters,
  listDropFolders,
  listMentorTickets,
  listSnapshots,
  listSources,
  openUrlInBrowser,
  readContext,
  readSettings,
  renameSnapshot,
  restoreSnapshotChapter,
  revealInOS,
  safeResolve,
  sanitizeFilename,
  saveChapter,
  seedDefaultChapters,
  toggleMentorTicket,
  updateContextMetadata,
  uploadToFolder,
  writeSettings,
} from './workspace.mjs';
import { runQualityChecks } from './checks.mjs';
import { runAiChat, runInlineRewrite } from './ai.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = process.env.DIPLOMA_OS_ROOT ? path.resolve(process.env.DIPLOMA_OS_ROOT) : path.resolve(STUDIO_DIR, '..');
const DIST_DIR = path.join(STUDIO_DIR, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

// --- SSE live-sync hub ---
const sseClients = new Set();
let lastSelfWriteTs = 0;

function broadcast(event, payload) {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
}

function setupWatchers() {
  const dirs = ['04_Poglavja', '_sistem', '00_Uradni_dokumenti', '01_Pravila_fakultete', '02_Primeri_mentorja', '03_Literatura', '05_Podatki_in_slike', '06_Oddaja_in_zagovor'];
  let timer = null;
  let pending = new Set();

  for (const dir of dirs) {
    const full = safeResolve(ROOT_DIR, dir);
    try {
      watch(full, { persistent: false }, (_eventType, filename) => {
        if (!filename || filename.startsWith('.') || filename.startsWith('~$')) return;
        pending.add(`${dir}/${filename}`);
        clearTimeout(timer);
        timer = setTimeout(() => {
          const files = [...pending];
          pending.clear();
          const external = Date.now() - lastSelfWriteTs > 600;
          broadcast('workspace-change', { files, external, ts: Date.now() });
        }, 70);
      });
    } catch {
      // Directory might not exist yet; created on first access
    }
  }
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 20 * 1024 * 1024) throw new Error('Payload too large');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

async function readRawBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 50 * 1024 * 1024) throw new Error('File too large (max 50MB)');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function buildWorkspacePayload() {
  const [context, chapters, chaptersFull, folders, snapshots, mentor, sources, settings] = await Promise.all([
    readContext(ROOT_DIR),
    listChapters(ROOT_DIR),
    getAllChaptersWithContent(ROOT_DIR),
    listDropFolders(ROOT_DIR),
    listSnapshots(ROOT_DIR),
    listMentorTickets(ROOT_DIR),
    listSources(ROOT_DIR),
    readSettings(ROOT_DIR),
  ]);
  const { _rawApiKey, ...publicSettings } = settings;
  const initialChapter = chapters.length > 0 ? await getChapter(ROOT_DIR, chapters[0].file) : null;
  const readiness = buildAssetReadiness(context.meta, folders, chapters, sources.sources);
  return {
    rootDir: ROOT_DIR,
    platform: process.platform,
    meta: context.meta,
    chapters,
    chaptersFull,
    folders,
    readiness,
    snapshots,
    tickets: mentor.tickets,
    mentorRounds: mentor.rounds || [],
    sources: sources.sources,
    settings: publicSettings,
    initialChapter,
  };
}

async function handleApi(req, res, url) {
  const method = req.method || 'GET';
  const pathname = url.pathname;

  try {
    // SSE stream
    if (method === 'GET' && pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write(`event: connected\ndata: ${JSON.stringify({ rootDir: ROOT_DIR })}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    // Bootstrap payload (single <10ms roundtrip)
    if (method === 'GET' && pathname === '/api/workspace') {
      return sendJson(res, 200, await buildWorkspacePayload());
    }

    // Context metadata
    if (method === 'PUT' && pathname === '/api/context') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      const updated = await updateContextMetadata(ROOT_DIR, body);
      return sendJson(res, 200, { meta: updated.meta });
    }

    // Chapters
    if (method === 'GET' && pathname === '/api/chapters') {
      return sendJson(res, 200, { chapters: await listChapters(ROOT_DIR) });
    }

    if (method === 'GET' && pathname === '/api/chapters/all') {
      return sendJson(res, 200, { chapters: await getAllChaptersWithContent(ROOT_DIR) });
    }

    if (method === 'POST' && pathname === '/api/chapters') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      if (body.seedDefaults) {
        return sendJson(res, 201, await seedDefaultChapters(ROOT_DIR, body.lang || 'sl'));
      }
      const created = await createChapter(ROOT_DIR, body.file, body.title);
      return sendJson(res, 201, created);
    }

    if (pathname.startsWith('/api/chapters/')) {
      const file = decodeURIComponent(pathname.slice('/api/chapters/'.length));
      if (method === 'GET') {
        return sendJson(res, 200, await getChapter(ROOT_DIR, file));
      }
      if (method === 'PUT') {
        const body = await readJsonBody(req);
        lastSelfWriteTs = Date.now();
        return sendJson(res, 200, await saveChapter(ROOT_DIR, file, body.content));
      }
    }

    // Drop folders & file upload
    if (method === 'GET' && pathname === '/api/files') {
      return sendJson(res, 200, { folders: await listDropFolders(ROOT_DIR) });
    }

    if (method === 'POST' && pathname === '/api/files/upload') {
      const folderId = url.searchParams.get('folder') || '';
      const fileName = url.searchParams.get('name') || 'upload.bin';
      const buffer = await readRawBody(req);
      lastSelfWriteTs = Date.now();
      const uploaded = await uploadToFolder(ROOT_DIR, folderId, fileName, buffer);
      return sendJson(res, 201, uploaded);
    }

    if (method === 'DELETE' && pathname === '/api/files') {
      const folderId = url.searchParams.get('folder') || '';
      const fileName = url.searchParams.get('name') || '';
      lastSelfWriteTs = Date.now();
      return sendJson(res, 200, await deleteFolderFile(ROOT_DIR, folderId, fileName));
    }

    if ((method === 'GET' || method === 'HEAD') && pathname === '/api/files/raw') {
      const folderId = url.searchParams.get('folder') || '';
      const fileName = url.searchParams.get('name') || '';
      const download = url.searchParams.get('download') === '1';
      const folder = FOLDERS.find((f) => f.id === folderId);
      if (!folder) return sendJson(res, 404, { error: 'Unknown folder' });
      const clean = sanitizeFilename(fileName);
      const fullPath = safeResolve(ROOT_DIR, folder.dir, clean);
      const buf = await fs.readFile(fullPath);
      const ext = path.extname(clean).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="${encodeURIComponent(clean)}"`,
        'Content-Length': buf.length,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'no-cache',
      });
      res.end(method === 'HEAD' ? undefined : buf);
      return;
    }

    if (method === 'POST' && pathname === '/api/files/open') {
      const body = await readJsonBody(req);
      const folder = FOLDERS.find((f) => f.id === body.folderId);
      if (!folder) return sendJson(res, 404, { error: 'Unknown folder' });
      const clean = sanitizeFilename(body.fileName || '');
      const fullPath = safeResolve(ROOT_DIR, folder.dir, clean);
      await revealInOS(fullPath);
      return sendJson(res, 200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/files/reveal') {
      const body = await readJsonBody(req);
      const target = body.dir ? safeResolve(ROOT_DIR, body.dir) : ROOT_DIR;
      await revealInOS(target);
      return sendJson(res, 200, { ok: true });
    }

    // Snapshots (v1, v2, v3)
    if (method === 'GET' && pathname === '/api/snapshots') {
      return sendJson(res, 200, { snapshots: await listSnapshots(ROOT_DIR) });
    }

    if (method === 'POST' && pathname === '/api/snapshots') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      const snap = await createSnapshot(ROOT_DIR, body);
      return sendJson(res, 201, snap);
    }

    if (method === 'GET' && pathname === '/api/snapshots/chapter') {
      const id = url.searchParams.get('id') || '';
      const file = url.searchParams.get('file') || '';
      return sendJson(res, 200, await getSnapshotChapter(ROOT_DIR, id, file));
    }

    if (method === 'PATCH' && pathname.startsWith('/api/snapshots/')) {
      const id = decodeURIComponent(pathname.slice('/api/snapshots/'.length));
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      return sendJson(res, 200, await renameSnapshot(ROOT_DIR, id, body.note));
    }

    if (method === 'POST' && pathname === '/api/snapshots/restore') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      return sendJson(res, 200, await restoreSnapshotChapter(ROOT_DIR, body.id, body.file));
    }

    // Export DOCX (lazy-loaded so the server starts with zero node_modules)
    if (method === 'POST' && pathname === '/api/export/docx') {
      const { exportThesisDocx } = await import('./docx-export.mjs');
      const body = await readJsonBody(req);
      const settings = await readSettings(ROOT_DIR);
      lastSelfWriteTs = Date.now();
      const result = await exportThesisDocx(ROOT_DIR, {
        font: body.font || settings.exportFont,
        fontSize: body.fontSize || settings.exportFontSize,
        lineSpacing: body.lineSpacing || settings.exportLineSpacing,
        chapterFile: body.chapterFile || null,
      });
      return sendJson(res, 201, {
        fileName: result.fileName,
        relativePath: result.relativePath,
        size: result.size,
        chaptersIncluded: result.chaptersIncluded,
        downloadUrl: `/api/export/download/${encodeURIComponent(result.fileName)}`,
      });
    }

    if (method === 'GET' && pathname.startsWith('/api/export/download/')) {
      const fileName = decodeURIComponent(pathname.slice('/api/export/download/'.length));
      const fullPath = safeResolve(ROOT_DIR, '06_Oddaja_in_zagovor', path.basename(fileName));
      const buf = await fs.readFile(fullPath);
      res.writeHead(200, {
        'Content-Type': MIME['.docx'],
        'Content-Disposition': `attachment; filename="${path.basename(fileName)}"`,
        'Content-Length': buf.length,
      });
      res.end(buf);
      return;
    }

    // Quality Checks
    if (method === 'POST' && pathname === '/api/checks/run') {
      return sendJson(res, 200, await runQualityChecks(ROOT_DIR));
    }

    // Mentor Tickets
    if (method === 'GET' && pathname === '/api/mentor/tickets') {
      const data = await listMentorTickets(ROOT_DIR);
      return sendJson(res, 200, { tickets: data.tickets });
    }

    if (method === 'POST' && pathname === '/api/mentor/tickets') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      const data = await addMentorFeedback(ROOT_DIR, body);
      return sendJson(res, 201, { tickets: data.tickets });
    }

    if (method === 'PATCH' && pathname.startsWith('/api/mentor/tickets/')) {
      const id = decodeURIComponent(pathname.slice('/api/mentor/tickets/'.length));
      lastSelfWriteTs = Date.now();
      const data = await toggleMentorTicket(ROOT_DIR, id);
      return sendJson(res, 200, { tickets: data.tickets });
    }

    // Sources
    if (method === 'GET' && pathname === '/api/sources') {
      const data = await listSources(ROOT_DIR);
      return sendJson(res, 200, { sources: data.sources });
    }

    if (method === 'POST' && pathname === '/api/sources') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      const data = await addSource(ROOT_DIR, body);
      return sendJson(res, 201, { sources: data.sources });
    }

    // Settings
    if (method === 'GET' && pathname === '/api/settings') {
      const { _rawApiKey, ...publicSettings } = await readSettings(ROOT_DIR);
      return sendJson(res, 200, publicSettings);
    }

    if (method === 'PUT' && pathname === '/api/settings') {
      const body = await readJsonBody(req);
      lastSelfWriteTs = Date.now();
      return sendJson(res, 200, await writeSettings(ROOT_DIR, body));
    }

    // AI Co-Pilot & Inline Rewrite
    if (method === 'POST' && pathname === '/api/ai/chat') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, await runAiChat(ROOT_DIR, body));
    }

    if (method === 'POST' && pathname === '/api/ai/rewrite') {
      const body = await readJsonBody(req);
      return sendJson(res, 200, await runInlineRewrite(ROOT_DIR, body));
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 400, { error: err?.message || 'Request failed' });
  }
}

async function serveStatic(res, pathname) {
  let target = pathname === '/' ? '/index.html' : pathname;
  let fullPath;
  try {
    fullPath = safeResolve(DIST_DIR, target.replace(/^\/+/, ''));
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) fullPath = path.join(fullPath, 'index.html');
  } catch {
    fullPath = path.join(DIST_DIR, 'index.html');
  }

  try {
    const ext = path.extname(fullPath).toLowerCase();
    if (ext === '.html') {
      let html = await fs.readFile(fullPath, 'utf8');
      try {
        const boot = await buildWorkspacePayload();
        const json = JSON.stringify(boot).replace(/</g, '\\u003c');
        html = html.replace('</head>', `<script>window.__INITIAL_WORKSPACE__=${json};</script></head>`);
      } catch {
        // Fallback to client fetch
      }
      res.writeHead(200, {
        'Content-Type': MIME['.html'],
        'Cache-Control': 'no-cache',
      });
      res.end(html);
      return;
    }
    const content = await fs.readFile(fullPath);
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    res.end(content);
  } catch {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Diploma OS Studio frontend is not built yet. Run "npm run build" inside studio/.');
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  if (url.pathname.startsWith('/api/')) {
    return handleApi(req, res, url);
  }
  return serveStatic(res, url.pathname);
});

function listenWithFallback(port, attempts = 10) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempts > 0) {
      listenWithFallback(port + 1, attempts - 1);
    } else {
      console.error('Failed to start Diploma OS Studio:', err.message);
      process.exit(1);
    }
  });

  server.listen(port, '127.0.0.1', () => {
    setupWatchers();
    const url = `http://127.0.0.1:${port}`;
    console.log(`\n  Diploma OS Studio running at ${url}`);
    console.log(`  Workspace: ${ROOT_DIR}\n`);

    if (process.env.DIPLOMA_OS_OPEN === '1') {
      openUrlInBrowser(url);
    }
  });
}

const initialPort = Number(process.env.PORT) || 3456;
listenWithFallback(initialPort);
