import { useEffect, useMemo, useState } from 'react';
import { diffWords } from 'diff';
import { Check, Copy, History, Plus, RotateCcw } from 'lucide-react';
import type { ChapterSummary, Lang, MentorTicket, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';
import { api } from '../lib/api';
import { copyMarkdownForWord } from '../lib/markdown';

interface RevisionsViewProps {
  lang: Lang;
  chapters: ChapterSummary[];
  snapshots: SnapshotRecord[];
  tickets: MentorTicket[];
  onAddMentorFeedback: (text: string) => Promise<void>;
  onToggleTicket: (id: string) => Promise<void>;
  onCreateSnapshot: (note: string) => Promise<void>;
  onRestoreChapter: (snapshotId: string, file: string) => Promise<void>;
  onToast: (msg: string) => void;
}

interface ChangedBlock {
  key: string;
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

function computeChangedBlocks(oldMd: string, newMd: string): ChangedBlock[] {
  const oldParas = splitParagraphs(oldMd);
  const newParas = splitParagraphs(newMd);
  const maxLen = Math.max(oldParas.length, newParas.length);
  const blocks: ChangedBlock[] = [];

  for (let i = 0; i < maxLen; i++) {
    const o = oldParas[i] || '';
    const n = newParas[i] || '';
    if (o !== n) {
      blocks.push({ key: `b-${i}-${n.slice(0, 24)}`, oldText: o, newText: n });
    }
  }
  return blocks;
}

export function RevisionsView(props: RevisionsViewProps) {
  const s = t(props.lang);
  const [mentorInput, setMentorInput] = useState('');
  const [snapNote, setSnapNote] = useState('');
  const [selectedSnapshot, setSelectedSnapshot] = useState<string>(props.snapshots[0]?.id || '');
  const [selectedChapter, setSelectedChapter] = useState<string>(props.chapters[0]?.file || '');
  const [chapterChangeCounts, setChapterChangeCounts] = useState<Record<string, number>>({});
  const [oldContent, setOldContent] = useState<string>('');
  const [currentContent, setCurrentContent] = useState<string>('');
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

  useEffect(() => {
    if (!selectedSnapshot || props.chapters.length === 0) return;
    let active = true;
    // Pre-scan all chapters against selectedSnapshot (<15ms local) to badge changed counts & auto-pick first changed chapter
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

  const togglePasted = (blockKey: string) => {
    const fullKey = `${selectedSnapshot}:${selectedChapter}:${blockKey}`;
    setPastedMap((prev) => {
      const next = { ...prev, [fullKey]: !prev[fullKey] };
      localStorage.setItem('diploma-os-pasted-blocks', JSON.stringify(next));
      return next;
    });
  };

  return (
    <main className="page-scroll">
      <div className="page-container revisions-grid">
        {/* Left Column: Mentor Feedback Tickets */}
        <section className="surface-section">
          <h2 className="section-heading" style={{ marginBottom: 12 }}>{s.mentorTitle}</h2>
          <div className="panel-card" style={{ marginBottom: 14 }}>
            <div className="panel-title">{s.mentorPasteLabel}</div>
            <textarea
              className="textarea"
              placeholder={s.mentorPlaceholder}
              value={mentorInput}
              onChange={(e) => setMentorInput(e.target.value)}
            />
            <button
              className="btn btn-primary btn-sm"
              disabled={!mentorInput.trim()}
              onClick={async () => {
                await props.onAddMentorFeedback(mentorInput);
                setMentorInput('');
              }}
            >
              <Plus size={14} strokeWidth={1.7} />
              <span>{s.addFeedback}</span>
            </button>
          </div>

          {props.tickets.length === 0 ? (
            <p className="panel-muted">{s.mentorEmpty}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {props.tickets.map((tk) => (
                <button
                  key={tk.id}
                  className={`ticket-row ${tk.done ? 'is-done' : ''}`}
                  onClick={() => props.onToggleTicket(tk.id)}
                >
                  <span className="ticket-check">
                    {tk.done && <Check size={11} strokeWidth={2.5} />}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span className="ticket-id">{tk.id}</span>
                      <span className="panel-muted" style={{ fontSize: 11 }}>{tk.chapters}</span>
                    </div>
                    <div style={{ fontSize: 13, lineHeight: 1.45, textDecoration: tk.done ? 'line-through' : 'none' }}>
                      {tk.summary}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Versions & Changed Blocks Ready to Copy to Word */}
        <section className="surface-section">
          <div className="section-header-row" style={{ marginBottom: 12 }}>
            <div>
              <h2 className="section-heading">{s.versionsTitle}</h2>
              <p className="panel-muted" style={{ margin: '2px 0 0' }}>{s.versionsSub}</p>
            </div>
          </div>

          {/* Save New Version Bar */}
          <div className="snapshot-bar">
            <input
              className="input"
              placeholder={s.snapshotNotePlaceholder}
              value={snapNote}
              onChange={(e) => setSnapNote(e.target.value)}
            />
            <button
              className="btn btn-primary"
              onClick={async () => {
                await props.onCreateSnapshot(snapNote);
                setSnapNote('');
              }}
            >
              <History size={14} strokeWidth={1.7} />
              <span>{s.createSnapshotBtn}</span>
            </button>
          </div>

          {props.snapshots.length === 0 ? (
            <div className="panel-card" style={{ marginTop: 14 }}>
              <p className="panel-muted" style={{ margin: 0 }}>{s.noSnapshotsYet}</p>
            </div>
          ) : (
            <>
              <div className="diff-controls-row">
                <div className="field-group" style={{ flex: 1 }}>
                  <label className="field-label">{s.compareAgainst}</label>
                  <select
                    className="select"
                    value={selectedSnapshot}
                    onChange={(e) => setSelectedSnapshot(e.target.value)}
                  >
                    {props.snapshots.map((snap) => (
                      <option key={snap.id} value={snap.id}>
                        {snap.label} — {snap.note || new Date(snap.createdAt).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group" style={{ flex: 1 }}>
                  <label className="field-label">{s.chapterSelect}</label>
                  <select
                    className="select"
                    value={selectedChapter}
                    onChange={(e) => setSelectedChapter(e.target.value)}
                  >
                    {props.chapters.map((ch) => {
                      const cnt = chapterChangeCounts[ch.file];
                      return (
                        <option key={ch.file} value={ch.file}>
                          {ch.title}
                          {cnt && cnt > 0 ? ` (${cnt})` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <button
                  className="btn btn-secondary"
                  style={{ alignSelf: 'flex-end' }}
                  onClick={() => selectedSnapshot && selectedChapter && props.onRestoreChapter(selectedSnapshot, selectedChapter)}
                >
                  <RotateCcw size={14} strokeWidth={1.6} />
                  <span>{s.restoreChapter}</span>
                </button>
              </div>

              <div className="panel-muted mono-num" style={{ margin: '14px 0 10px', fontSize: 12 }}>
                {changedBlocks.length} {s.changedBlocksCount}
              </div>

              {changedBlocks.length === 0 ? (
                <div className="panel-card">
                  <p className="panel-muted" style={{ margin: 0 }}>{s.noChangesInChapter}</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {changedBlocks.map((block, idx) => {
                    const fullKey = `${selectedSnapshot}:${selectedChapter}:${block.key}`;
                    const isPasted = Boolean(pastedMap[fullKey]);
                    const parts = diffWords(block.oldText, block.newText);

                    return (
                      <div key={block.key} className={`diff-card ${isPasted ? 'is-pasted' : ''}`}>
                        <div className="diff-card-head">
                          <span className="ticket-id">#{idx + 1}</span>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {block.newText && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={async () => {
                                  await copyMarkdownForWord(block.newText);
                                  props.onToast(s.copiedForWord);
                                }}
                              >
                                <Copy size={13} strokeWidth={1.6} />
                                <span>{s.copyBlockForWord}</span>
                              </button>
                            )}
                            <button
                              className={`btn btn-sm ${isPasted ? 'btn-primary' : 'btn-secondary'}`}
                              onClick={() => togglePasted(block.key)}
                            >
                              <Check size={13} strokeWidth={2} />
                              <span>{isPasted ? s.pastedInWord : s.markPasted}</span>
                            </button>
                          </div>
                        </div>

                        <div className="diff-body" style={{ fontSize: 14.5, lineHeight: 1.65 }}>
                          {parts.map((p, i) => (
                            <span key={i} className={p.added ? 'diff-add' : p.removed ? 'diff-del' : undefined}>
                              {p.value}
                            </span>
                          ))}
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
