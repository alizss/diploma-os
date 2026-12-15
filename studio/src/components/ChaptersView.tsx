import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  FilePlus,
  History,
  Pencil,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import type { ChapterSummary, Lang, PaperFont, ProjectMeta } from '../types';
import { t } from '../lib/i18n';
import { copyMarkdownForWord, htmlToMarkdown, markdownToHtml } from '../lib/markdown';

interface ChaptersViewProps {
  lang: Lang;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  activeFile: string | null;
  content: string;
  paperFont: PaperFont;
  externalUpdatePending: boolean;
  hideRail?: boolean;
  hideEditor?: boolean;
  compactToolbar?: boolean;
  onSelectChapter: (file: string) => void;
  onCreateChapter: () => void;
  onSeedDefaults: () => void;
  onCopyStartPrompt: () => void;
  onChangeMarkdown: (file: string, md: string) => void;
  onReloadExternal: () => void;
  onDismissExternal: () => void;
  onQuickSnapshot: () => void;
  onOpenExport: () => void;
  onOpenChecks: () => void;
  onOpenProjectSetup: () => void;
  onToast: (msg: string) => void;
}

export function ChaptersView(props: ChaptersViewProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';
  const [previewA4, setPreviewA4] = useState(false);
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const activeFileRef = useRef<string | null>(props.activeFile);
  const lastLoadedRef = useRef<{ file: string | null; md: string }>({ file: null, md: '' });
  const suppressUpdateRef = useRef(false);

  activeFileRef.current = props.activeFile;

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Highlight,
      Placeholder.configure({ placeholder: s.editorPlaceholder }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: markdownToHtml(props.content),
    onUpdate: ({ editor: ed }) => {
      if (suppressUpdateRef.current) return;
      const file = activeFileRef.current;
      if (!file) return;
      const md = htmlToMarkdown(ed.getHTML());
      lastLoadedRef.current = { file, md };
      props.onChangeMarkdown(file, md);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (
      props.activeFile !== lastLoadedRef.current.file ||
      props.content !== lastLoadedRef.current.md
    ) {
      suppressUpdateRef.current = true;
      lastLoadedRef.current = { file: props.activeFile, md: props.content };
      editor.commands.setContent(markdownToHtml(props.content), false);
      queueMicrotask(() => {
        suppressUpdateRef.current = false;
      });
    }
  }, [editor, props.activeFile, props.content]);

  const handleCopyForWord = async () => {
    await copyMarkdownForWord(props.content);
    setCopiedJustNow(true);
    props.onToast(s.copiedForWord);
    window.setTimeout(() => setCopiedJustNow(false), 1800);
  };

  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const wordCount = props.content.trim() ? props.content.trim().split(/\s+/).length : 0;
  const pageCount = Math.max(0.1, Math.round((wordCount / 300) * 10) / 10);

  return (
    <>
      {/* Calm Left Chapter Rail (direct flex sibling so Editor + PDF split 50/50 cleanly) */}
      {!props.hideRail && (
        <aside className="chapter-rail">
          <button className="rail-thesis-card" onClick={props.onOpenProjectSetup} title={s.editThesisInfo}>
            <div className="rail-thesis-row">
              <span className="rail-thesis-title">{thesisTitle}</span>
              <Pencil size={12} strokeWidth={1.6} className="rail-thesis-edit" />
            </div>
            {props.meta.university && (
              <span className="rail-thesis-sub">{props.meta.university}</span>
            )}
          </button>

          <div className="sidebar-section-header" style={{ padding: '10px 8px 6px' }}>
            <span className="sidebar-section-label">{s.chapters}</span>
            <button className="btn btn-ghost btn-sm" style={{ height: 24, padding: '0 6px' }} onClick={props.onCreateChapter}>
              <Plus size={14} strokeWidth={1.6} />
              <span>{s.newChapter}</span>
            </button>
          </div>

          {props.chapters.length === 0 ? (
            <div style={{ padding: '8px 10px' }}>
              <p className="panel-muted" style={{ fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {isEn
                  ? 'Your chapters will appear here live as your AI creates them.'
                  : 'Poglavja se bodo v živo pojavila tukaj, ko jih ustvari AI.'}
              </p>
            </div>
          ) : (
            <div className="chapter-list">
              {props.chapters.map((ch) => {
                const active = !props.hideEditor && ch.file === props.activeFile;
                const dotClass =
                  ch.status === '[★]' || ch.status === '[✓]'
                    ? 'is-done'
                    : ch.words > 120
                      ? 'is-active'
                      : '';
                return (
                  <button
                    key={ch.file}
                    className={`nav-row ${active ? 'is-active' : ''}`}
                    onClick={() => props.onSelectChapter(ch.file)}
                  >
                    <span className={`status-dot ${dotClass}`} />
                    <span className="nav-row-title">{ch.title}</span>
                    <span className="nav-row-meta mono-num">{ch.words}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      )}

      {/* Main Clean Document Pane — Zero Formatting Toolbar Clutter */}
      {!props.hideEditor && (
        <main className="editor-pane">
        {props.chapters.length === 0 ? (
          <div className="empty-canvas">
            <div className="empty-icon-box">
              <BookOpen size={22} strokeWidth={1.6} />
            </div>
            <h2>
              {isEn ? 'Ready to write your thesis' : 'Pripravljeno na pisanje'}
            </h2>
            <p>
              {isEn
                ? 'Your files are visible on the right. Copy the starter prompt into your AI chat — chapters will appear here live as it writes.'
                : 'Tvoje datoteke so na desni. Kopiraj začetni ukaz v svoj AI klepet — poglavja se bodo v živo pojavila tukaj.'}
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={props.onCopyStartPrompt}>
                <Copy size={14} strokeWidth={1.7} />
                <span>{isEn ? 'Copy "start" prompt for AI' : 'Kopiraj ukaz "začni" za AI'}</span>
              </button>
              <button className="btn btn-secondary" onClick={props.onSeedDefaults}>
                <FilePlus size={14} strokeWidth={1.6} />
                <span>{s.create8Chapters}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="editor-toolbar">
              <div className="toolbar-group" style={{ gap: 8 }}>
                {!props.compactToolbar && (
                  <span className="save-status mono-num">
                    {wordCount.toLocaleString()} {s.words} · {pageCount} {s.pages}
                  </span>
                )}

                <button
                  className={`btn btn-ghost btn-sm ${previewA4 ? 'is-active' : ''}`}
                  onClick={() => setPreviewA4((v) => !v)}
                  title={previewA4 ? s.backToEdit : s.a4Preview}
                >
                  <Eye size={13} strokeWidth={1.6} />
                  <span>{previewA4 ? s.backToEdit : 'A4'}</span>
                </button>
              </div>

              <div className="toolbar-group" style={{ gap: 4 }}>
                <button
                  className={props.compactToolbar ? 'icon-btn' : 'btn btn-secondary btn-sm'}
                  style={props.compactToolbar ? { width: 28, height: 28 } : undefined}
                  onClick={props.onOpenChecks}
                  title={s.tabChecks}
                >
                  <ShieldCheck size={14} strokeWidth={1.6} />
                  {!props.compactToolbar && <span>{s.tabChecks}</span>}
                </button>

                <button
                  className={props.compactToolbar ? 'icon-btn' : 'btn btn-secondary btn-sm'}
                  style={props.compactToolbar ? { width: 28, height: 28 } : undefined}
                  onClick={props.onQuickSnapshot}
                  title={s.saveVersion}
                >
                  <History size={14} strokeWidth={1.6} />
                  {!props.compactToolbar && <span>{s.saveVersion}</span>}
                </button>

                <button
                  className="btn btn-primary btn-sm"
                  onClick={handleCopyForWord}
                  title={s.copyForWord}
                >
                  {copiedJustNow ? <Check size={14} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.7} />}
                  <span>{props.compactToolbar ? (isEn ? 'Copy' : 'Kopiraj') : s.copyForWord}</span>
                </button>

                <button className="icon-btn" style={{ width: 28, height: 28 }} onClick={props.onOpenExport} title={s.exportDocx}>
                  <Download size={14} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            <div className="editor-scroll">
              {props.externalUpdatePending && (
                <div className="sync-banner">
                  <span>{s.externalUpdate}</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-primary btn-sm" onClick={props.onReloadExternal}>
                      {s.reload}
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={props.onDismissExternal}>
                      {s.dismiss}
                    </button>
                  </div>
                </div>
              )}

              {!previewA4 ? (
                <article className={`paper-sheet font-${props.paperFont}`}>
                  <EditorContent editor={editor} />
                </article>
              ) : (
                <section
                  className="a4-page"
                  style={{ fontFamily: "'Times New Roman', Times, Georgia, serif", fontSize: '12pt', lineHeight: 1.5 }}
                >
                  <div className="a4-body" dangerouslySetInnerHTML={{ __html: markdownToHtml(props.content) }} />
                  <div className="a4-footer mono-num">1</div>
                </section>
              )}
            </div>
          </>
        )}
        </main>
      )}
    </>
  );
}
