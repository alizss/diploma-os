import { useCallback, useEffect, useRef, useState } from 'react';
import { TopNav } from './components/TopNav';
import { HomeView } from './components/HomeView';
import { ChaptersView } from './components/ChaptersView';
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

  const [paperFont, setPaperFont] = useState<PaperFont>(() => (localStorage.getItem('diploma-os-font') as PaperFont) || 'serif');

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const p = new URLSearchParams(window.location.search).get('tab');
    if (p === 'home' || p === 'chapters' || p === 'revisions' || p === 'checks') return p;
    return 'home';
  });

  const [workspace, setWorkspace] = useState<WorkspaceData | null>(boot);
  const [activeFile, setActiveFile] = useState<string | null>(boot?.initialChapter?.file || null);
  const [activeContent, setActiveContent] = useState<string>(boot?.initialChapter?.content || '');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [externalUpdatePending, setExternalUpdatePending] = useState(false);

  const [previewFile, setPreviewFile] = useState<ActivePreviewFile | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);

  const [checks, setChecks] = useState<ChecksResult | null>(null);
  const [checksLoading, setChecksLoading] = useState(false);
  const [modal, setModal] = useState<'project' | 'export' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Per-file pending save tracker — prevents cross-chapter overwrites on fast switching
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
    localStorage.setItem('diploma-os-font', paperFont);
  }, [paperFont]);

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
      // Flush any unsaved edits to the PREVIOUS chapter before loading the next one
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
        refreshWorkspace(false);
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

  const handleDeleteFile = async (folderId: string, fileName: string) => {
    await api.deleteFile(folderId, fileName);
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

  if (!workspace) {
    return <div className="app-shell" />;
  }

  const openTicketCount = workspace.tickets.filter((tk) => !tk.done).length;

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
          if (tab === 'checks' && !checks) {
            handleRunChecks();
          }
        }}
        saveState={saveState}
        openTicketCount={openTicketCount}
      />

      <div className="workspace-body">
        {(!previewFile || !previewExpanded) && (
          <>
            {activeTab === 'home' && (
              <HomeView
                lang={lang}
                rootDir={workspace.rootDir}
                meta={workspace.meta}
                chapters={workspace.chapters}
                folders={workspace.folders}
                readiness={workspace.readiness}
                snapshots={workspace.snapshots}
                onOpenProjectSetup={() => setModal('project')}
                onSeedDefaults={handleSeedDefaults}
                onGoToChapters={() => setActiveTab('chapters')}
                onGoToRevisions={() => setActiveTab('revisions')}
                onGoToChecks={() => {
                  setActiveTab('checks');
                  if (!checks) handleRunChecks();
                }}
                onUploadFiles={handleUploadFiles}
                onDeleteFile={handleDeleteFile}
                onPreviewFile={(folder, file) =>
                  setPreviewFile({
                    folderId: folder.id,
                    folderLabel: lang === 'en' ? folder.labelEn : folder.labelSl,
                    name: file.name,
                    ext: file.ext,
                    size: file.size,
                  })
                }
                onRevealFolder={(dir) => api.revealFolder(dir)}
                onToast={showToast}
              />
            )}

            {activeTab === 'chapters' && (
              <ChaptersView
                lang={lang}
                chapters={workspace.chapters}
                activeFile={activeFile}
                content={activeContent}
                paperFont={paperFont}
                onPaperFontChange={setPaperFont}
                externalUpdatePending={externalUpdatePending}
                onSelectChapter={(file) => selectChapter(file)}
                onCreateChapter={handleCreateChapter}
                onSeedDefaults={handleSeedDefaults}
                onChangeMarkdown={handleChangeMarkdown}
                onReloadExternal={() => activeFile && selectChapter(activeFile, true)}
                onDismissExternal={() => setExternalUpdatePending(false)}
                onQuickSnapshot={() => handleCreateSnapshot()}
                onOpenExport={() => setModal('export')}
                onToast={showToast}
              />
            )}

            {activeTab === 'revisions' && (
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

            {activeTab === 'checks' && (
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
            )}
          </>
        )}

        {previewFile && (
          <FileViewer
            lang={lang}
            file={previewFile}
            expanded={previewExpanded}
            onToggleExpand={() => setPreviewExpanded((v) => !v)}
            onClose={() => {
              setPreviewFile(null);
              setPreviewExpanded(false);
            }}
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

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
