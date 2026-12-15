import { useEffect, useMemo, useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { diffWords } from 'diff';
import {
  Bold,
  BookOpen,
  FilePlus,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Quote,
  Redo2,
  RotateCcw,
  Table as TableIcon,
  Type,
  Underline as UnderlineIcon,
  Undo2,
} from 'lucide-react';
import type { Lang, PaperFont, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';
import { htmlToMarkdown, markdownToHtml } from '../lib/markdown';

interface DocumentEditorProps {
  lang: Lang;
  chapterFile: string | null;
  content: string;
  mode: 'write' | 'compare';
  paperFont: PaperFont;
  onPaperFontChange: (f: PaperFont) => void;
  externalUpdatePending: boolean;
  onReloadExternal: () => void;
  onDismissExternal: () => void;
  onChangeMarkdown: (md: string) => void;
  snapshots: SnapshotRecord[];
  compareSnapshotId: string | null;
  compareSnapshotContent: string;
  onSelectCompareSnapshot: (id: string) => void;
  onRestoreSnapshot: (id: string) => void;
  onCloseCompare: () => void;
  onSeedDefaults: () => void;
  onCreateChapter: () => void;
  insertSignal: { text: string; seq: number } | null;
}

export function DocumentEditor(props: DocumentEditorProps) {
  const s = t(props.lang);
  const lastLoadedFileRef = useRef<string | null>(null);
  const lastAppliedMdRef = useRef<string>('');

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Highlight,
      Placeholder.configure({
        placeholder: s.editorPlaceholder,
      }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: markdownToHtml(props.content),
    onUpdate: ({ editor: ed }) => {
      const md = htmlToMarkdown(ed.getHTML());
      lastAppliedMdRef.current = md;
      props.onChangeMarkdown(md);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (props.chapterFile !== lastLoadedFileRef.current || props.content !== lastAppliedMdRef.current) {
      lastLoadedFileRef.current = props.chapterFile;
      lastAppliedMdRef.current = props.content;
      editor.commands.setContent(markdownToHtml(props.content), false);
    }
  }, [editor, props.chapterFile, props.content]);

  useEffect(() => {
    if (!editor || !props.insertSignal) return;
    editor.chain().focus().insertContent(` ${props.insertSignal.text} `).run();
  }, [editor, props.insertSignal]);

  const diffParts = useMemo(() => {
    if (props.mode !== 'compare') return [];
    return diffWords(props.compareSnapshotContent || '', props.content || '');
  }, [props.mode, props.compareSnapshotContent, props.content]);

  const diffStats = useMemo(() => {
    let added = 0;
    let removed = 0;
    for (const part of diffParts) {
      const words = part.value.trim() ? part.value.trim().split(/\s+/).length : 0;
      if (part.added) added += words;
      if (part.removed) removed += words;
    }
    return { added, removed };
  }, [diffParts]);

  if (!props.chapterFile) {
    return (
      <main className="editor-pane">
        <div className="empty-canvas">
          <div className="empty-icon-box">
            <BookOpen size={22} strokeWidth={1.6} />
          </div>
          <h2>{s.emptyTitle}</h2>
          <p>{s.emptyDesc}</p>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button className="btn btn-primary" onClick={props.onSeedDefaults}>
              <FilePlus size={15} strokeWidth={1.7} />
              <span>{s.createStructure}</span>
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

  return (
    <main className="editor-pane">
      {props.mode === 'write' ? (
        <div className="editor-toolbar">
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
              title="Bold (Cmd+B)"
            >
              <Bold size={15} strokeWidth={1.6} />
            </button>
            <button
              className={`tool-btn ${editor?.isActive('italic') ? 'is-active' : ''}`}
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              title="Italic (Cmd+I)"
            >
              <Italic size={15} strokeWidth={1.6} />
            </button>
            <button
              className={`tool-btn ${editor?.isActive('underline') ? 'is-active' : ''}`}
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              title="Underline (Cmd+U)"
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

          <div className="toolbar-group" style={{ gap: 10 }}>
            <span className="save-status mono-num">
              {wordCount.toLocaleString()} {s.words} · {pageCount} {s.pages}
            </span>
            <div className="segmented">
              <button
                className={`segmented-btn ${props.paperFont === 'serif' ? 'is-active' : ''}`}
                onClick={() => props.onPaperFontChange('serif')}
              >
                <Type size={13} strokeWidth={1.6} />
                <span>{s.serif}</span>
              </button>
              <button
                className={`segmented-btn ${props.paperFont === 'sans' ? 'is-active' : ''}`}
                onClick={() => props.onPaperFontChange('sans')}
              >
                <span>{s.sans}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="editor-toolbar">
          <div className="toolbar-group" style={{ gap: 10 }}>
            <span className="panel-title">{s.diffHeader}</span>
            <select
              className="select"
              style={{ width: 'auto', height: 28, padding: '0 8px', fontSize: 12 }}
              value={props.compareSnapshotId || ''}
              onChange={(e) => props.onSelectCompareSnapshot(e.target.value)}
            >
              {props.snapshots.map((snap) => (
                <option key={snap.id} value={snap.id}>
                  {snap.label} ({new Date(snap.createdAt).toLocaleDateString()})
                </option>
              ))}
            </select>
            <span className="mono-num" style={{ fontSize: 12, color: 'var(--ok)' }}>
              +{diffStats.added} {s.additions}
            </span>
            <span className="mono-num" style={{ fontSize: 12, color: 'var(--danger)' }}>
              -{diffStats.removed} {s.deletions}
            </span>
          </div>
          <div className="toolbar-group" style={{ gap: 8 }}>
            {props.compareSnapshotId && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => props.onRestoreSnapshot(props.compareSnapshotId!)}
              >
                <RotateCcw size={13} strokeWidth={1.6} />
                <span>{s.restoreChapter}</span>
              </button>
            )}
            <button className="btn btn-primary btn-sm" onClick={props.onCloseCompare}>
              <span>{s.closeCompare}</span>
            </button>
          </div>
        </div>
      )}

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

        <article className={`paper-sheet font-${props.paperFont}`}>
          {props.mode === 'write' ? (
            <EditorContent editor={editor} />
          ) : (
            <div className="diff-body">
              {diffParts.map((part, idx) => (
                <span key={idx} className={part.added ? 'diff-add' : part.removed ? 'diff-del' : undefined}>
                  {part.value}
                </span>
              ))}
            </div>
          )}
        </article>
      </div>
    </main>
  );
}
