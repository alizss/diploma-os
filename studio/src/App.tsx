import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { DocumentEditor } from './components/DocumentEditor';
import { WordPreview } from './components/WordPreview';
import { FileViewer, type ActivePreviewFile } from './components/FileViewer';
import { RightInspector } from './components/RightInspector';
import { CommandPalette, ExportModal, ProjectModal, SettingsModal } from './components/Modals';
import { api } from './lib/api';
import { countWordsFromText } from './lib/markdown';
import type {
  ChapterFull,
  ChecksResult,
  InspectorTab,
  Lang,
  PaperFont,
  ProjectMeta,
  StudioSettings,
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

  const [workspace, setWorkspace] = useState<WorkspaceData | null>(boot);
  const [activeFile, setActiveFile] = useState<string | null>(boot?.initialChapter?.file || null);
  const [activeContent, setActiveContent] = useState<string>(boot?.initialChapter?.content || '');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(() => !new URLSearchParams(window.location.search).get('preview'));
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('copilot');
  const [mode, setMode] = useState<'write' | 'word' | 'compare'>(() => {
    const p = new URLSearchParams(window.location.search).get('mode');
    return p === 'word' ? 'word' : 'write';
  });
  const [chaptersFull, setChaptersFull] = useState<ChapterFull[]>(boot?.chaptersFull || []);
  const [wordScrollTarget, setWordScrollTarget] = useState<{ file: string; heading?: string; seq: number } | null>(null);
  const [previewFile, setPreviewFile] = useState<ActivePreviewFile | null>(() => {
    const p = new URLSearchParams(window.location.search).get('preview');
    if (!p || !boot) return null;
    const [folderId, ...rest] = p.split('/');
    const name = rest.join('/');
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
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [compareSnapshotId, setCompareSnapshotId] = useState<string | null>(null);
  const [compareSnapshotContent, setCompareSnapshotContent] = useState<string>('');
  const [externalUpdatePending, setExternalUpdatePending] = useState(false);

  const [checks, setChecks] = useState<ChecksResult | null>(null);
  const [checksLoading, setChecksLoading] = useState(false);
  const [insertSignal, setInsertSignal] = useState<{ text: string; seq: number } | null>(null);

  const [modal, setModal] = useState<'project' | 'export' | 'settings' | 'command' | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const saveTimerRef = useRef<number | null>(null);
  const activeFileRef = useRef<string | null>(null);
  activeFileRef.current = activeFile;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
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

  const selectChapter = useCallback(async (file: string, bypassCache = false) => {
    // Instant <5ms render if cached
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
  }, []);

  const refreshWorkspace = useCallback(async (openFirstIfNone = false) => {
    const data = await api.getWorkspace();
    setWorkspace(data);
    if (openFirstIfNone && !activeFileRef.current && data.chapters.length > 0) {
      await selectChapter(data.chapters[0].file);
    }
    return data;
  }, [selectChapter]);

  const refreshChaptersFull = useCallback(async () => {
    const res = await api.getAllChaptersFull();
    setChaptersFull(res.chapters);
  }, []);

  // Initial load (skip redundant fetch when hydrated synchronously by server)
  useEffect(() => {
    if (!boot) {
      refreshWorkspace(true);
    }
    refreshChaptersFull();
  }, [boot, refreshWorkspace, refreshChaptersFull]);

  // Live SSE sync with external AI agents (Cursor / Antigravity / Claude Code / Codex)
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

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setModal((m) => (m === 'command' ? null : 'command'));
      } else if (mod && e.key === '\\') {
        e.preventDefault();
        setLeftOpen((v) => !v);
      } else if (mod && e.key === '/') {
        e.preventDefault();
        setRightOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auto-save active chapter (debounced 350ms for 60fps typing)
  const handleChangeMarkdown = useCallback((nextMd: string) => {
    setActiveContent(nextMd);
    const file = activeFileRef.current;
    if (!file) return;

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
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      setSaveState('saving');
      try {
        await api.saveChapter(file, nextMd);
        setSaveState('saved');
        refreshChaptersFull();
      } catch {
        setSaveState('unsaved');
      }
    }, 350);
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
  };

  const handleSeedDefaults = async () => {
    const res = await api.seedDefaultChapters(lang);
    await refreshWorkspace(false);
    await refreshChaptersFull();
    const startChapter = res.chapters.find((c) => c.file.startsWith('03_')) || res.chapters[0];
    if (startChapter) await selectChapter(startChapter.file);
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
    const snap = await api.createSnapshot(undefined, note);
    await refreshWorkspace(false);
    showToast(`${lang === 'en' ? 'Saved' : 'Shranjeno'} ${snap.label}`);
  };

  const openCompareWithSnapshot = async (snapshotId: string) => {
    if (!activeFile) return;
    const res = await api.getSnapshotChapter(snapshotId, activeFile);
    setCompareSnapshotId(snapshotId);
    setCompareSnapshotContent(res.content);
    setMode('compare');
  };

  const handleRestoreSnapshot = async (snapshotId: string) => {
    if (!activeFile) return;
    await api.restoreSnapshotChapter(snapshotId, activeFile);
    await selectChapter(activeFile, true);
    setMode('write');
    showToast(lang === 'en' ? `Restored from ${snapshotId}` : `Obnovljeno iz ${snapshotId}`);
  };

  const handleRunChecks = async () => {
    setChecksLoading(true);
    setRightOpen(true);
    setInspectorTab('checks');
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

  const activeChapterObj = workspace.chapters.find((c) => c.file === activeFile);

  return (
    <div className="app-shell">
      <TopBar
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        leftOpen={leftOpen}
        onToggleLeft={() => setLeftOpen((v) => !v)}
        rightOpen={rightOpen}
        onToggleRight={() => setRightOpen((v) => !v)}
        chapterTitle={activeChapterObj?.title || ''}
        saveState={saveState}
        wordCount={activeChapterObj?.words || 0}
        mode={mode}
        onModeChange={async (m) => {
          if (m === 'compare' && workspace.snapshots.length > 0) {
            await openCompareWithSnapshot(compareSnapshotId || workspace.snapshots[0].id);
          } else if (m === 'word') {
            await refreshChaptersFull();
            setMode('word');
          } else {
            setMode('write');
          }
        }}
        hasSnapshots={workspace.snapshots.length > 0}
        onQuickSnapshot={() => handleCreateSnapshot()}
        onOpenExport={() => setModal('export')}
        onOpenSettings={() => setModal('settings')}
        onOpenCommand={() => setModal('command')}
      />

      <div className="workspace-body">
        {leftOpen && (
          <LeftSidebar
            lang={lang}
            meta={workspace.meta}
            chapters={workspace.chapters}
            chaptersFull={chaptersFull}
            activeFile={activeFile}
            activePreviewKey={previewFile ? `${previewFile.folderId}/${previewFile.name}` : null}
            folders={workspace.folders}
            onSelectChapter={(file) => {
              if (previewExpanded) setPreviewExpanded(false);
              if (mode === 'word') {
                setActiveFile(file);
                setWordScrollTarget({ file, seq: Date.now() });
              } else {
                setMode('write');
                selectChapter(file);
              }
            }}
            onJumpToOutline={(file, heading) => {
              if (previewExpanded) setPreviewExpanded(false);
              setActiveFile(file);
              if (mode === 'word') {
                setWordScrollTarget({ file, heading, seq: Date.now() });
              } else {
                setMode('write');
                selectChapter(file);
              }
            }}
            onPreviewFile={(folder, file) => {
              setPreviewFile({
                folderId: folder.id,
                folderLabel: lang === 'en' ? folder.labelEn : folder.labelSl,
                name: file.name,
                ext: file.ext,
                size: file.size,
              });
              // Auto-collapse right inspector on tighter screens so split view stays spacious
              if (window.innerWidth < 1520) setRightOpen(false);
            }}
            onCreateChapter={handleCreateChapter}
            onOpenProjectSetup={() => setModal('project')}
            onUploadFiles={handleUploadFiles}
            onDeleteFile={handleDeleteFile}
            onRevealFolder={(dir) => api.revealFolder(dir)}
          />
        )}

        {(!previewFile || !previewExpanded) &&
          (mode === 'word' ? (
            <WordPreview
              lang={lang}
              meta={workspace.meta}
              chapters={chaptersFull}
              activeFile={activeFile}
              settings={workspace.settings}
              scrollToTarget={wordScrollTarget}
              onEditChapter={(file) => {
                setMode('write');
                selectChapter(file);
              }}
              onOpenExport={() => setModal('export')}
              onUpdatePrintSettings={async (patch) => {
                const updated = await api.updateSettings(patch);
                setWorkspace((prev) => (prev ? { ...prev, settings: updated } : prev));
              }}
            />
          ) : (
            <DocumentEditor
              lang={lang}
              chapterFile={activeFile}
              content={activeContent}
              mode={mode}
              paperFont={paperFont}
              onPaperFontChange={setPaperFont}
              externalUpdatePending={externalUpdatePending}
              onReloadExternal={() => activeFile && selectChapter(activeFile, true)}
              onDismissExternal={() => setExternalUpdatePending(false)}
              onChangeMarkdown={handleChangeMarkdown}
              snapshots={workspace.snapshots}
              compareSnapshotId={compareSnapshotId}
              compareSnapshotContent={compareSnapshotContent}
              onSelectCompareSnapshot={openCompareWithSnapshot}
              onRestoreSnapshot={handleRestoreSnapshot}
              onCloseCompare={() => setMode('write')}
              onSeedDefaults={handleSeedDefaults}
              onCreateChapter={handleCreateChapter}
              insertSignal={insertSignal}
              onToast={showToast}
            />
          ))}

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

        {rightOpen && (
          <RightInspector
            lang={lang}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            activeFile={activeFile}
            activeContent={activeContent}
            settings={workspace.settings}
            tickets={workspace.tickets}
            sources={workspace.sources}
            snapshots={workspace.snapshots}
            checks={checks}
            checksLoading={checksLoading}
            onRunChecks={handleRunChecks}
            onAddMentorFeedback={async (text) => {
              const res = await api.addMentorFeedback(text);
              setWorkspace((prev) => (prev ? { ...prev, tickets: res.tickets } : prev));
            }}
            onToggleTicket={async (id) => {
              const res = await api.toggleMentorTicket(id);
              setWorkspace((prev) => (prev ? { ...prev, tickets: res.tickets } : prev));
            }}
            onAddSource={async (payload) => {
              const res = await api.addSource(payload);
              setWorkspace((prev) => (prev ? { ...prev, sources: res.sources } : prev));
            }}
            onInsertCitation={(cite) => setInsertSignal({ text: cite, seq: Date.now() })}
            onCreateSnapshot={handleCreateSnapshot}
            onCompareSnapshot={openCompareWithSnapshot}
            onRestoreSnapshot={handleRestoreSnapshot}
            onToast={showToast}
          />
        )}
      </div>

      {modal === 'project' && (
        <ProjectModal
          lang={lang}
          meta={workspace.meta}
          onSave={async (patch: Partial<ProjectMeta>) => {
            const res = await api.updateContext(patch);
            setWorkspace((prev) => (prev ? { ...prev, meta: res.meta } : prev));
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
            const res = await api.exportDocx(opts);
            await refreshWorkspace(false);
            return res;
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          lang={lang}
          settings={workspace.settings}
          onSave={async (patch: Partial<StudioSettings> & { apiKey?: string }) => {
            const updated = await api.updateSettings(patch);
            setWorkspace((prev) => (prev ? { ...prev, settings: updated } : prev));
            showToast(lang === 'en' ? 'Settings saved' : 'Nastavitve shranjene');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'command' && (
        <CommandPalette
          lang={lang}
          chapters={workspace.chapters}
          onSelectChapter={(file) => {
            setMode('write');
            selectChapter(file);
          }}
          onAction={(action) => {
            if (action === 'snapshot') handleCreateSnapshot();
            if (action === 'export') setModal('export');
            if (action === 'checks') handleRunChecks();
            if (action === 'setup') setModal('project');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
