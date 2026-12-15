import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  FileText,
  FolderOpen,
  Upload,
} from 'lucide-react';
import type { FolderInfo, Lang } from '../types';

type AiAppId = 'cursor' | 'antigravity' | 'claude' | 'codex';

interface OnboardingWizardProps {
  lang: Lang;
  onLangChange: (l: Lang) => void;
  rootDir: string;
  folders: FolderInfo[];
  aiLiveDetected: boolean;
  onUploadSmartFiles: (files: FileList | File[]) => Promise<{ name: string; folderLabel: string }[]>;
  onRevealFolder: () => void;
  onFinish: () => void;
  onToast: (msg: string) => void;
}

const AI_APPS: Record<AiAppId, { name: string; url: string; stepsSl: string[]; stepsEn: string[] }> = {
  cursor: {
    name: 'Cursor',
    url: 'https://cursor.com',
    stepsSl: [
      'Odpri Cursor (cursor.com) in se prijavi z navadnim računom — brez API ključa.',
      'Klikni Open Folder in izberi mapo diploma-os (pot kopiraj spodaj).',
      'Odpri klepet na desni (Cmd+L / Ctrl+L) in napiši začni.',
    ],
    stepsEn: [
      'Open Cursor (cursor.com) and sign in normally — no API key needed.',
      'Click Open Folder and pick your diploma-os folder (copy path below).',
      'Open the chat panel (Cmd+L / Ctrl+L) and type start.',
    ],
  },
  antigravity: {
    name: 'Antigravity',
    url: 'https://antigravity.google',
    stepsSl: [
      'Odpri Antigravity in se prijavi s svojim Google računom (brez API ključa).',
      'Klikni Open Folder in izberi mapo diploma-os.',
      'V klepet napiši začni — AI prebere mapo in te vodi naprej.',
    ],
    stepsEn: [
      'Open Antigravity and sign in with your Google account (no API key).',
      'Click Open Folder and select your diploma-os folder.',
      'Type start in chat — your AI loads the workspace and guides you.',
    ],
  },
  claude: {
    name: 'Claude Desktop',
    url: 'https://claude.ai/download',
    stepsSl: [
      'Odpri Claude Desktop (claude.ai/download) z navadnim Claude Pro računom.',
      'Klikni zavihek Code na vrhu in izberi mapo diploma-os.',
      'V klepet napiši začni in klikni Allow, ko vpraša za urejanje datotek.',
    ],
    stepsEn: [
      'Open Claude Desktop (claude.ai/download) with your normal Claude Pro account.',
      'Click the Code tab at the top and select your diploma-os folder.',
      'Type start in chat and click Allow when asked to edit files.',
    ],
  },
  codex: {
    name: 'Codex',
    url: 'https://chatgpt.com',
    stepsSl: [
      'Odpri Codex in se prijavi z navadnim ChatGPT Plus računom (brez API ključa).',
      'Izberi mapo diploma-os kot delovno mapo.',
      'V klepet napiši začni — spremembe se bodo takoj pokazale tukaj.',
    ],
    stepsEn: [
      'Open Codex and sign in with your ChatGPT Plus account (no API key).',
      'Select your diploma-os folder as the workspace.',
      'Type start in chat — edits sync live right back here.',
    ],
  },
};

export function OnboardingWizard(props: OnboardingWizardProps) {
  const isEn = props.lang === 'en';
  const [step, setStep] = useState<1 | 2>(1);
  const [aiApp, setAiApp] = useState<AiAppId>('cursor');
  const [copied, setCopied] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [droppedLog, setDroppedLog] = useState<{ name: string; folderLabel: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const guide = AI_APPS[aiApp];
  const existingFileCount = props.folders.reduce((sum, f) => sum + f.files.length, 0);

  const copyText = async (key: string, text: string, msg: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    props.onToast(msg);
    window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
  };

  const handleFiles = async (files: FileList | File[]) => {
    const added = await props.onUploadSmartFiles(files);
    if (added.length > 0) {
      setDroppedLog((prev) => [...added, ...prev].slice(0, 8));
    }
  };

  return (
    <div className="wizard-shell">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files?.length) {
            await handleFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Minimal Top Bar */}
      <div className="wizard-topbar">
        <div className="brand-mark">
          <span className="brand-glyph">
            <BookOpen size={13} strokeWidth={2} />
          </span>
          <span>Diploma OS</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="segmented">
            <button
              className={`segmented-btn ${props.lang === 'sl' ? 'is-active' : ''}`}
              style={{ padding: '0 8px' }}
              onClick={() => props.onLangChange('sl')}
            >
              SLO
            </button>
            <button
              className={`segmented-btn ${props.lang === 'en' ? 'is-active' : ''}`}
              style={{ padding: '0 8px' }}
              onClick={() => props.onLangChange('en')}
            >
              ENG
            </button>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={props.onFinish}>
            {isEn ? 'Skip' : 'Preskoči'}
          </button>
        </div>
      </div>

      {/* Single Calm Centered Apple Setup Card — Only 2 Steps */}
      <div className="wizard-center">
        <div className="wizard-card">
          <div className="wizard-progress wizard-progress-2">
            {[1, 2].map((n) => (
              <button
                key={n}
                className={`wizard-dot-step ${step === n ? 'is-active' : step > n ? 'is-done' : ''}`}
                onClick={() => setStep(n as 1 | 2)}
              >
                <span className="wizard-dot-num">
                  {step > n || (n === 1 && props.aiLiveDetected) ? (
                    <Check size={11} strokeWidth={2.5} />
                  ) : (
                    n
                  )}
                </span>
                <span>
                  {n === 1
                    ? isEn
                      ? 'Connect AI'
                      : 'Poveži AI'
                    : isEn
                      ? 'Drop your files'
                      : 'Spusti gradiva'}
                </span>
              </button>
            ))}
          </div>

          {/* STEP 1: CONNECT AI FIRST */}
          {step === 1 && (
            <div className="wizard-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <h1 className="wizard-title">
                  {isEn ? 'First, connect your AI' : 'Najprej poveži svoj AI'}
                </h1>
                {props.aiLiveDetected && (
                  <span className="ai-live-badge">
                    <Check size={12} strokeWidth={2.5} />
                    <span>{isEn ? 'AI connected' : 'AI povezan'}</span>
                  </span>
                )}
              </div>

              <p className="wizard-sub">
                {isEn
                  ? 'Your AI guides you through the entire thesis natively. Once connected, everything it writes shows up cleanly here automatically.'
                  : 'AI te sam vodi skozi celotno diplomsko delo. Ko ga povežeš, se vse, kar napiše, samodejno in čisto pokaže tukaj.'}
              </p>

              <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                {(['cursor', 'antigravity', 'claude', 'codex'] as AiAppId[]).map((id) => (
                  <button
                    key={id}
                    className={`segmented-btn ${aiApp === id ? 'is-active' : ''}`}
                    onClick={() => setAiApp(id)}
                  >
                    {AI_APPS[id].name}
                  </button>
                ))}
              </div>

              <ol className="gps-ol" style={{ marginTop: 2 }}>
                {(isEn ? guide.stepsEn : guide.stepsSl).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>

              <div className="wizard-inline-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    copyText(
                      'path',
                      props.rootDir,
                      isEn ? 'Folder path copied' : 'Pot do mape kopirana'
                    )
                  }
                >
                  {copied === 'path' ? <Check size={13} strokeWidth={2} /> : <FolderOpen size={13} strokeWidth={1.6} />}
                  <span>{isEn ? 'Copy folder path' : 'Kopiraj pot mape'}</span>
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    copyText(
                      'cmd',
                      isEn ? 'start' : 'začni',
                      isEn ? 'Copied "start"' : 'Kopirano: "začni"'
                    )
                  }
                >
                  {copied === 'cmd' ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.6} />}
                  <span>{isEn ? 'Copy "start"' : 'Kopiraj "začni"'}</span>
                </button>
                <a className="btn btn-ghost btn-sm" href={guide.url} target="_blank" rel="noreferrer">
                  <span>{guide.name}</span>
                  <ExternalLink size={12} strokeWidth={1.6} />
                </a>
              </div>

              <div className="wizard-footer">
                <button className="btn btn-ghost" onClick={props.onRevealFolder}>
                  {isEn ? 'Show folder' : 'Odpri mapo'}
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    localStorage.setItem('diploma-os-ai-connected', '1');
                    setStep(2);
                  }}
                >
                  <span>{isEn ? 'Continue' : 'Naprej'}</span>
                  <ArrowRight size={15} strokeWidth={1.7} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ONE UNIVERSAL DROP BOX */}
          {step === 2 && (
            <div className="wizard-body">
              <h1 className="wizard-title">
                {isEn ? 'Drop anything you already have' : 'Spusti vse, kar že imaš'}
              </h1>
              <p className="wizard-sub">
                {isEn
                  ? 'Faculty rules, Word template, disposition, mentor examples, or papers — drop them all here. We sort them automatically and your AI spots anything missing.'
                  : 'Pravila fakultete, Word predlogo, dispozicijo, primere mentorja ali članke — vse spusti na eno mesto. Razvrstimo jih samodejno, AI pa ti pove, kaj še manjka.'}
              </p>

              <button
                type="button"
                className={`universal-dropzone ${dragOver ? 'is-dragover' : ''}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={async (e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files?.length) {
                    await handleFiles(e.dataTransfer.files);
                  }
                }}
              >
                <div className="universal-drop-icon">
                  <Upload size={20} strokeWidth={1.6} />
                </div>
                <div className="universal-drop-title">
                  {isEn ? 'Drop PDF, DOCX, CSV or images here' : 'Povleci PDF, DOCX, CSV ali slike sem'}
                </div>
                <div className="universal-drop-hint">
                  {existingFileCount > 0
                    ? isEn
                      ? `${existingFileCount} file${existingFileCount === 1 ? '' : 's'} already in your workspace · click to add more`
                      : `V mapi je že ${existingFileCount} datotek · klikni za dodajanje`
                    : isEn
                      ? 'or click to choose files from your computer'
                      : 'ali klikni za izbiro datotek z računalnika'}
                </div>
              </button>

              {droppedLog.length > 0 && (
                <div className="wizard-dropped-list">
                  {droppedLog.map((item, idx) => (
                    <div key={`${item.name}-${idx}`} className="wizard-dropped-row">
                      <FileText size={13} strokeWidth={1.6} style={{ color: 'var(--accent-ink)', flex: 'none' }} />
                      <span className="wizard-dropped-name">{item.name}</span>
                      <span className="wizard-dropped-dest">{item.folderLabel}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="wizard-footer">
                <button className="btn btn-ghost" onClick={() => setStep(1)}>
                  <ArrowLeft size={14} strokeWidth={1.6} />
                  <span>{isEn ? 'Back' : 'Nazaj'}</span>
                </button>
                <button className="btn btn-primary" onClick={props.onFinish}>
                  <span>
                    {existingFileCount > 0 || droppedLog.length > 0
                      ? isEn
                        ? 'Open workspace'
                        : 'Odpri delovni prostor'
                      : isEn
                        ? 'Nothing yet — open workspace'
                        : 'Nimam še nič — naprej'}
                  </span>
                  <ArrowRight size={15} strokeWidth={1.7} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
