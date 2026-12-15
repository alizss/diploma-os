import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FilePlus,
  FileText,
  FolderOpen,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AssetReadiness, ChapterSummary, FolderInfo, Lang, ProjectMeta, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';

interface HomeViewProps {
  lang: Lang;
  rootDir: string;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  folders: FolderInfo[];
  readiness: AssetReadiness;
  snapshots: SnapshotRecord[];
  onOpenProjectSetup: () => void;
  onSeedDefaults: () => void;
  onGoToChapters: () => void;
  onGoToRevisions: () => void;
  onGoToChecks: () => void;
  onUploadFiles: (folderId: string, files: FileList | File[]) => Promise<void>;
  onDeleteFile: (folderId: string, fileName: string) => Promise<void>;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onRevealFolder: (dir?: string) => void;
  onToast: (msg: string) => void;
}

type AiAppId = 'cursor' | 'antigravity' | 'claude' | 'codex';

export function HomeView(props: HomeViewProps) {
  const s = t(props.lang);
  const [dragFolder, setDragFolder] = useState<string | null>(null);
  const [aiConnected, setAiConnected] = useState<boolean>(() => localStorage.getItem('diploma-os-ai-connected') === '1');
  const [selectedAiApp, setSelectedAiApp] = useState<AiAppId>('cursor');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('rules');

  const totalWords = props.chapters.reduce((sum, c) => sum + c.words, 0);
  const totalPages = Math.round((totalWords / 300) * 10) / 10;
  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const thesisMetaLine =
    [props.meta.university, props.meta.program, props.meta.advisor].filter(Boolean).join(' · ') || s.noUniversity;

  const missing = props.lang === 'en' ? props.readiness.missingEn : props.readiness.missingSl;
  const foldersById = new Map(props.folders.map((f) => [f.id, f]));

  // Compute completion state for the 6 GPS steps
  const stepDone = useMemo(() => {
    const s1 = Boolean((props.meta.titleLocal || props.meta.titleEn) && props.meta.university && props.meta.advisor);
    const s2 = props.readiness.doneRequired >= props.readiness.totalRequired - 1 && props.folders.some((f) => f.files.length > 0);
    const s3 = aiConnected || props.chapters.length > 0;
    const s4 = totalWords >= 400;
    const s5 = props.snapshots.length > 0;
    const s6 = props.snapshots.length >= 2;
    return [s1, s2, s3, s4, s5, s6];
  }, [props.meta, props.readiness, props.folders, aiConnected, props.chapters.length, totalWords, props.snapshots.length]);

  const autoStep = useMemo(() => {
    const firstIncomplete = stepDone.findIndex((d) => !d);
    return firstIncomplete === -1 ? 6 : firstIncomplete + 1;
  }, [stepDone]);

  const [manualStep, setManualStep] = useState<number | null>(() => {
    const p = Number(new URLSearchParams(window.location.search).get('step'));
    return p >= 1 && p <= 6 ? p : null;
  });

  const activeStep = manualStep ?? autoStep;

  const stepsMeta =
    props.lang === 'en'
      ? [
          { num: 1, short: 'Basics' },
          { num: 2, short: 'Materials' },
          { num: 3, short: 'Connect AI' },
          { num: 4, short: 'Chapters' },
          { num: 5, short: 'Check & V1' },
          { num: 6, short: 'Revisions' },
        ]
      : [
          { num: 1, short: 'Podatki' },
          { num: 2, short: 'Gradiva' },
          { num: 3, short: 'Poveži AI' },
          { num: 4, short: 'Poglavja' },
          { num: 5, short: 'Preveri & V1' },
          { num: 6, short: 'Popravki' },
        ];

  const triggerUpload = (folderId: string) => {
    uploadTargetRef.current = folderId;
    fileInputRef.current?.click();
  };

  const copyText = async (key: string, text: string, toastMsg: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    props.onToast(toastMsg);
    window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 2000);
  };

  const buildAiPrompt = () => {
    const haveLines = props.readiness.items
      .filter((i) => i.files.length > 0)
      .map((i) => `- ${i.dir}/: ${i.files.map((f) => f.name).join(', ')}`);

    if (props.lang === 'en') {
      return [
        'start',
        '',
        'Here is my current Diploma OS workspace status:',
        `- Thesis: ${props.meta.titleLocal || props.meta.titleEn || '[not set yet]'}`,
        `- University & Program: ${props.meta.university || '[not set]'} / ${props.meta.program || '[not set]'}`,
        `- Advisor: ${props.meta.advisor || '[not set]'}`,
        '',
        'Files I already dropped:',
        ...(haveLines.length ? haveLines : ['- None yet']),
        '',
        'Still missing:',
        ...(missing.length ? missing.map((m) => `- ${m}`) : ['- All core assets present']),
        '',
        'Please inspect my files, help me find any missing rules/mentor theses/sources, and tell me the next small step.',
      ].join('\n');
    }

    return [
      'začni',
      '',
      'Tukaj je trenutno stanje mojega Diploma OS projekta:',
      `- Naslov: ${props.meta.titleLocal || props.meta.titleEn || '[še ni vneseno]'}`,
      `- Fakulteta in smer: ${props.meta.university || '[še ni vneseno]'} / ${props.meta.program || '[še ni vneseno]'}`,
      `- Mentor: ${props.meta.advisor || '[še ni vneseno]'}`,
      '',
      'Datoteke, ki sem jih že naložil/a:',
      ...(haveLines.length ? haveLines : ['- Še brez datotek']),
      '',
      'Kaj še manjka:',
      ...(missing.length ? missing.map((m) => `- ${m}`) : ['- Vsa ključna gradiva so naložena']),
      '',
      'Prosim preglej naložene datoteke, pomagaj poiskati manjkajoča pravila, primere mentorja ali vire in mi povej naslednji kratek korak.',
    ].join('\n');
  };

  const aiGuideContent: Record<AiAppId, { name: string; url: string; stepsSl: string[]; stepsEn: string[] }> = {
    cursor: {
      name: 'Cursor',
      url: 'https://cursor.com',
      stepsSl: [
        'Prenesi Cursor (cursor.com) in se prijavi z navadnim Google / e-poštnim računom (brez API ključev).',
        'Klikni "Open Folder" in izberi to mapo diploma-os (spodaj imaš gumb za kopiranje poti).',
        'Odpri klepet na desni (Cmd+L na Mac / Ctrl+L na Windows), izberi Claude ali Gemini Pro in prilepi spodnji ukaz.',
      ],
      stepsEn: [
        'Download Cursor (cursor.com) and sign in with a normal account (no API keys needed).',
        'Click "Open Folder" and pick this diploma-os folder (use the copy-path button below).',
        'Open the chat on the right (Cmd+L on Mac / Ctrl+L on Windows), pick Claude or Gemini Pro, and paste the prompt below.',
      ],
    },
    antigravity: {
      name: 'Antigravity',
      url: 'https://antigravity.google',
      stepsSl: [
        'Odpri Antigravity in se prijavi s svojim Google računom (brez API ključev).',
        'Klikni "Open Folder" in izberi to mapo diploma-os.',
        'V klepet prilepi spodnji ukaz — AI sam prebere vsa tvoja gradiva in te vodi naprej.',
      ],
      stepsEn: [
        'Open Antigravity and sign in with your Google account (no API keys needed).',
        'Click "Open Folder" and select this diploma-os folder.',
        'Paste the prompt below into the chat — the AI reads your workspace and guides you step by step.',
      ],
    },
    claude: {
      name: 'Claude Desktop',
      url: 'https://claude.ai/download',
      stepsSl: [
        'Prenesi Claude Desktop (claude.ai/download) in se prijavi z navadnim Claude Pro računom (brez API ključa).',
        'Klikni zavihek "Code" na vrhu in izberi to mapo diploma-os.',
        'Prilepi spodnji ukaz v klepet — ko Claude vpraša za dovoljenje za urejanje datotek, klikni Allow.',
      ],
      stepsEn: [
        'Download Claude Desktop (claude.ai/download) and sign in with your normal Claude Pro account (no API key).',
        'Click the "Code" tab at the top and select this diploma-os folder.',
        'Paste the prompt below — when Claude asks permission to edit files, click Allow.',
      ],
    },
    codex: {
      name: 'Codex',
      url: 'https://chatgpt.com',
      stepsSl: [
        'Odpri aplikacijo Codex in se prijavi z navadnim ChatGPT Plus računom (brez API ključa).',
        'Izberi to mapo diploma-os kot delovno mapo projekta.',
        'Prilepi spodnji ukaz v klepet — vse spremembe se bodo v živo pokazale tukaj v Diploma OS.',
      ],
      stepsEn: [
        'Open the Codex app and sign in with your regular ChatGPT Plus account (no API key).',
        'Select this diploma-os folder as your project workspace.',
        'Paste the prompt below — every change syncs live back into this Studio window.',
      ],
    },
  };

  const badgeText = (status: string) => {
    if (props.lang === 'en') {
      if (status === 'have') return 'Ready';
      if (status === 'partial') return 'Partial';
      if (status === 'missing') return 'Missing';
      return 'Optional';
    }
    if (status === 'have') return 'Imam';
    if (status === 'partial') return 'Dopolni';
    if (status === 'missing') return 'Manjka';
    return 'Neobvezno';
  };

  const toggleAiConnected = () => {
    const next = !aiConnected;
    setAiConnected(next);
    localStorage.setItem('diploma-os-ai-connected', next ? '1' : '0');
    if (next) setManualStep(4);
  };

  const guide = aiGuideContent[selectedAiApp];

  return (
    <main className="page-scroll">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            await props.onUploadFiles(uploadTargetRef.current, e.target.files);
            e.target.value = '';
          }
        }}
      />

      <div className="page-container">
        {/* Quiet Thesis Header */}
        <section className="home-hero">
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 className="home-title">{thesisTitle}</h1>
            <p className="home-sub">{thesisMetaLine}</p>
          </div>
          <div className="home-hero-actions">
            <button className="btn btn-secondary" onClick={props.onOpenProjectSetup}>
              <Pencil size={14} strokeWidth={1.6} />
              <span>{s.editThesisInfo}</span>
            </button>
            <button className="btn btn-ghost" onClick={() => props.onRevealFolder()}>
              <FolderOpen size={15} strokeWidth={1.6} />
              <span>{s.openWorkspaceFolder}</span>
            </button>
          </div>
        </section>

        {/* SINGLE UNIFIED GPS NAVIGATOR — Zero Overwhelm, Always Tells You Exact Next Click */}
        <section className="gps-card">
          {/* 6-Step Progress Rail */}
          <div className="gps-stepper" role="tablist">
            {stepsMeta.map((st, idx) => {
              const isDone = stepDone[idx];
              const isActive = activeStep === st.num;
              return (
                <button
                  key={st.num}
                  className={`gps-step-pill ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                  onClick={() => setManualStep(st.num)}
                  role="tab"
                  aria-selected={isActive}
                >
                  <span className={`gps-step-dot ${isDone ? 'is-done' : isActive ? 'is-active' : ''}`}>
                    {isDone ? <Check size={11} strokeWidth={2.5} /> : st.num}
                  </span>
                  <span>{st.short}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail — Exactly ONE Clear Action */}
          <div className="gps-body">
            {activeStep === 1 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 1 of 6 · Takes 30 seconds' : 'Korak 1 od 6 · Vzame 30 sekund'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en' ? 'Enter your basic thesis details' : 'Vnesi osnovne podatke o svoji nalogi'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'Tell Diploma OS your university, study program, working title, and advisor. Everything saves automatically to _sistem/CONTEXT.md so your AI immediately knows which faculty rules and advisor examples to look for.'
                    : 'Vnesi fakulteto, smer, delovni naslov in mentorja. Podatki se samodejno shranijo v _sistem/CONTEXT.md, da bo AI takoj vedel, katera pravila fakultete in katere diplomske tvojega mentorja mora poiskati.'}
                </p>
                <div className="gps-actions">
                  <button className="btn btn-primary" onClick={props.onOpenProjectSetup}>
                    <Pencil size={14} strokeWidth={1.7} />
                    <span>{props.lang === 'en' ? 'Fill in thesis details' : 'Vnesi podatke naloge'}</span>
                  </button>
                  <button className="btn btn-ghost" onClick={() => setManualStep(2)}>
                    <span>{props.lang === 'en' ? 'Next step' : 'Naprej na korak 2'}</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </button>
                </div>
              </>
            )}

            {activeStep === 2 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 2 of 6 · Drop what you already have' : 'Korak 2 od 6 · Spusti, kar že imaš'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en'
                    ? 'Drop your existing files into the list below'
                    : 'Spusti gradiva, ki jih že imaš, v seznam spodaj'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'Drag your topic proposal, faculty rules PDF, official Word template (.docx), mentor theses, or papers onto the rows below. Missing something? No stress — in Step 3 your AI will help you find the missing files.'
                    : 'Povleci dispozicijo, pravila fakultete, uradno Word predlogo (.docx), primere mentorja ali članke na vrstice spodaj. Če česa še nimaš, nič hudega — v 3. koraku ti bo AI pomagal poiskati manjkajoče datoteke.'}
                </p>
                {missing.length > 0 && (
                  <div className="gps-missing-summary">
                    {props.lang === 'en' ? 'Currently missing: ' : 'Trenutno še manjka: '}
                    <strong>{missing.length}</strong> ({missing.slice(0, 2).join(' · ')}
                    {missing.length > 2 ? ` +${missing.length - 2}` : ''})
                  </div>
                )}
                <div className="gps-actions">
                  <button className="btn btn-primary" onClick={() => setManualStep(3)}>
                    <span>{props.lang === 'en' ? 'Continue to AI setup' : 'Naprej na povezavo z AI'}</span>
                    <ArrowRight size={14} strokeWidth={1.7} />
                  </button>
                  <button className="btn btn-secondary" onClick={() => triggerUpload('rules')}>
                    <Upload size={14} strokeWidth={1.6} />
                    <span>{props.lang === 'en' ? 'Upload faculty rules' : 'Naloži pravila fakultete'}</span>
                  </button>
                </div>
              </>
            )}

            {activeStep === 3 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 3 of 6 · No coding, no API keys' : 'Korak 3 od 6 · Brez kode in brez API ključev'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en'
                    ? 'Connect your AI app to this folder (30 seconds)'
                    : 'Poveži svoje AI orodje s to mapo (30 sekund)'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'Pick the AI app you use (or want to install). It reads this exact folder and every edit appears live here automatically.'
                    : 'Izberi AI aplikacijo, ki jo uporabljaš (ali jo želiš namestiti). Aplikacija bere točno to mapo in vsaka sprememba se tukaj pokaže v živo.'}
                </p>

                {/* App Selector Pills */}
                <div className="segmented" style={{ alignSelf: 'flex-start' }}>
                  {(['cursor', 'antigravity', 'claude', 'codex'] as AiAppId[]).map((id) => (
                    <button
                      key={id}
                      className={`segmented-btn ${selectedAiApp === id ? 'is-active' : ''}`}
                      onClick={() => setSelectedAiApp(id)}
                    >
                      {aiGuideContent[id].name}
                    </button>
                  ))}
                </div>

                <ol className="gps-ol">
                  {(props.lang === 'en' ? guide.stepsEn : guide.stepsSl).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ol>

                <div className="gps-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() =>
                      copyText(
                        'prompt',
                        buildAiPrompt(),
                        props.lang === 'en'
                          ? 'Starter prompt copied — paste it into your AI chat'
                          : 'Začetni ukaz kopiran — prilepi ga v klepet svojega AI orodja'
                      )
                    }
                  >
                    {copiedKey === 'prompt' ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.7} />}
                    <span>
                      {props.lang === 'en' ? 'Copy starter prompt for AI' : 'Kopiraj začetni ukaz za AI'}
                    </span>
                  </button>

                  <button
                    className="btn btn-secondary"
                    onClick={() =>
                      copyText(
                        'path',
                        props.rootDir,
                        props.lang === 'en' ? 'Folder path copied' : 'Pot do mape kopirana'
                      )
                    }
                  >
                    {copiedKey === 'path' ? <Check size={14} strokeWidth={2} /> : <FolderOpen size={14} strokeWidth={1.6} />}
                    <span>{props.lang === 'en' ? 'Copy folder path' : 'Kopiraj pot mape'}</span>
                  </button>

                  <a className="btn btn-ghost" href={guide.url} target="_blank" rel="noreferrer">
                    <span>{guide.name}</span>
                    <ExternalLink size={13} strokeWidth={1.6} />
                  </a>

                  <button
                    className={`btn btn-sm ${aiConnected ? 'btn-secondary' : 'btn-ghost'}`}
                    style={{ marginLeft: 'auto' }}
                    onClick={toggleAiConnected}
                  >
                    <Check size={14} strokeWidth={2} />
                    <span>
                      {aiConnected
                        ? props.lang === 'en'
                          ? 'AI connected'
                          : 'AI povezan'
                        : props.lang === 'en'
                          ? 'Mark as connected'
                          : 'Označi kot povezano'}
                    </span>
                  </button>
                </div>
              </>
            )}

            {activeStep === 4 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 4 of 6 · Writing & live sync' : 'Korak 4 od 6 · Pisanje in sinhronizacija v živo'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en'
                    ? 'Read, edit, and build your chapters calmly'
                    : 'Beri, dopolnjuj in urejaj poglavja brez nereda'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'Draft chapters with your AI (start with Chapter 3 — Theory) or write directly in the Chapters tab. Everything auto-saves and stays synced. Click any PDF below to read it side-by-side.'
                    : 'Poglavja piši z AI (začni s 3. poglavjem — Teorija) ali urejaj neposredno v zavihku Poglavja. Vse se shranjuje samodejno. Klikni katerikoli PDF spodaj za branje ob strani.'}
                </p>
                <div className="gps-actions">
                  {props.chapters.length === 0 ? (
                    <button className="btn btn-primary" onClick={props.onSeedDefaults}>
                      <FilePlus size={14} strokeWidth={1.7} />
                      <span>{s.create8Chapters}</span>
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={props.onGoToChapters}>
                      <span>
                        {s.openChapters} ({totalWords.toLocaleString()} {s.words} · {totalPages} {s.pages})
                      </span>
                      <ArrowRight size={14} strokeWidth={1.7} />
                    </button>
                  )}
                  <button
                    className="btn btn-secondary"
                    onClick={() =>
                      copyText(
                        'prompt',
                        buildAiPrompt(),
                        props.lang === 'en' ? 'Status prompt copied' : 'Stanje projekta kopirano za AI'
                      )
                    }
                  >
                    <Copy size={14} strokeWidth={1.6} />
                    <span>{props.lang === 'en' ? 'Copy status for AI' : 'Kopiraj stanje za AI'}</span>
                  </button>
                </div>
              </>
            )}

            {activeStep === 5 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 5 of 6 · Before sending to your advisor' : 'Korak 5 od 6 · Pred oddajo V1 mentorju'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en'
                    ? 'Run checks, save V1, and paste cleanly into your official Word template'
                    : 'Preveri kakovost, shrani V1 in kopiraj v uradno Word predlogo'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'First run a 1-second quality check for unexpanded acronyms and AI phrasing. Then click Save version (v1) and Copy for Word in Chapters so headings, bold, lists, and tables paste cleanly into your faculty Word template without breaking margins.'
                    : 'Najprej v zavihku Preveri poglej nerazložene kratice in AI fraze. Nato v Poglavjih klikni Shrani verzijo (v1) in Kopiraj za Word — naslovi, krepko besedilo, seznami in tabele se čisto prilepijo v uradno predlogo fakultete.'}
                </p>
                <div className="gps-actions">
                  <button className="btn btn-primary" onClick={props.onGoToChecks}>
                    <span>{props.lang === 'en' ? 'Run quality checks' : 'Odpri Preveri'}</span>
                    <ArrowRight size={14} strokeWidth={1.7} />
                  </button>
                  <button className="btn btn-secondary" onClick={props.onGoToChapters}>
                    <span>{props.lang === 'en' ? 'Open Chapters & Copy for Word' : 'Odpri Poglavja (Kopiraj za Word)'}</span>
                  </button>
                </div>
              </>
            )}

            {activeStep === 6 && (
              <>
                <div className="gps-kicker">
                  {props.lang === 'en' ? 'Step 6 of 6 · Advisor feedback loop' : 'Korak 6 od 6 · Popravki mentorja in oddaja'}
                </div>
                <h2 className="gps-heading">
                  {props.lang === 'en'
                    ? 'Track every advisor comment and copy only changed paragraphs to Word'
                    : 'Sledi vsaki pripombi mentorja in kopiraj samo spremenjene odstavke'}
                </h2>
                <p className="gps-desc">
                  {props.lang === 'en'
                    ? 'Paste your advisor email in Revisions to split it into checkboxes (M1, M2...). After edits, compare against v1 to see only the changed paragraphs with 1-click copy and Pasted-in-Word checkboxes.'
                    : 'Prilepi e-pošto mentorja v zavihek Popravki, da dobiš seznam nalog (M1, M2 ...). Po popravkih primerjaj z v1 — videl boš samo spremenjene odstavke z gumbom Kopiraj odstavek in kljukico Vstavljeno v Word.'}
                </p>
                <div className="gps-actions">
                  <button className="btn btn-primary" onClick={props.onGoToRevisions}>
                    <span>{props.lang === 'en' ? 'Open Revisions' : 'Odpri Popravki'}</span>
                    <ArrowRight size={14} strokeWidth={1.7} />
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* SINGLE UNIFIED ASSET BOARD */}
        <section className="surface-section">
          <div className="section-header-row" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-heading">
                {props.lang === 'en' ? 'All thesis assets' : 'Vsa gradiva na enem mestu'}
              </h2>
              <p className="panel-muted" style={{ margin: '2px 0 0' }}>{s.materialsSub}</p>
            </div>
            <span className="mono-num panel-muted" style={{ fontSize: 12 }}>
              {props.readiness.doneRequired}/{props.readiness.totalRequired} {props.lang === 'en' ? 'ready' : 'pripravljenih'}
            </span>
          </div>

          <div className="asset-table">
            {props.readiness.items.map((item) => {
              const folder = foldersById.get(item.folderId);
              const label = props.lang === 'en' ? item.labelEn : item.labelSl;
              const hint = props.lang === 'en' ? item.hintEn : item.hintSl;
              const isOver = dragFolder === item.folderId;

              return (
                <div
                  key={item.id}
                  className={`asset-row ${isOver ? 'is-dragover' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragFolder !== item.folderId) setDragFolder(item.folderId);
                  }}
                  onDragLeave={() => setDragFolder((c) => (c === item.folderId ? null : c))}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragFolder(null);
                    if (e.dataTransfer.files?.length) {
                      await props.onUploadFiles(item.folderId, e.dataTransfer.files);
                    }
                  }}
                >
                  <div className="asset-row-main">
                    <span className={`asset-badge is-${item.status}`}>{badgeText(item.status)}</span>
                    <div className="asset-row-info">
                      <div className="asset-row-title">{label}</div>
                      <div className="asset-row-hint">{hint}</div>
                    </div>
                    <div className="asset-row-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => triggerUpload(item.folderId)}>
                        <Upload size={13} strokeWidth={1.6} />
                        <span>{props.lang === 'en' ? 'Add' : 'Dodaj'}</span>
                      </button>
                      <button
                        className="icon-btn"
                        style={{ width: 28, height: 28 }}
                        title={s.openWorkspaceFolder}
                        onClick={() => props.onRevealFolder(item.dir)}
                      >
                        <ExternalLink size={14} strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>

                  {item.files.length > 0 && folder && (
                    <div className="asset-file-chips">
                      {item.files.map((f) => (
                        <div
                          key={f.name}
                          className="asset-file-chip"
                          onClick={() => props.onPreviewFile(folder, f)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              props.onPreviewFile(folder, f);
                            }
                          }}
                        >
                          <FileText size={13} strokeWidth={1.6} style={{ color: 'var(--accent-ink)', flex: 'none' }} />
                          <span className="asset-file-chip-name" title={f.name}>{f.name}</span>
                          <button
                            className="asset-file-chip-del"
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onDeleteFile(item.folderId, f.name);
                            }}
                            aria-label={`Remove ${f.name}`}
                          >
                            <Trash2 size={11} strokeWidth={1.7} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
