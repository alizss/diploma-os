import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openUrlInBrowser } from './workspace.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = process.env.DIPLOMA_OS_ROOT
  ? path.resolve(process.env.DIPLOMA_OS_ROOT)
  : path.resolve(STUDIO_DIR, '..');

const BASE_PORT = Number(process.env.PORT) || 3456;
const NO_OPEN = process.argv.includes('--no-open') || process.env.NO_OPEN === '1';

async function checkPort(port) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 350);
    const res = await fetch(`http://127.0.0.1:${port}/api/workspace`, {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return { state: 'busy' };
    const data = await res.json();
    if (data && data.rootDir && path.resolve(data.rootDir) === ROOT_DIR) {
      return { state: 'same-workspace', url: `http://127.0.0.1:${port}` };
    }
    return { state: 'busy' };
  } catch {
    return { state: 'free' };
  }
}

async function main() {
  let freePort = null;

  for (let offset = 0; offset < 10; offset++) {
    const port = BASE_PORT + offset;
    const status = await checkPort(port);
    if (status.state === 'same-workspace') {
      if (!NO_OPEN) openUrlInBrowser(status.url);
      console.log(`Diploma OS Studio is already running at ${status.url}`);
      process.exit(0);
    }
    if (status.state === 'free' && freePort === null) {
      freePort = port;
    }
  }

  const targetPort = freePort ?? BASE_PORT;
  const targetUrl = `http://127.0.0.1:${targetPort}`;

  const child = spawn(process.execPath, [path.join(__dirname, 'index.mjs')], {
    cwd: STUDIO_DIR,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: {
      ...process.env,
      PORT: String(targetPort),
      DIPLOMA_OS_ROOT: ROOT_DIR,
      DIPLOMA_OS_OPEN: '0',
    },
  });
  child.unref();

  // Wait briefly until server answers before opening browser
  for (let i = 0; i < 30; i++) {
    const status = await checkPort(targetPort);
    if (status.state === 'same-workspace') {
      if (!NO_OPEN) openUrlInBrowser(targetUrl);
      console.log(`Diploma OS Studio started at ${targetUrl}`);
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, 100));
  }

  console.error('Could not confirm Diploma OS Studio startup.');
  process.exit(1);
}

main();
