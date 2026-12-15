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

  // Compute the SINGLE next step from real workspace state
  const nextFocus = (() => {
    if (!aiConnected) {
      return {
        kicker: isEn ? 'Next step · 1 minute' : 'Naslednji korak · 1 minuta',
        title: isEn ? 'Connect your AI tool to start' : 'Poveži svoje AI orodje za začetek',
        desc: isEn
          ? 'Open this folder in Cursor, Antigravity, Claude Desktop, or Codex and type "start". Your AI guides the whole thesis natively and syncs live here.'
          : 'Odpri to mapo v Cursor, Antigravity, Claude Desktop ali Codex in napiši »začni«. AI te vodi skozi celotno nalogo, vse pa se v živo prikazuje tukaj.',
        primaryLabel: isEn ? 'Open AI setup guide' : 'Odpri vodič za AI',
        primaryAction: props.onOpenWizard,
        secondaryLabel: isEn ? 'Copy "start" prompt' : 'Kopiraj ukaz za AI',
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
        kicker: isEn ? 'Next step · Preparation' : 'Naslednji korak · Priprava',
        title: isEn
          ? `Add ${missing.length} missing material${missing.length > 1 ? 's' : ''} — or let AI find them`
          : `Manjka še ${missing.length} gradiv — ali pa ti jih pomaga poiskati AI`,
        desc: isEn
          ? `Still missing: ${missing.slice(0, 3).join(' · ')}. Copy the summary below into your AI chat so it checks your files and helps collect the rest.`
          : `Še manjka: ${missing.slice(0, 3).join(' · ')}. Kopiraj povzetek v klepet z AI, da pregleda tvoja gradiva in pomaga poiskati manjkajoče.`,
        primaryLabel: isEn ? 'Copy gap analysis for AI' : 'Kopiraj analizo za AI',
        primaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('start'),
            isEn ? 'Gap analysis copied — paste into AI' : 'Analiza kopirana — prilepi v svoj AI'
          ),
        secondaryLabel: isEn ? 'Drop files' : 'Dodaj gradiva',
        secondaryAction: () => triggerUpload('__smart__'),
      };
    }

    if (props.chapters.length === 0) {
      return {
        kicker: isEn ? 'Next step · Start writing' : 'Naslednji korak · Začetek pisanja',
        title: isEn ? 'Create your chapters and start with Theory' : 'Ustvari poglavja in začni s 3. poglavjem (Teorija)',
        desc: isEn
          ? 'Create the 8 academic chapters in one click, or type "start" in your AI tool so it drafts the structure with you.'
          : 'Ustvari pripravljeno strukturo 8 poglavij z enim klikom ali napiši »začni« v svojem AI orodju, da jih pripravi s tabo.',
        primaryLabel: s.create8Chapters,
        primaryAction: props.onSeedDefaults,
        secondaryLabel: isEn ? 'Copy prompt for AI' : 'Kopiraj ukaz za AI',
        secondaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('start'),
            isEn ? 'Prompt copied' : 'Ukaz kopiran za AI'
          ),
      };
    }

    if (openTickets > 0) {
      return {
        kicker: isEn ? 'Next step · Advisor feedback' : 'Naslednji korak · Popravki mentorja',
        title: isEn
          ? `Finish ${openTickets} open advisor note${openTickets > 1 ? 's' : ''} and copy changes to Word`
          : `Uredi še ${openTickets} ${openTickets === 1 ? 'pripombo' : openTickets === 2 ? 'pripombi' : 'pripombe'} mentorja`,
        desc: isEn
          ? 'Work through your checklist in Revisions, then copy only the changed paragraphs cleanly into your official Word template.'
          : 'V zavihku Popravki obkljukaj rešene pripombe, nato pa z enim klikom kopiraj samo spremenjene odstavke v uradno Word predlogo.',
        primaryLabel: isEn ? `Open Revisions (${openTickets})` : `Odpri Popravke (${openTickets})`,
        primaryAction: props.onGoToRevisions,
        secondaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
        secondaryAction: props.onGoToChapters,
      };
    }

    if (props.snapshots.length === 0) {
      return {
        kicker: isEn ? 'Next step · Writing' : 'Naslednji korak · Pisanje',
        title: isEn ? 'Continue writing your chapters' : 'Nadaljuj pisanje svoje naloge',
        desc: isEn
          ? 'Write with your AI or directly in Thesis. When ready for your advisor, run Checks, save V1, and click Copy for Word into your official faculty template.'
          : 'Piši z AI ali neposredno v zavihku Naloga. Ko bo osnutek pripravljen za mentorja, zaženi Preveri, shrani V1 in klikni Kopiraj za Word.',
        primaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
        primaryAction: props.onGoToChapters,
        secondaryLabel: isEn ? 'Copy "continue" for AI' : 'Kopiraj "nadaljujemo" za AI',
        secondaryAction: () =>
          copyText(
            'ai',
            buildAiPrompt('continue'),
            isEn ? 'Copied "continue" prompt' : 'Kopiran ukaz "nadaljujemo" za AI'
          ),
      };
    }

    return {
      kicker: isEn ? 'Next step · Polish & submit' : 'Naslednji korak · Pregled in oddaja',
      title: isEn ? 'Review changes since your last version' : 'Preglej spremembe in posodobi uradni Word',
      desc: isEn
        ? 'Compare your latest draft against saved versions in Revisions, or open Thesis to run a final quality check before submitting.'
        : 'V Popravkih vidiš natančno spremenjene odstavke od zadnje verzije, v Nalogi pa z enim klikom preveriš kratice in AI fraze pred oddajo.',
      primaryLabel: isEn ? 'Open Revisions' : 'Odpri Popravke',
      primaryAction: props.onGoToRevisions,
      secondaryLabel: isEn ? 'Open Thesis' : 'Odpri Nalogo',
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
            <span className="gps-kicker">{nextFocus.kicker}</span>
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
              {props.chapters.length === 0 && missing.length === 0 && aiConnected ? (
                <FilePlus size={14} strokeWidth={1.7} />
              ) : null}
              <span>{nextFocus.primaryLabel}</span>
              <ArrowRight size={14} strokeWidth={1.7} />
            </button>

            <button className="btn btn-secondary" onClick={nextFocus.secondaryAction}>
              {copiedKey === 'ai' ? <Check size={14} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.6} />}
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
