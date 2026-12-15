import { useEffect, useMemo, useState } from 'react';
import { PenLine, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import type { ChapterFull, Lang, ProjectMeta, StudioSettings } from '../types';
import { t } from '../lib/i18n';
import { markdownToHtml } from '../lib/markdown';

interface WordPreviewProps {
  lang: Lang;
  meta: ProjectMeta;
  chapters: ChapterFull[];
  activeFile: string | null;
  settings: StudioSettings;
  scrollToTarget: { file: string; heading?: string; seq: number } | null;
  onEditChapter: (file: string) => void;
  onOpenExport: () => void;
  onUpdatePrintSettings: (patch: Partial<StudioSettings>) => void;
}

export function WordPreview(props: WordPreviewProps) {
  const s = t(props.lang);
  const [scope, setScope] = useState<'all' | 'current'>('all');
  const [zoom, setZoom] = useState<number>(100);
  const [font, setFont] = useState<string>(props.settings.exportFont || 'Times New Roman');
  const [fontSize, setFontSize] = useState<number>(props.settings.exportFontSize || 12);
  const [lineSpacing, setLineSpacing] = useState<number>(props.settings.exportLineSpacing || 1.5);

  const visibleChapters = useMemo(() => {
    if (scope === 'current' && props.activeFile) {
      return props.chapters.filter((c) => c.file === props.activeFile);
    }
    return props.chapters;
  }, [scope, props.chapters, props.activeFile]);

  // Compute running page numbers (Page 1 = Title, Page 2 = TOC, then chapters)
  const chapterPageMap = useMemo(() => {
    let page = scope === 'all' ? 3 : 1;
    const map = new Map<string, number>();
    for (const ch of visibleChapters) {
      map.set(ch.file, page);
      page += Math.max(1, Math.ceil(ch.words / 300));
    }
    return { map, totalPages: Math.max(1, page - 1) };
  }, [visibleChapters, scope]);

  // Smooth-scroll to selected chapter or heading from Left Sidebar Outline
  useEffect(() => {
    if (!props.scrollToTarget) return;
    const el = document.getElementById(`word-ch-${props.scrollToTarget.file}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [props.scrollToTarget]);

  const applyFont = (next: string) => {
    setFont(next);
    props.onUpdatePrintSettings({ exportFont: next });
  };

  const applySize = (next: number) => {
    setFontSize(next);
    props.onUpdatePrintSettings({ exportFontSize: next });
  };

  const applySpacing = (next: number) => {
    setLineSpacing(next);
    props.onUpdatePrintSettings({ exportLineSpacing: next });
  };

  const fontCss =
    font === 'Times New Roman'
      ? "'Times New Roman', Times, Georgia, serif"
      : font === 'Arial'
        ? "Arial, 'Helvetica Neue', Helvetica, sans-serif"
        : "Calibri, 'Segoe UI', -apple-system, sans-serif";

  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const uni = props.meta.university || (props.lang === 'en' ? 'University / Faculty' : 'Univerza / Fakulteta');
  const program = props.meta.program || (props.lang === 'en' ? 'Study Program' : 'Študijski program');
  const advisor = props.meta.advisor || '';
  const year = new Date().getFullYear();

  return (
    <main className="editor-pane">
      {/* Quiet Word Format Ribbon */}
      <div className="editor-toolbar word-ribbon">
        <div className="toolbar-group" style={{ gap: 8 }}>
          <div className="segmented">
            <button
              className={`segmented-btn ${scope === 'all' ? 'is-active' : ''}`}
              onClick={() => setScope('all')}
            >
              {s.wordScopeAll}
            </button>
            <button
              className={`segmented-btn ${scope === 'current' ? 'is-active' : ''}`}
              onClick={() => setScope('current')}
              disabled={!props.activeFile}
            >
              {s.wordScopeCurrent}
            </button>
          </div>

          <span className="divider-v" />

          <select
            className="select word-select"
            value={font}
            onChange={(e) => applyFont(e.target.value)}
            aria-label={s.exportFont}
          >
            <option value="Times New Roman">Times New Roman</option>
            <option value="Arial">Arial</option>
            <option value="Calibri">Calibri</option>
          </select>

          <select
            className="select word-select"
            style={{ width: 68 }}
            value={fontSize}
            onChange={(e) => applySize(Number(e.target.value))}
            aria-label={s.exportSize}
          >
            <option value={11}>11 pt</option>
            <option value={12}>12 pt</option>
          </select>

          <select
            className="select word-select"
            style={{ width: 68 }}
            value={lineSpacing}
            onChange={(e) => applySpacing(Number(e.target.value))}
            aria-label={s.exportSpacing}
          >
            <option value={1.15}>1.15×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2.0×</option>
          </select>
        </div>

        <div className="toolbar-group" style={{ gap: 6 }}>
          <span className="save-status mono-num" style={{ marginRight: 4 }}>
            A4 · {chapterPageMap.totalPages} {s.pages}
          </span>
          <button
            className="tool-btn"
            onClick={() => setZoom((z) => Math.max(75, z - 10))}
            title="Zoom out"
          >
            <ZoomOut size={14} strokeWidth={1.6} />
          </button>
          <span className="mono-num" style={{ fontSize: 12, color: 'var(--ink-secondary)', minWidth: 36, textAlign: 'center' }}>
            {zoom}%
          </span>
          <button
            className="tool-btn"
            onClick={() => setZoom((z) => Math.min(125, z + 10))}
            title="Zoom in"
          >
            <ZoomIn size={14} strokeWidth={1.6} />
          </button>

          <span className="divider-v" style={{ margin: '0 4px' }} />

          <button className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={13} strokeWidth={1.6} />
            <span>{s.printPdf}</span>
          </button>
        </div>
      </div>

      {/* Scrollable A4 Print Desk */}
      <div className="editor-scroll word-desk">
        <div
          className="word-stack"
          style={{
            transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
            transformOrigin: 'top center',
          }}
        >
          {/* Page 1: Official University Title Page */}
          {scope === 'all' && (
            <section
              className="a4-page a4-title-page"
              style={{ fontFamily: fontCss, fontSize: `${fontSize}pt`, lineHeight: lineSpacing }}
            >
              <div className="a4-title-top">
                <div className="a4-uni">{uni.toUpperCase()}</div>
                <div className="a4-program">{program}</div>
              </div>

              <div className="a4-title-center">
                <div className="a4-main-title">{thesisTitle}</div>
                <div className="a4-thesis-kind">
                  {props.lang === 'en' ? 'Thesis' : 'Zaključno delo'}
                </div>
              </div>

              <div className="a4-title-bottom">
                <div className="a4-meta-left">
                  {advisor && (
                    <div>
                      <strong>{props.lang === 'en' ? 'Advisor:' : 'Mentor:'}</strong> {advisor}
                    </div>
                  )}
                  {props.meta.thesisType && (
                    <div>
                      <strong>{props.lang === 'en' ? 'Type:' : 'Tip dela:'}</strong> {props.meta.thesisType}
                    </div>
                  )}
                </div>
                <div className="a4-year">{year}</div>
              </div>
            </section>
          )}

          {/* Page 2: Auto-Generated Table of Contents */}
          {scope === 'all' && visibleChapters.length > 0 && (
            <section
              className="a4-page"
              style={{ fontFamily: fontCss, fontSize: `${fontSize}pt`, lineHeight: lineSpacing }}
            >
              <div className="a4-running-header">{thesisTitle}</div>
              <div className="a4-body">
                <h1 className="a4-toc-heading">
                  {props.lang === 'en' ? 'Table of Contents' : 'Kazalo vsebine'}
                </h1>
                <div className="a4-toc-list">
                  {visibleChapters.map((ch) => {
                    const startPage = chapterPageMap.map.get(ch.file) || 3;
                    return (
                      <div key={ch.file} className="a4-toc-group">
                        <button
                          className="a4-toc-row is-h1"
                          onClick={() => {
                            const el = document.getElementById(`word-ch-${ch.file}`);
                            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                        >
                          <span className="a4-toc-label">{ch.title}</span>
                          <span className="a4-toc-dots" />
                          <span className="a4-toc-page mono-num">{startPage}</span>
                        </button>
                        {ch.headings
                          .filter((h) => h.level === 2)
                          .map((h, idx) => (
                            <button
                              key={idx}
                              className="a4-toc-row is-h2"
                              onClick={() => {
                                const el = document.getElementById(`word-ch-${ch.file}`);
                                el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }}
                            >
                              <span className="a4-toc-label">{h.text}</span>
                              <span className="a4-toc-dots" />
                              <span className="a4-toc-page mono-num">{startPage}</span>
                            </button>
                          ))}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="a4-footer mono-num">2</div>
            </section>
          )}

          {/* Chapter A4 Pages */}
          {visibleChapters.map((ch) => {
            const startPage = chapterPageMap.map.get(ch.file) || 1;
            const html = markdownToHtml(ch.content);
            return (
              <section
                key={ch.file}
                id={`word-ch-${ch.file}`}
                className="a4-page"
                style={{ fontFamily: fontCss, fontSize: `${fontSize}pt`, lineHeight: lineSpacing }}
              >
                <div className="a4-running-header">
                  <span>{thesisTitle}</span>
                  <button
                    className="a4-edit-chip"
                    onClick={() => props.onEditChapter(ch.file)}
                  >
                    <PenLine size={12} strokeWidth={1.7} />
                    <span>{s.editChapter}</span>
                  </button>
                </div>

                <div
                  className="a4-body"
                  dangerouslySetInnerHTML={{ __html: html }}
                  onDoubleClick={() => props.onEditChapter(ch.file)}
                />

                <div className="a4-footer mono-num">{startPage}</div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
