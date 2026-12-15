import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { TopNav } from './components/TopNav';
import { OnboardingWizard } from './components/OnboardingWizard';
import { ChaptersView } from './components/ChaptersView';
import { FilesSidebar } from './components/FilesSidebar';
import { RevisionsView } from './components/RevisionsView';
import { ChecksView } from './components/ChecksView';
import { FileViewer, type ActivePreviewFile } from './components/FileViewer';
import { ExportModal, ProjectModal } from './components/Modals';
import { api } from './lib/api';
import { countWordsFromText } from './lib/markdown';
import type {
  AppTab,
  ChecksResult,
  Lang,
  PaperFont,
  ProjectMeta,
  Theme,
  WorkspaceData,
} from './types';

declare global {
  interface Window {
    __INITIAL_WORKSPACE__?: WorkspaceData;
  }
}

function classifyFolderForFile(fileName: string): string {
  const lower = fileName.toLowerCase();
  const ext = lower.includes('.') ? lower.slice(lower.lastIndexOf('.') + 1) : '';
  if (/(dispozic|prijav|sklep|proposal|approval)/i.test(lower)) return 'official';
  if (ext === 'docx' || /(pravil|navodil|predlog|smernic|template|rules|guideline)/i.test(lower)) return 'rules';
  if (/(mentor|dkum|rul|diplom|magistr|thesis)/i.test(lower)) return 'mentor';
  if (['csv', 'xlsx', 'xls', 'png', 'jpg', 'jpeg', 'svg', 'webp', 'tsv'].includes(ext)) return 'data';
  return 'literature';
}

export function App() {
  const boot = typeof window !== 'undefined' ? window.__INITIAL_WORKSPACE__ || null : null;

  const [lang, setLang] = useState<Lang>(() => {
    const p = new URLSearchParams(window.location.search).get('lang');
    if (p === 'en' || p === 'sl') return p;
    return (localStorage.getItem('diploma-os-lang') as Lang) || 'sl';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    const p = new URLSearchParams(window.location.search).get('theme');
    if (p === 'light' || p === 'dark') return p;
    const saved = localStorage.getItem('diploma-os-theme') as Theme | null;
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [paperFont] = useState<PaperFont>(() => (localStorage.getItem('diploma-os-font') as PaperFont) || 'serif');

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const p = new URLSearchParams(window.location.search).get('tab');
    if (p === 'revisions') return 'revisions';
    return 'chapters';
  });

  const [showChaptersPane, setShowChaptersPane] = useState<boolean>(true);
  const [showFilesPane, setShowFilesPane] = useState<boolean>(
    () => localStorage.getItem('diploma-os-files-pane') !== '0'
  );

  const [workspace, setWorkspace] = useState<WorkspaceData | null>(boot);
  const [activeFile, setActiveFile] = useState<string | null>(boot?.initialChapter?.file || null);
  const [activeContent, setActiveContent] = useState<string>(boot?.initialChapter?.content || '');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [externalUpdatePending, setExternalUpdatePending] = useState(false);
  const [aiLiveDetected, setAiLiveDetected] = useState<boolean>(
    () => localStorage.getItem('diploma-os-ai-connected') === '1'
  );

  const [previewFile, setPreviewFile] = useState<ActivePreviewFile | null>(() => {
    const qp = new URLSearchParams(window.location.search).get('preview');
    if (!qp || !boot) return null;
    const [folderId, ...rest] = qp.split(':');
    const name = rest.join(':');
    const folder = boot.folders.find((f) => f.id === folderId);
    const file = folder?.files.find((f) => f.name === name);
    if (!folder || !file) return null;
    return {
      folderId: folder.id,
      folderLabel: folder.labelSl,
      name: file.name,
      ext: file.ext,
      size: file.size,
    };
  });
  const [previewSplit, setPreviewSplit] = useState(true);

  const [checks, setChecks] = useState<ChecksResult | null>(null);
  const [checksLoading, setChecksLoading] = useState(false);
  const [modal, setModal] = useState<'project' | 'export' | 'checks' | null>(null);
  const [showWizard, setShowWizard] = useState<boolean>(() => {
    const qp = new URLSearchParams(window.location.search).get('wizard');
    if (qp === '1') return true;
    if (qp === '0') return false;
    if (localStorage.getItem('diploma-os-wizard-done') === '1') return false;
    const isFresh =
      boot &&
      !boot.meta.university &&
      !boot.meta.titleLocal &&
      boot.chapters.length === 0;
    return Boolean(isFresh);
  });
  const [toast, setToast] = useState<string | null>(null);

  const pendingSaveRef = useRef<{ file: string; content: string; timer: number } | null>(null);
  const activeFileRef = useRef<string | null>(activeFile);
  activeFileRef.current = activeFile;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('diploma-os-theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('diploma-os-lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('diploma-os-files-pane', showFilesPane ? '1' : '0');
  }, [showFilesPane]);

  const flushPendingSave = useCallback(async () => {
    const pending = pendingSaveRef.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pendingSaveRef.current = null;
    setSaveState('saving');
    try {
      await api.saveChapter(pending.file, pending.content);
      setSaveState('saved');
    } catch {
      setSaveState('unsaved');
    }
  }, []);

  const selectChapter = useCallback(
    async (file: string, bypassCache = false) => {
      await flushPendingSave();

      const cached = !bypassCache ? api.getCachedChapter(file) : undefined;
      if (cached) {
        setActiveFile(file);
        setActiveContent(cached.content);
        setSaveState('saved');
        setExternalUpdatePending(false);
      }

      const detail = await api.getChapter(file, bypassCache);
      setActiveFile(detail.file);
      setActiveContent(detail.content);
      setSaveState('saved');
      setExternalUpdatePending(false);
    },
    [flushPendingSave]
  );

  const refreshWorkspace = useCallback(
    async (openFirstIfNone = false) => {
      const data = await api.getWorkspace();
      setWorkspace(data);
      if (openFirstIfNone && !activeFileRef.current && data.chapters.length > 0) {
        await selectChapter(data.chapters[0].file);
      }
      return data;
    },
    [selectChapter]
  );

  useEffect(() => {
    if (!boot) {
      refreshWorkspace(true);
    }
  }, [boot, refreshWorkspace]);

  // Live SSE sync with external AI agents (Antigravity / Cursor / Claude / Codex)
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.addEventListener('workspace-change', (ev) => {
      try {
        const payload = JSON.parse((ev as MessageEvent).data) as { files: string[]; external: boolean };
        if (!payload.external) return;
        if (payload.files.some((f) => f.startsWith('_sistem/') || f.startsWith('04_Poglavja/'))) {
          setAiLiveDetected(true);
          localStorage.setItem('diploma-os-ai-connected', '1');
        }
        refreshWorkspace(true);
        const cur = activeFileRef.current;
        if (cur && payload.files.some((f) => f.endsWith(cur))) {
          setExternalUpdatePending(true);
        }
      } catch {
        // ignore
      }
    });
    return () => es.close();
  }, [refreshWorkspace]);

  const handleChangeMarkdown = useCallback((file: string, nextMd: string) => {
    setActiveContent(nextMd);

    const words = countWordsFromText(nextMd);
    setWorkspace((prev) =>
      prev
        ? {
            ...prev,
            chapters: prev.chapters.map((c) => (c.file === file ? { ...c, words } : c)),
          }
        : prev
    );

    setSaveState('unsaved');
    if (pendingSaveRef.current && pendingSaveRef.current.file === file) {
      window.clearTimeout(pendingSaveRef.current.timer);
    }

    const timer = window.setTimeout(async () => {
      pendingSaveRef.current = null;
      setSaveState('saving');
      try {
        await api.saveChapter(file, nextMd);
        setSaveState('saved');
      } catch {
        setSaveState('unsaved');
      }
    }, 350);

    pendingSaveRef.current = { file, content: nextMd, timer };
  }, []);

  const handleCreateChapter = async () => {
    const title = window.prompt(lang === 'en' ? 'Chapter title:' : 'Naslov poglavja:');
    if (!title?.trim()) return;
    const nextIdx = String((workspace?.chapters.length || 0) + 1).padStart(2, '0');
    const slug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    const created = await api.createChapter(title.trim(), `${nextIdx}_${slug || 'poglavje'}.md`);
    await refreshWorkspace(false);
    await selectChapter(created.file);
    setActiveTab('chapters');
  };

  const handleSeedDefaults = async () => {
    const res = await api.seedDefaultChapters(lang);
    await refreshWorkspace(false);
    const first = res.chapters[0];
    if (first) await selectChapter(first.file, true);
    setActiveTab('chapters');
    showToast(lang === 'en' ? 'Created 8 academic chapters' : 'Ustvarjenih 8 poglavij');
  };

  const handleCopyStartPrompt = async () => {
    if (!workspace) return;
    const haveLines = workspace.readiness.items
      .filter((i) => i.files.length > 0)
      .map((i) => `- ${i.dir}/: ${i.files.map((f) => f.name).join(', ')}`);
    const missing = lang === 'en' ? workspace.readiness.missingEn : workspace.readiness.missingSl;
    const prompt =
      lang === 'en'
        ? [
            'start',
            '',
            'Files I already added:',
            ...(haveLines.length ? haveLines : ['- None yet']),
            ...(missing.length ? ['', 'Still missing:', ...missing.map((m) => `- ${m}`)] : []),
            '',
            'Please inspect my files, extract faculty rules & mentor style, and guide me to start writing.',
          ].join('\n')
        : [
            'začni',
            '',
            'Datoteke, ki sem jih že dodal/a:',
            ...(haveLines.length ? haveLines : ['- Še brez datotek']),
            ...(missing.length ? ['', 'Kaj še manjka:', ...missing.map((m) => `- ${m}`)] : []),
            '',
            'Prosim preglej naložene datoteke, izvleci pravila fakultete in slog mentorja ter začniva pisati.',
          ].join('\n');
    await navigator.clipboard.writeText(prompt);
    showToast(
      lang === 'en'
        ? 'Starter prompt copied — paste into your AI chat'
        : 'Začetni ukaz kopiran — prilepi ga v svoj AI klepet'
    );
  };

  const handleUploadFiles = async (folderId: string, files: FileList | File[]) => {
    const list = Array.from(files);
    for (const f of list) {
      await api.uploadFile(folderId, f);
    }
    await refreshWorkspace(false);
    showToast(
      lang === 'en'
        ? `Added ${list.length} file${list.length > 1 ? 's' : ''}`
        : `Dodanih datotek: ${list.length}`
    );
  };

  const handleUploadSmartFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    const results: { name: string; folderLabel: string }[] = [];
    const folderLookup = new Map((workspace?.folders || []).map((f) => [f.id, f]));

    for (const f of list) {
      const targetId = classifyFolderForFile(f.name);
      await api.uploadFile(targetId, f);
      const folder = folderLookup.get(targetId);
      results.push({
        name: f.name,
        folderLabel: folder ? (lang === 'en' ? folder.labelEn : folder.labelSl) : targetId,
      });
    }
    await refreshWorkspace(false);
    showToast(
      lang === 'en'
        ? `Sorted ${list.length} file${list.length > 1 ? 's' : ''} automatically`
        : `Samodejno razvrščenih datotek: ${list.length}`
    );
    return results;
  };

  const handleDeleteFile = async (folderId: string, fileName: string) => {
    await api.deleteFile(folderId, fileName);
    if (previewFile && previewFile.folderId === folderId && previewFile.name === fileName) {
      setPreviewFile(null);
      setPreviewSplit(true);
    }
    await refreshWorkspace(false);
  };

  const handleCreateSnapshot = async (note?: string) => {
    await flushPendingSave();
    const snap = await api.createSnapshot(undefined, note);
    await refreshWorkspace(false);
    showToast(`${lang === 'en' ? 'Saved' : 'Shranjeno'} ${snap.label}`);
  };

  const handleRestoreChapter = async (snapshotId: string, file: string) => {
    await api.restoreSnapshotChapter(snapshotId, file);
    if (activeFile === file) {
      await selectChapter(file, true);
    }
    await refreshWorkspace(false);
    showToast(lang === 'en' ? `Restored from ${snapshotId}` : `Obnovljeno iz ${snapshotId}`);
  };

  const handleRunChecks = async () => {
    await flushPendingSave();
    setChecksLoading(true);
    try {
      const res = await api.runChecks();
      setChecks(res);
    } finally {
      setChecksLoading(false);
    }
  };

  const handleOpenChecksModal = () => {
    setModal('checks');
    if (!checks) {
      handleRunChecks();
    }
  };

  if (!workspace) {
    return <div className="app-shell" />;
  }

  if (showWizard) {
    return (
      <>
        <OnboardingWizard
          lang={lang}
          onLangChange={setLang}
          rootDir={workspace.rootDir}
          folders={workspace.folders.filter((f) => f.id !== 'system')}
          aiLiveDetected={aiLiveDetected}
          onUploadSmartFiles={handleUploadSmartFiles}
          onRevealFolder={() => api.revealFolder()}
          onFinish={() => {
            localStorage.setItem('diploma-os-wizard-done', '1');
            setActiveTab('chapters');
            setShowWizard(false);
          }}
          onToast={showToast}
        />
        {toast && <div className="toast">{toast}</div>}
      </>
    );
  }

  const openTicketCount = workspace.tickets.filter((tk) => !tk.done).length;
  const activePreviewKey = previewFile ? `${previewFile.folderId}:${previewFile.name}` : null;

  return (
    <div className="app-shell">
      <TopNav
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'))}
        activeTab={activeTab}
        onTabChange={async (tab) => {
          await flushPendingSave();
          setActiveTab(tab);
        }}
        saveState={saveState}
        openTicketCount={openTicketCount}
        showChaptersPane={showChaptersPane}
        onToggleChaptersPane={() => setShowChaptersPane((v) => !v)}
        showFilesPane={showFilesPane}
        onToggleFilesPane={() => setShowFilesPane((v) => !v)}
        onOpenWizard={() => setShowWizard(true)}
      />

      <div className={`workspace-body ${previewFile && previewSplit ? 'is-split-active' : ''}`}>
        {activeTab === 'chapters' && (
          <ChaptersView
            lang={lang}
            meta={workspace.meta}
            chapters={workspace.chapters}
            activeFile={activeFile}
            content={activeContent}
            paperFont={paperFont}
            externalUpdatePending={externalUpdatePending}
            hideRail={!showChaptersPane}
            hideEditor={Boolean(previewFile && !previewSplit)}
            compactToolbar={Boolean(previewFile && previewSplit)}
            onSelectChapter={(file) => {
              if (!previewSplit) {
                setPreviewFile(null);
              }
              selectChapter(file);
            }}
            onCreateChapter={handleCreateChapter}
            onSeedDefaults={handleSeedDefaults}
            onCopyStartPrompt={handleCopyStartPrompt}
            onChangeMarkdown={handleChangeMarkdown}
            onReloadExternal={() => activeFile && selectChapter(activeFile, true)}
            onDismissExternal={() => setExternalUpdatePending(false)}
            onQuickSnapshot={() => handleCreateSnapshot()}
            onOpenExport={() => setModal('export')}
            onOpenChecks={handleOpenChecksModal}
            onOpenProjectSetup={() => setModal('project')}
            onToast={showToast}
          />
        )}

        {activeTab === 'revisions' && !previewFile && (
          <RevisionsView
            lang={lang}
            chapters={workspace.chapters}
            snapshots={workspace.snapshots}
            tickets={workspace.tickets}
            onAddMentorFeedback={async (text) => {
              const res = await api.addMentorFeedback(text);
              setWorkspace((prev) => (prev ? { ...prev, tickets: res.tickets } : prev));
            }}
            onToggleTicket={async (id) => {
              const res = await api.toggleMentorTicket(id);
              setWorkspace((prev) => (prev ? { ...prev, tickets: res.tickets } : prev));
            }}
            onCreateSnapshot={handleCreateSnapshot}
            onRestoreChapter={handleRestoreChapter}
            onToast={showToast}
          />
        )}

        {previewFile && (
          <FileViewer
            lang={lang}
            file={previewFile}
            splitMode={previewSplit}
            onToggleSplit={() => setPreviewSplit((cur) => !cur)}
            onClose={() => {
              setPreviewFile(null);
              setPreviewSplit(true);
            }}
          />
        )}

        {activeTab === 'chapters' && showFilesPane && (
          <FilesSidebar
            lang={lang}
            folders={workspace.folders}
            activePreviewKey={activePreviewKey}
            onPreviewFile={(folder, file) => {
              setPreviewFile({
                folderId: folder.id,
                folderLabel: lang === 'en' ? folder.labelEn : folder.labelSl,
                name: file.name,
                ext: file.ext,
                size: file.size,
              });
              setPreviewSplit(true);
            }}
            onUploadFiles={handleUploadFiles}
            onUploadSmartFiles={handleUploadSmartFiles}
            onDeleteFile={handleDeleteFile}
            onRevealFolder={(dir) => api.revealFolder(dir)}
          />
        )}
      </div>

      {modal === 'project' && (
        <ProjectModal
          lang={lang}
          meta={workspace.meta}
          onSave={async (patch: Partial<ProjectMeta>) => {
            await api.updateContext(patch);
            await refreshWorkspace(false);
            showToast(lang === 'en' ? 'Thesis details saved' : 'Podatki naloge shranjeni');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'export' && (
        <ExportModal
          lang={lang}
          activeFile={activeFile}
          settings={workspace.settings}
          onExport={async (opts) => {
            await flushPendingSave();
            const res = await api.exportDocx(opts);
            await refreshWorkspace(false);
            return res;
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'checks' && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="checks-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="icon-btn checks-modal-close"
              onClick={() => setModal(null)}
              aria-label="Close"
            >
              <X size={16} strokeWidth={1.8} />
            </button>
            <ChecksView
              lang={lang}
              checks={checks}
              checksLoading={checksLoading}
              sources={workspace.sources}
              onRunChecks={handleRunChecks}
              onAddSource={async (payload) => {
                const res = await api.addSource(payload);
                setWorkspace((prev) => (prev ? { ...prev, sources: res.sources } : prev));
              }}
              onToast={showToast}
            />
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
