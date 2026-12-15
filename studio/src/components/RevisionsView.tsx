import { useEffect, useMemo, useState } from 'react';
import { diffWords } from 'diff';
import { Check, Copy, RotateCcw, Search } from 'lucide-react';
import type { ChapterSummary, Lang, MentorTicket, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';
import { api } from '../lib/api';
import { copyMarkdownForWord } from '../lib/markdown';

interface RevisionsViewProps {
  lang: Lang;
  chapters: ChapterSummary[];
  snapshots: SnapshotRecord[];
  tickets: MentorTicket[];
  onToggleTicket: (id: string) => Promise<void>;
  onRestoreChapter: (snapshotId: string, file: string) => Promise<void>;
  onToast: (msg: string) => void;
}

interface ChangedBlock {
  key: string;
  kind: 'replace' | 'add' | 'remove';
  oldText: string;
  newText: string;
}

function splitParagraphs(md: string): string[] {
  return String(md || '')
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function stripMdForSearch(md: string): string {
  return md
    .replace(/^#{1,6}\s+/, '')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeChangedBlocks(oldMd: string, newMd: string): ChangedBlock[] {
  const oldParas = splitParagraphs(oldMd);
  const newParas = splitParagraphs(newMd);
  const maxLen = Math.max(oldParas.length, newParas.length);
  const blocks: ChangedBlock[] = [];

  for (let i = 0; i < maxLen; i++) {
    const o = oldParas[i] || '';
    const n = newParas[i] || '';
    if (o !== n) {
      const kind: ChangedBlock['kind'] = o && n ? 'replace' : n ? 'add' : 'remove';
      blocks.push({
        key: `b-${i}-${(n || o).slice(0, 24)}`,
        kind,
        oldText: o,
        newText: n,
      });
    }
  }
  return blocks;
}

export function RevisionsView(props: RevisionsViewProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';
  const [selectedSnapshot, setSelectedSnapshot] = useState<string>(props.snapshots[0]?.id || '');
  const [selectedChapter, setSelectedChapter] = useState<string>(props.chapters[0]?.file || '');
  const [chapterChangeCounts, setChapterChangeCounts] = useState<Record<string, number>>({});
  const [oldContent, setOldContent] = useState<string>('');
  const [currentContent, setCurrentContent] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pastedMap, setPastedMap] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem('diploma-os-pasted-blocks') || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (!selectedSnapshot && props.snapshots[0]) setSelectedSnapshot(props.snapshots[0].id);
  }, [props.snapshots, selectedSnapshot]);

  useEffect(() => {
    if (!selectedChapter && props.chapters[0]) setSelectedChapter(props.chapters[0].file);
  }, [props.chapters, selectedChapter]);

  // Pre-scan all chapters against selectedSnapshot (<15ms local) to badge changed counts & auto-pick first changed chapter
  useEffect(() => {
    if (!selectedSnapshot || props.chapters.length === 0) return;
    let active = true;
    Promise.all(
      props.chapters.map(async (ch) => {
        const [snapRes, curRes] = await Promise.all([
          api.getSnapshotChapter(selectedSnapshot, ch.file).catch(() => ({ content: '' })),
          api.getChapter(ch.file, true).catch(() => ({ content: '' })),
        ]);
        return [ch.file, computeChangedBlocks(snapRes.content || '', curRes.content || '').length] as const;
      })
    ).then((pairs) => {
      if (!active) return;
      const counts: Record<string, number> = {};
      for (const [f, c] of pairs) counts[f] = c;
      setChapterChangeCounts(counts);
      const firstChanged = pairs.find(([, c]) => c > 0)?.[0];
      if (firstChanged && (counts[selectedChapter] ?? 0) === 0) {
        setSelectedChapter(firstChanged);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedSnapshot, props.chapters]);

  useEffect(() => {
    if (!selectedSnapshot || !selectedChapter) return;
    let active = true;
    Promise.all([
      api.getSnapshotChapter(selectedSnapshot, selectedChapter),
      api.getChapter(selectedChapter, true),
    ])
      .then(([snapRes, curRes]) => {
        if (!active) return;
        setOldContent(snapRes.content || '');
        setCurrentContent(curRes.content || '');
      })
      .catch(() => {
        if (!active) return;
        setOldContent('');
        setCurrentContent('');
      });
    return () => {
      active = false;
    };
  }, [selectedSnapshot, selectedChapter]);

  const changedBlocks = useMemo(
    () => computeChangedBlocks(oldContent, currentContent),
    [oldContent, currentContent]
  );

  const totalChangedAcrossAll = Object.values(chapterChangeCounts).reduce((a, b) => a + b, 0);

  const togglePasted = (blockKey: string) => {
    const fullKey = `${selectedSnapshot}:${selectedChapter}:${blockKey}`;
    setPastedMap((prev) => {
      const next = { ...prev, [fullKey]: !prev[fullKey] };
      localStorage.setItem('diploma-os-pasted-blocks', JSON.stringify(next));
      return next;
    });
  };

  const markCopied = (id: string) => {
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
  };

  const handleCopyFind = async (blockKey: string, oldText: string) => {
    const snippet = stripMdForSearch(oldText).split(' ').slice(0, 7).join(' ');
    await navigator.clipboard.writeText(snippet);
    markCopied(`find:${blockKey}`);
    props.onToast(
      isEn
        ? `Copied to find in Word (Cmd+F): "${snippet}"`
        : `Kopirano za iskanje v Wordu (Cmd+F): »${snippet}«`
    );
  };

  const handleCopyNew = async (blockKey: string, newText: string) => {
    await copyMarkdownForWord(newText);
    markCopied(`new:${blockKey}`);
    props.onToast(s.copiedForWord);
  };

  return (
    <main className="page-scroll">
      <div className="page-container page-container-diff">
        {/* Read-only Mentor Log Strip (auto-populated when you paste comments in your AI chat) */}
        {props.tickets.length > 0 && (
          <section className="surface-section" style={{ padding: '16px 20px' }}>
            <div className="section-header-row" style={{ marginBottom: 10 }}>
              <h2 className="section-heading">
                {isEn ? 'Advisor log (from AI)' : 'Dnevnik pripomb mentorja (iz AI)'}
              </h2>
              <span className="mono-num panel-muted" style={{ fontSize: 12 }}>
                {props.tickets.filter((tk) => tk.done).length}/{props.tickets.length}
              </span>
            </div>
            <div className="mentor-log-list">
              {props.tickets.map((tk) => (
                <button
                  key={tk.id}
                  className={`ticket-row ${tk.done ? 'is-done' : ''}`}
                  onClick={() => props.onToggleTicket(tk.id)}
                >
                  <span className="ticket-check">
                    {tk.done && <Check size={11} strokeWidth={2.5} />}
                  </span>
                  <span className="ticket-id">{tk.id}</span>
                  <span className="mentor-log-text" style={{ textDecoration: tk.done ? 'line-through' : 'none' }}>
                    {tk.summary}
                  </span>
                  {tk.chapters && <span className="panel-muted" style={{ fontSize: 11.5, flex: 'none' }}>{tk.chapters}</span>}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Main Code-Diff Style Word Replacement Feed */}
        <section className="surface-section">
          <div className="diff-header-top">
            <div>
              <h2 className="section-heading" style={{ fontSize: 17 }}>
                {isEn ? 'What changed — copy & replace in Word' : 'Kaj se je spremenilo — poišči in zamenjaj v Wordu'}
              </h2>
              <p className="panel-muted" style={{ margin: '3px 0 0', fontSize: 13 }}>
                {isEn
                  ? 'Red (−) = find this in Word (Cmd+F) · Green (+) = paste this instead.'
                  : 'Rdeče (−) = poišči v Wordu (Cmd+F) · Zeleno (+) = prilepi namesto tega.'}
              </p>
            </div>

            {props.snapshots.length > 0 && (
              <div className="diff-header-controls">
                <select
                  className="select"
                  style={{ width: 'auto', minWidth: 200 }}
                  value={selectedSnapshot}
                  onChange={(e) => setSelectedSnapshot(e.target.value)}
                  aria-label={s.compareAgainst}
                >
                  {props.snapshots.map((snap) => (
                    <option key={snap.id} value={snap.id}>
                      {snap.label} — {snap.note || new Date(snap.createdAt).toLocaleDateString()}
                    </option>
                  ))}
                </select>

                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    selectedSnapshot && selectedChapter && props.onRestoreChapter(selectedSnapshot, selectedChapter)
                  }
                  title={s.restoreChapter}
                >
                  <RotateCcw size={13} strokeWidth={1.6} />
                  <span>{isEn ? 'Restore' : 'Obnovi'}</span>
                </button>
              </div>
            )}
          </div>

          {props.snapshots.length === 0 ? (
            <div className="panel-card" style={{ marginTop: 16 }}>
              <p className="panel-muted" style={{ margin: 0, lineHeight: 1.6 }}>
                {isEn
                  ? 'Click "Copy for Word" in Thesis when you paste a chapter into Word. After your AI makes mentor revisions, every exact red (−) / green (+) change will appear here automatically.'
                  : 'Ko poglavje preneseš v Word s klikom na »Kopiraj za Word«, se stanje samodejno shrani. Ko AI pozneje naredi popravke mentorja, se tukaj samodejno pokažejo točne rdeče (−) / zelene (+) spremembe.'}
              </p>
            </div>
          ) : (
            <>
              {/* Clickable Chapter Pills with Live Change Badges */}
              <div className="diff-chapter-pills">
                {props.chapters.map((ch) => {
                  const cnt = chapterChangeCounts[ch.file] ?? 0;
                  const active = ch.file === selectedChapter;
                  return (
                    <button
                      key={ch.file}
                      className={`diff-ch-pill ${active ? 'is-active' : ''} ${cnt > 0 ? 'has-changes' : ''}`}
                      onClick={() => setSelectedChapter(ch.file)}
                    >
                      <span>{ch.title}</span>
                      {cnt > 0 && <span className="diff-ch-badge mono-num">{cnt}</span>}
                    </button>
                  );
                })}
              </div>

              {changedBlocks.length === 0 ? (
                <div className="panel-card" style={{ marginTop: 14 }}>
                  <p className="panel-muted" style={{ margin: 0 }}>
                    {totalChangedAcrossAll === 0
                      ? isEn
                        ? 'Everything matches your last copied Word version — no pending edits to paste.'
                        : 'Vse se ujema z zadnjo verzijo za Word — trenutno ni novih sprememb za prenos.'
                      : s.noChangesInChapter}
                  </p>
                </div>
              ) : (
                <div className="code-diff-stack">
                  {changedBlocks.map((block, idx) => {
                    const fullKey = `${selectedSnapshot}:${selectedChapter}:${block.key}`;
                    const isPasted = Boolean(pastedMap[fullKey]);
                    const wordDiff = block.kind === 'replace' ? diffWords(block.oldText, block.newText) : null;

                    const actionTitle =
                      block.kind === 'replace'
                        ? isEn
                          ? 'Replace in Word'
                          : 'Zamenjaj v Wordu'
                        : block.kind === 'add'
                          ? isEn
                            ? 'Add to Word'
                            : 'Dodaj v Word'
                          : isEn
                            ? 'Remove from Word'
                            : 'Odstrani iz Worda';

                    return (
                      <div key={block.key} className={`code-diff-card ${isPasted ? 'is-pasted' : ''}`}>
                        <div className="code-diff-head">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="ticket-id">#{idx + 1}</span>
                            <span className="code-diff-action">{actionTitle}</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            {block.oldText && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleCopyFind(block.key, block.oldText)}
                              >
                                {copiedId === `find:${block.key}` ? (
                                  <Check size={13} strokeWidth={2} />
                                ) : (
                                  <Search size={13} strokeWidth={1.7} />
                                )}
                                <span>{isEn ? 'Copy for Cmd+F' : 'Poišči (Cmd+F)'}</span>
                              </button>
                            )}

                            {block.newText && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleCopyNew(block.key, block.newText)}
                              >
                                {copiedId === `new:${block.key}` ? (
                                  <Check size={13} strokeWidth={2} />
                                ) : (
                                  <Copy size={13} strokeWidth={1.7} />
                                )}
                                <span>{isEn ? 'Copy replacement' : 'Kopiraj novo'}</span>
                              </button>
                            )}

                            <button
                              className={`btn btn-sm ${isPasted ? 'btn-done-pill' : 'btn-ghost'}`}
                              onClick={() => togglePasted(block.key)}
                            >
                              <Check size={13} strokeWidth={2.2} />
                              <span>{isPasted ? (isEn ? 'Done' : 'Opravljeno') : isEn ? 'Mark done' : 'Opravljeno'}</span>
                            </button>
                          </div>
                        </div>

                        {/* Coding-Tool Style Red (−) / Green (+) Rows */}
                        <div className="code-diff-rows">
                          {block.oldText && (
                            <div className="code-diff-line is-del">
                              <span className="code-diff-gutter">−</span>
                              <div className="code-diff-content">
                                {wordDiff
                                  ? wordDiff
                                      .filter((p) => !p.added)
                                      .map((p, i) => (
                                        <span key={i} className={p.removed ? 'diff-word-del' : undefined}>
                                          {p.value}
                                        </span>
                                      ))
                                  : block.oldText}
                              </div>
                            </div>
                          )}

                          {block.newText && (
                            <div className="code-diff-line is-add">
                              <span className="code-diff-gutter">+</span>
                              <div className="code-diff-content">
                                {wordDiff
                                  ? wordDiff
                                      .filter((p) => !p.removed)
                                      .map((p, i) => (
                                        <span key={i} className={p.added ? 'diff-word-add' : undefined}>
                                          {p.value}
                                        </span>
                                      ))
                                  : block.newText}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
