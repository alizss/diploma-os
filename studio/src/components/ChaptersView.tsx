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
  Bold,
  BookOpen,
  Check,
  Copy,
  Download,
  Eye,
  FilePlus,
  FileText,
  FolderOpen,
  Heading1,
  Heading2,
  Heading3,
  History,
  Italic,
  List,
  ListOrdered,
  Plus,
  Quote,
  Redo2,
  ShieldCheck,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react';
import type { ChapterSummary, FolderInfo, Lang, PaperFont } from '../types';
import { t } from '../lib/i18n';
import { copyMarkdownForWord, htmlToMarkdown, markdownToHtml } from '../lib/markdown';

interface ChaptersViewProps {
  lang: Lang;
  chapters: ChapterSummary[];
  folders: FolderInfo[];
  activeFile: string | null;
  content: string;
  paperFont: PaperFont;
  onPaperFontChange: (f: PaperFont) => void;
  externalUpdatePending: boolean;
  onSelectChapter: (file: string) => void;
  onCreateChapter: () => void;
  onSeedDefaults: () => void;
  onChangeMarkdown: (file: string, md: string) => void;
  onReloadExternal: () => void;
  onDismissExternal: () => void;
  onQuickSnapshot: () => void;
  onOpenExport: () => void;
  onOpenChecks: () => void;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onToast: (msg: string) => void;
}

export function ChaptersView(props: ChaptersViewProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';
  const [previewA4, setPreviewA4] = useState(false);
  const [copiedJustNow, setCopiedJustNow] = useState(false);
  const [showFilesMenu, setShowFilesMenu] = useState(false);
  const filesMenuRef = useRef<HTMLDivElement>(null);
  const activeFileRef = useRef<string | null>(props.activeFile);
  const lastLoadedRef = useRef<{ file: string | null; md: string }>({ file: null, md: '' });
  const suppressUpdateRef = useRef(false);

  activeFileRef.current = props.activeFile;

  useEffect(() => {
    if (!showFilesMenu) return;
    const onDocClick = (e: MouseEvent) => {
      if (filesMenuRef.current && !filesMenuRef.current.contains(e.target as Node)) {
        setShowFilesMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showFilesMenu]);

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

  // Sync content cleanly whenever switching chapters or reloading external edits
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

  if (props.chapters.length === 0) {
    return (
      <main className="editor-pane">
        <div className="empty-canvas">
          <div className="empty-icon-box">
            <BookOpen size={22} strokeWidth={1.6} />
          </div>
          <h2>{s.emptyChaptersTitle}</h2>
          <p>{s.emptyChaptersDesc}</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn btn-primary" onClick={props.onSeedDefaults}>
              <FilePlus size={15} strokeWidth={1.7} />
              <span>{s.create8Chapters}</span>
            </button>
            <button className="btn btn-secondary" onClick={props.onCreateChapter}>
              <span>{s.createBlank}</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const wordCount = props.content.trim() ? props.content.trim().split(/\s+/).length : 0;
  const pageCount = Math.max(0.1, Math.round((wordCount / 300) * 10) / 10);
  const allFiles = props.folders.flatMap((folder) =>
    folder.files.map((file) => ({ folder, file }))
  );

  return (
    <div className="two-col-shell">
      {/* Calm Left Chapter Rail (248px) */}
      <aside className="chapter-rail">
        <div className="sidebar-section-header" style={{ padding: '4px 8px 8px' }}>
          <span className="sidebar-section-label">{s.chapters}</span>
          <button className="btn btn-ghost btn-sm" style={{ height: 24, padding: '0 6px' }} onClick={props.onCreateChapter}>
            <Plus size={14} strokeWidth={1.6} />
            <span>{s.newChapter}</span>
          </button>
        </div>

        <div className="chapter-list">
          {props.chapters.map((ch) => {
            const active = ch.file === props.activeFile;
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
      </aside>

      {/* Main Clean Document Pane */}
      <main className="editor-pane">
        <div className="editor-toolbar">
          {!previewA4 ? (
            <div className="toolbar-group">
              <button
                className={`tool-btn ${editor?.isActive('heading', { level: 1 }) ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                title="Heading 1"
              >
                <Heading1 size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                title="Heading 2"
              >
                <Heading2 size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('heading', { level: 3 }) ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                title="Heading 3"
              >
                <Heading3 size={15} strokeWidth={1.6} />
              </button>

              <span className="divider-v" style={{ margin: '0 6px' }} />

              <button
                className={`tool-btn ${editor?.isActive('bold') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBold().run()}
                title="Bold"
              >
                <Bold size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('italic') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                title="Italic"
              >
                <Italic size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('underline') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                title="Underline"
              >
                <UnderlineIcon size={15} strokeWidth={1.6} />
              </button>

              <span className="divider-v" style={{ margin: '0 6px' }} />

              <button
                className={`tool-btn ${editor?.isActive('bulletList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                title="Bullet list"
              >
                <List size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('orderedList') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                title="Numbered list"
              >
                <ListOrdered size={15} strokeWidth={1.6} />
              </button>
              <button
                className={`tool-btn ${editor?.isActive('blockquote') ? 'is-active' : ''}`}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                title="Quote"
              >
                <Quote size={15} strokeWidth={1.6} />
              </button>
              <button
                className="tool-btn"
                onClick={() => editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                title="Insert table"
              >
                <TableIcon size={15} strokeWidth={1.6} />
              </button>

              <span className="divider-v" style={{ margin: '0 6px' }} />

              <button className="tool-btn" onClick={() => editor?.chain().focus().undo().run()} title="Undo">
                <Undo2 size={15} strokeWidth={1.6} />
              </button>
              <button className="tool-btn" onClick={() => editor?.chain().focus().redo().run()} title="Redo">
                <Redo2 size={15} strokeWidth={1.6} />
              </button>
            </div>
          ) : (
            <div className="toolbar-group" style={{ gap: 8 }}>
              <span className="panel-title">{s.a4Preview}</span>
              <span className="save-status mono-num">Times New Roman · 12 pt · 1.5×</span>
            </div>
          )}

          <div className="toolbar-group" style={{ gap: 6 }}>
            <span className="save-status mono-num" style={{ marginRight: 4 }}>
              {wordCount.toLocaleString()} {s.words} · {pageCount} {s.pages}
            </span>

            {/* Quick PDF / Materials Peek */}
            <div ref={filesMenuRef} style={{ position: 'relative' }}>
              <button
                className={`btn btn-ghost btn-sm ${showFilesMenu ? 'is-active' : ''}`}
                onClick={() => setShowFilesMenu((v) => !v)}
                title={isEn ? 'Open PDFs & files side-by-side' : 'Odpri PDF-je in gradiva ob strani'}
              >
                <FolderOpen size={13} strokeWidth={1.6} />
                <span>{isEn ? 'Files' : 'Gradiva'}</span>
              </button>

              {showFilesMenu && (
                <div className="materials-popover">
                  <div className="materials-popover-head">
                    {isEn ? 'Open side-by-side' : 'Odpri ob strani'}
                  </div>
                  {allFiles.length === 0 ? (
                    <div className="panel-muted" style={{ padding: '10px 12px', fontSize: 12 }}>
                      {isEn ? 'No files uploaded yet.' : 'Še ni naloženih gradiv.'}
                    </div>
                  ) : (
                    <div className="materials-popover-list">
                      {allFiles.map(({ folder, file }) => (
                        <button
                          key={`${folder.id}:${file.name}`}
                          className="materials-popover-item"
                          onClick={() => {
                            props.onPreviewFile(folder, file);
                            setShowFilesMenu(false);
                          }}
                        >
                          <FileText size={13} strokeWidth={1.6} style={{ color: 'var(--accent-ink)', flex: 'none' }} />
                          <span className="materials-popover-name">{file.name}</span>
                          <span className="materials-popover-folder">
                            {isEn ? folder.labelEn : folder.labelSl}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              className={`btn btn-ghost btn-sm ${previewA4 ? 'is-active' : ''}`}
              onClick={() => setPreviewA4((v) => !v)}
            >
              <Eye size={13} strokeWidth={1.6} />
              <span>{previewA4 ? s.backToEdit : 'A4'}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={props.onOpenChecks}>
              <ShieldCheck size={13} strokeWidth={1.6} />
              <span>{s.tabChecks}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={props.onQuickSnapshot}>
              <History size={13} strokeWidth={1.6} />
              <span>{s.saveVersion}</span>
            </button>

            <button className="btn btn-primary btn-sm" onClick={handleCopyForWord}>
              {copiedJustNow ? <Check size={14} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.7} />}
              <span>{s.copyForWord}</span>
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
      </main>
    </div>
  );
}
