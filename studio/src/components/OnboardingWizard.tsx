import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  FolderOpen,
  Upload,
} from 'lucide-react';
import type { FolderInfo, Lang } from '../types';

type AiAppId = 'claude' | 'antigravity' | 'cursor' | 'codex';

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
  claude: {
    name: 'Claude Desktop',
    url: 'https://claude.ai/download',
    stepsSl: [
      'Odpri aplikacijo Claude Desktop (navaden Claude račun).',
      'Klikni zavihek Code in izberi mapo diploma-os.',
      'V klepet napiši začni.',
    ],
    stepsEn: [
      'Open the Claude Desktop app (regular Claude account).',
      'Click the Code tab and select your diploma-os folder.',
      'Type start in chat.',
    ],
  },
  antigravity: {
    name: 'Antigravity',
    url: 'https://antigravity.google',
    stepsSl: [
      'Odpri aplikacijo Antigravity (navaden Google račun).',
      'Klikni Open Folder in izberi mapo diploma-os.',
      'V klepet napiši začni.',
    ],
    stepsEn: [
      'Open the Antigravity app (regular Google account).',
      'Click Open Folder and select your diploma-os folder.',
      'Type start in chat.',
    ],
  },
  cursor: {
    name: 'Cursor',
    url: 'https://cursor.com',
    stepsSl: [
      'Odpri aplikacijo Cursor in se prijavi s svojim računom.',
      'Klikni Open Folder in izberi mapo diploma-os.',
      'Odpri klepet (Cmd+L / Ctrl+L) in napiši začni.',
    ],
    stepsEn: [
      'Open the Cursor app and sign in to your account.',
      'Click Open Folder and select your diploma-os folder.',
      'Open chat (Cmd+L / Ctrl+L) and type start.',
    ],
  },
  codex: {
    name: 'Codex app',
    url: 'https://chatgpt.com',
    stepsSl: [
      'Odpri aplikacijo Codex (navaden ChatGPT račun).',
      'Izberi mapo diploma-os kot delovno mapo.',
      'V klepet napiši začni.',
    ],
    stepsEn: [
      'Open the Codex desktop app (regular ChatGPT account).',
      'Select your diploma-os folder as the workspace.',
      'Type start in chat.',
    ],
  },
};

export function OnboardingWizard(props: OnboardingWizardProps) {
  const isEn = props.lang === 'en';
  const [step, setStep] = useState<1 | 2>(1);
  const [aiApp, setAiApp] = useState<AiAppId>('claude');
  const [copiedPath, setCopiedPath] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [droppedLog, setDroppedLog] = useState<{ name: string; folderLabel: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const guide = AI_APPS[aiApp];
  const existingFileCount = props.folders.reduce((sum, f) => sum + f.files.length, 0);

  const copyPath = async () => {
    await navigator.clipboard.writeText(props.rootDir);
    setCopiedPath(true);
    props.onToast(isEn ? 'Folder path copied' : 'Pot do mape kopirana');
    window.setTimeout(() => setCopiedPath(false), 1800);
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

          {/* STEP 1: CONNECT AI APP */}
          {step === 1 && (
            <div className="wizard-body">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <h1 className="wizard-title">
                  {isEn ? 'Connect your AI app' : 'Poveži svojo AI aplikacijo'}
                </h1>
                {props.aiLiveDetected && (
                  <span className="ai-live-badge">
                    <Check size={12} strokeWidth={2.5} />
                    <span>{isEn ? 'Connected' : 'Povezano'}</span>
                  </span>
                )}
              </div>

              <p className="wizard-sub">
                {isEn
                  ? 'Pick the desktop app you use with AI. Open this folder inside it and everything syncs live here.'
                  : 'Izberi aplikacijo, v kateri uporabljaš AI. Odpri to mapo in vse spremembe se bodo v živo pokazale tukaj.'}
              </p>

              <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                {(['claude', 'antigravity', 'cursor', 'codex'] as AiAppId[]).map((id) => (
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

              <div className="wizard-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={copyPath}>
                    {copiedPath ? <Check size={13} strokeWidth={2} /> : <FolderOpen size={13} strokeWidth={1.6} />}
                    <span>{isEn ? 'Copy folder path' : 'Kopiraj pot mape'}</span>
                  </button>
                  <a className="btn btn-ghost btn-sm" href={guide.url} target="_blank" rel="noreferrer">
                    <span>{guide.name}</span>
                    <ExternalLink size={12} strokeWidth={1.6} />
                  </a>
                </div>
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
                  ? 'Faculty rules, Word template, disposition, mentor examples, or papers — drop them all here. We sort them automatically.'
                  : 'Pravila fakultete, Word predlogo, dispozicijo, primere mentorja ali članke — vse spusti na eno mesto. Razvrstimo jih samodejno.'}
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
                        ? 'Skip — open workspace'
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
