import { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  FilePlus,
  FileText,
  FolderOpen,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AssetReadiness,
  ChapterSummary,
  FolderInfo,
  Lang,
  MentorTicket,
  ProjectMeta,
  SnapshotRecord,
} from '../types';
import { t } from '../lib/i18n';

interface HomeViewProps {
  lang: Lang;
  rootDir: string;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  folders: FolderInfo[];
  readiness: AssetReadiness;
  snapshots: SnapshotRecord[];
  tickets: MentorTicket[];
  aiLiveDetected: boolean;
  onOpenProjectSetup: () => void;
  onOpenWizard: () => void;
  onSeedDefaults: () => void;
  onGoToChapters: () => void;
  onGoToRevisions: () => void;
  onUploadFiles: (folderId: string, files: FileList | File[]) => Promise<void>;
  onUploadSmartFiles: (files: FileList | File[]) => Promise<{ name: string; folderLabel: string }[]>;
  onDeleteFile: (folderId: string, fileName: string) => Promise<void>;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onRevealFolder: (dir?: string) => void;
  onToast: (msg: string) => void;
}

export function HomeView(props: HomeViewProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';
  const [assetsOpen, setAssetsOpen] = useState(false);
  const [dragFolder, setDragFolder] = useState<string | null>(null);
  const [dragSmart, setDragSmart] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('__smart__');

  const totalWords = props.chapters.reduce((sum, c) => sum + c.words, 0);
  const totalPages = Math.round((totalWords / 300) * 10) / 10;
  const totalFiles = props.folders.reduce((sum, f) => sum + f.files.length, 0);
  const openTickets = props.tickets.filter((tk) => !tk.done).length;
  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const thesisMetaLine =
    [props.meta.university, props.meta.program, props.meta.advisor].filter(Boolean).join(' · ') || s.noUniversity;

  const missing = isEn ? props.readiness.missingEn : props.readiness.missingSl;
  const foldersById = new Map(props.folders.map((f) => [f.id, f]));
  const aiConnected =
    props.aiLiveDetected ||
    localStorage.getItem('diploma-os-ai-connected') === '1' ||
    props.chapters.length > 0;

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

  const buildAiPrompt = (cmd: 'start' | 'continue') => {
    const haveLines = props.readiness.items
      .filter((i) => i.files.length > 0)
      .map((i) => `- ${i.dir}/: ${i.files.map((f) => f.name).join(', ')}`);

    if (isEn) {
      return [
        cmd === 'start' ? 'start' : 'continue',
        '',
        `Thesis: ${props.meta.titleLocal || props.meta.titleEn || '[not set yet]'}`,
        `University & Advisor: ${props.meta.university || '[not set]'} · ${props.meta.advisor || '[not set]'}`,
        '',
        'Files already added:',
        ...(haveLines.length ? haveLines : ['- None yet']),
        '',
        'Still missing:',
        ...(missing.length ? missing.map((m) => `- ${m}`) : ['- All core assets present']),
        '',
        'Please review my workspace and tell me the next small step.',
      ].join('\n');
    }

    return [
      cmd === 'start' ? 'začni' : 'nadaljujemo',
      '',
      `Naloga: ${props.meta.titleLocal || props.meta.titleEn || '[še ni vneseno]'}`,
      `Fakulteta in mentor: ${props.meta.university || '[še ni vneseno]'} · ${props.meta.advisor || '[še ni vneseno]'}`,
      '',
      'Datoteke, ki jih že imam:',
      ...(haveLines.length ? haveLines : ['- Še brez datotek']),
      '',
      'Kaj še manjka:',
      ...(missing.length ? missing.map((m) => `- ${m}`) : ['- Vsa ključna gradiva so pripravljena']),
      '',
      'Prosim preglej trenutno stanje in mi povej naslednji kratek korak.',
    ].join('\n');
  };

  // Compute the SINGLE next step from real workspace state (strictly aligned with native Diploma OS workflow)
  const phaseIndex = (() => {
    if (openTickets > 0 || props.snapshots.length >= 2) return 3; // Popravki
    if (props.snapshots.length === 1) return 2; // Oddaja V1
    if (props.chapters.length > 0) return 1; // Pisanje
    return 0; // Priprava
  })();

  const phases = isEn
    ? ['Setup', 'Writing', 'V1 & Word', 'Revisions']
    : ['Priprava', 'Pisanje', 'V1 & Word', 'Popravki'];

  const slMissingLabel = (n: number) => {
    if (n === 1) return 'Manjka še 1 gradivo';
    if (n === 2) return 'Manjkata še 2 gradivi';
    if (n === 3 || n === 4) return `Manjkajo še ${n} gradiva`;
    return `Manjka še ${n} gradiv`;
  };

  const nextFocus = (() => {
    if (!aiConnected) {
      return {
        kicker: isEn ? 'Step 1 · Connect AI' : 'Korak 1 · Poveži AI',
        title: isEn ? 'Connect your AI tool to start' : 'Poveži svoje AI orodje za začetek',
        desc: isEn
          ? 'Open this folder in Cursor, Antigravity, Claude Desktop, or Codex and type "start". Your AI guides the whole thesis natively and syncs live here.'
          : 'Odpri to mapo v Cursor, Antigravity, Claude Desktop ali Codex in napiši »začni«. AI te vodi skozi celotno nalogo, vse pa se v živo prikazuje tukaj.',
        primaryLabel: isEn ? 'Open AI setup guide' : 'Odpri vodič za AI',
        primaryIcon: 'arrow' as const,
        primaryAction: props.onOpenWizard,
        secondaryLabel: isEn ? 'Copy "start" prompt' : 'Kopiraj ukaz za AI',
        secondaryIcon: 'copy' as const,
        secondaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('start'),
            isEn ? 'Starter prompt copied' : 'Začetni ukaz kopiran za AI'
          ),
      };
    }

    if (props.chapters.length === 0 && missing.length > 0) {
      return {
        kicker: isEn ? 'Next step · Review materials with AI' : 'Naslednji korak · Pregled gradiv z AI',
        title: isEn
          ? `${missing.length} material${missing.length > 1 ? 's' : ''} still missing — let AI help`
          : `${slMissingLabel(missing.length)} — naj ti pomaga AI`,
        desc: isEn
          ? `Missing: ${missing.slice(0, 3).join(' · ')}. Paste this prompt into your AI chat — it reads your uploaded files, extracts faculty rules, and helps find what is missing.`
          : `Še manjka: ${missing.slice(0, 3).join(' · ')}. Prilepi ukaz v svoj AI — prebral bo tvoja gradiva, izvlekel pravila fakultete in pomagal poiskati manjkajoče.`,
        primaryLabel: isEn ? 'Copy prompt for AI' : 'Kopiraj ukaz za AI',
        primaryIcon: 'copy' as const,
        primaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('start'),
            isEn ? 'Copied — paste into Cursor / Antigravity / Claude' : 'Kopirano — prilepi v svoj AI klepet'
          ),
        secondaryLabel: isEn ? 'Drop more files' : 'Dodaj gradiva',
        secondaryIcon: 'upload' as const,
        secondaryAction: () => triggerUpload('__smart__'),
      };
    }

    if (props.chapters.length === 0) {
      return {
        kicker: isEn ? 'Ready to start · All files in place' : 'Pripravljeno na začetek · Vsa gradiva na mestu',
        title: isEn ? 'Start your thesis with your AI' : 'Začni pisati nalogo s svojim AI',
        desc: isEn
          ? 'All your materials are sorted. Paste this prompt into your AI — it will analyze your faculty rules, mentor style, and sources, then create and draft your chapters live right here.'
          : 'Vsa gradiva so razvrščena. Prilepi spodnji ukaz v svoj AI — prebral bo pravila fakultete, stil mentorja in vire ter v živo ustvaril in začel pisati poglavja tukaj.',
        primaryLabel: isEn ? 'Copy "start" prompt for AI' : 'Kopiraj ukaz "začni" za AI',
        primaryIcon: 'copy' as const,
        primaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('start'),
            isEn ? 'Copied — paste into your AI chat to begin!' : 'Kopirano — prilepi v AI klepet in začnita!'
          ),
        secondaryLabel: s.create8Chapters,
        secondaryIcon: 'fileplus' as const,
        secondaryAction: props.onSeedDefaults,
      };
    }

    if (openTickets > 0) {
      return {
        kicker: isEn ? 'Next step · Advisor feedback' : 'Naslednji korak · Popravki mentorja',
        title: isEn
          ? `Finish ${openTickets} open advisor note${openTickets > 1 ? 's' : ''}`
          : `Uredi še ${openTickets} ${openTickets === 1 ? 'pripombo' : openTickets === 2 ? 'pripombi' : 'pripombe'} mentorja`,
        desc: isEn
          ? 'Work through your checklist in Revisions, then copy only the changed paragraphs cleanly into your official Word template.'
          : 'V zavihku Popravki obkljukaj rešene pripombe, nato pa z enim klikom kopiraj samo spremenjene odstavke v uradno Word predlogo.',
        primaryLabel: isEn ? `Open Revisions (${openTickets})` : `Odpri Popravke (${openTickets})`,
        primaryIcon: 'arrow' as const,
        primaryAction: props.onGoToRevisions,
        secondaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
        secondaryIcon: 'file' as const,
        secondaryAction: props.onGoToChapters,
      };
    }

    if (props.snapshots.length === 0) {
      return {
        kicker: isEn ? 'In progress · Writing chapters' : 'V teku · Pisanje poglavij',
        title: isEn ? 'Continue writing — save V1 when ready' : 'Nadaljuj pisanje — ko bo pripravljeno, shrani V1',
        desc: isEn
          ? 'Work chapter by chapter with your AI or directly in Thesis. Before sending to your advisor, click Checks, save V1, and use Copy for Word into your official faculty template.'
          : 'Delaj poglavje za poglavjem z AI ali neposredno v Nalogi. Pred oddajo mentorju klikni Preveri, shrani V1 in uporabi Kopiraj za Word za uradno predlogo.',
        primaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
        primaryIcon: 'arrow' as const,
        primaryAction: props.onGoToChapters,
        secondaryLabel: isEn ? 'Copy "continue" for AI' : 'Kopiraj "nadaljujemo" za AI',
        secondaryIcon: 'copy' as const,
        secondaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('continue'),
            isEn ? 'Copied "continue" prompt' : 'Kopiran ukaz "nadaljujemo" za AI'
          ),
      };
    }

    return {
      kicker: isEn ? 'Next step · Review & submit' : 'Naslednji korak · Pregled in oddaja',
      title: isEn ? 'Review changes since your last version' : 'Preglej spremembe in posodobi uradni Word',
      desc: isEn
        ? 'Compare your latest draft against saved versions in Revisions, or open Thesis to run a final quality check before submitting.'
        : 'V Popravkih vidiš natančno spremenjene odstavke od zadnje verzije, v Nalogi pa z enim klikom preveriš kratice in AI fraze pred oddajo.',
      primaryLabel: isEn ? 'Open Revisions' : 'Odpri Popravke',
      primaryIcon: 'arrow' as const,
      primaryAction: props.onGoToRevisions,
      secondaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
      secondaryIcon: 'file' as const,
      secondaryAction: props.onGoToChapters,
    };
  })();

  const badgeText = (status: string) => {
    if (isEn) {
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

  return (
    <main className="page-scroll">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            if (uploadTargetRef.current === '__smart__') {
              await props.onUploadSmartFiles(e.target.files);
            } else {
              await props.onUploadFiles(uploadTargetRef.current, e.target.files);
            }
            e.target.value = '';
          }
        }}
      />

      <div className="page-container page-container-narrow">
        {/* Quiet Thesis Header */}
        <section className="home-hero">
          <button className="home-title-btn" onClick={props.onOpenProjectSetup} title={s.editThesisInfo}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1 className="home-title">{thesisTitle}</h1>
              <Pencil size={13} strokeWidth={1.6} className="home-title-edit-icon" />
            </div>
            <p className="home-sub">{thesisMetaLine}</p>
          </button>

          <div className="home-hero-actions">
            <button className="btn btn-ghost btn-sm" onClick={props.onOpenWizard}>
              <span>{isEn ? 'AI setup guide' : 'Vodič za AI'}</span>
            </button>
          </div>
        </section>

        {/* ONE SINGLE FOCUS CARD — Zero Overwhelm */}
        <section className="focus-card">
          <div className="focus-card-top">
            <div className="phase-trail" aria-label="Progress">
              {phases.map((label, idx) => (
                <span key={label} className="phase-trail-item">
                  {idx > 0 && <span className="phase-sep">·</span>}
                  <span className={idx === phaseIndex ? 'is-current' : idx < phaseIndex ? 'is-past' : ''}>
                    {label}
                  </span>
                </span>
              ))}
            </div>
            {props.chapters.length > 0 && (
              <span className="mono-num panel-muted" style={{ fontSize: 12 }}>
                {props.chapters.length} {isEn ? 'ch.' : 'pog.'} · {totalWords.toLocaleString()} {s.words} · ~{totalPages} {s.pages}
              </span>
            )}
          </div>

          <h2 className="focus-heading">{nextFocus.title}</h2>
          <p className="gps-desc">{nextFocus.desc}</p>

          <div className="gps-actions" style={{ marginTop: 8 }}>
            <button className="btn btn-primary" onClick={nextFocus.primaryAction}>
              {nextFocus.primaryIcon === 'copy' &&
                (copiedKey === 'ai' ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.7} />)}
              <span>{nextFocus.primaryLabel}</span>
              {nextFocus.primaryIcon === 'arrow' && <ArrowRight size={14} strokeWidth={1.7} />}
            </button>

            <button className="btn btn-secondary" onClick={nextFocus.secondaryAction}>
              {nextFocus.secondaryIcon === 'copy' &&
                (copiedKey === 'ai' ? <Check size={14} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.6} />)}
              {nextFocus.secondaryIcon === 'upload' && <Upload size={13} strokeWidth={1.6} />}
              {nextFocus.secondaryIcon === 'fileplus' && <FilePlus size={13} strokeWidth={1.6} />}
              {nextFocus.secondaryIcon === 'file' && <FileText size={13} strokeWidth={1.6} />}
              <span>{nextFocus.secondaryLabel}</span>
            </button>
          </div>
        </section>

        {/* QUIET COLLAPSIBLE MATERIALS SHELF — Expand Only When Needed */}
        <section
          className={`assets-disclosure ${dragSmart ? 'is-dragover' : ''}`}
          onDragOver={(e) => {
            if (!assetsOpen) {
              e.preventDefault();
              setDragSmart(true);
            }
          }}
          onDragLeave={() => setDragSmart(false)}
          onDrop={async (e) => {
            if (!assetsOpen) {
              e.preventDefault();
              setDragSmart(false);
              if (e.dataTransfer.files?.length) {
                await props.onUploadSmartFiles(e.dataTransfer.files);
                setAssetsOpen(true);
              }
            }
          }}
        >
          <div className="assets-disclosure-bar">
            <button
              className="assets-disclosure-toggle"
              onClick={() => setAssetsOpen((v) => !v)}
              aria-expanded={assetsOpen}
            >
              {assetsOpen ? <ChevronDown size={15} strokeWidth={1.8} /> : <ChevronRight size={15} strokeWidth={1.8} />}
              <span className="assets-disclosure-title">
                {isEn ? 'My materials' : 'Moja gradiva'}
              </span>
              <span className="mono-num panel-muted" style={{ fontSize: 12 }}>
                {totalFiles} {isEn ? (totalFiles === 1 ? 'file' : 'files') : 'dat.'}
              </span>
              {missing.length > 0 ? (
                <span className="asset-badge is-partial" style={{ width: 'auto' }}>
                  {missing.length} {isEn ? 'missing' : 'manjka'}
                </span>
              ) : (
                <span className="asset-badge is-have" style={{ width: 'auto' }}>
                  {isEn ? 'Ready' : 'Pripravljeno'}
                </span>
              )}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => triggerUpload('__smart__')}>
                <Upload size={13} strokeWidth={1.6} />
                <span>{isEn ? 'Drop / add' : 'Dodaj'}</span>
              </button>
              <button
                className="icon-btn"
                style={{ width: 28, height: 28 }}
                onClick={() => props.onRevealFolder()}
                title={s.openWorkspaceFolder}
              >
                <FolderOpen size={14} strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {assetsOpen && (
            <div className="assets-disclosure-body">
              <div className="asset-table">
                {props.readiness.items.map((item) => {
                  const folder = foldersById.get(item.folderId);
                  const label = isEn ? item.labelEn : item.labelSl;
                  const hint = isEn ? item.hintEn : item.hintSl;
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
                            <span>{isEn ? 'Add' : 'Dodaj'}</span>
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
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
