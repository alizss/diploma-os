import { useEffect, useState } from 'react';
import { diffArrays, diffWords } from 'diff';
import { Check, CheckCircle2, ChevronDown, Copy, RotateCcw, Search } from 'lucide-react';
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
  anchorBefore?: string;
}

interface ChapterDiffGroup {
  file: string;
  title: string;
  blocks: ChangedBlock[];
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

function tailSearchPhrase(md: string): string {
  const clean = stripMdForSearch(md);
  const words = clean.split(' ').filter(Boolean);
  return words.slice(-7).join(' ');
}

/**
 * Real LCS paragraph diff (diffArrays) so inserting a paragraph in the middle
 * never shifts subsequent paragraphs — and automatically provides the exact
 * preceding anchor sentence for Cmd+F in Word!
 */
function computeChangedBlocks(oldMd: string, newMd: string): ChangedBlock[] {
  const oldParas = splitParagraphs(oldMd);
  const newParas = splitParagraphs(newMd);
  const parts = diffArrays(oldParas, newParas);
  const blocks: ChangedBlock[] = [];
  let lastUnchanged = '';
  let idx = 0;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part.added && !part.removed) {
      if (part.value.length > 0) {
        lastUnchanged = part.value[part.value.length - 1];
      }
      continue;
    }

    if (part.removed && parts[i + 1]?.added) {
      const removed = part.value;
      const added = parts[i + 1].value;
      const pairCount = Math.min(removed.length, added.length);
      for (let k = 0; k < pairCount; k++) {
        blocks.push({
          key: `rep-${idx++}-${added[k].slice(0, 24)}`,
          kind: 'replace',
          oldText: removed[k],
          newText: added[k],
        });
      }
      for (let k = pairCount; k < removed.length; k++) {
        blocks.push({
          key: `rem-${idx++}-${removed[k].slice(0, 24)}`,
          kind: 'remove',
          oldText: removed[k],
          newText: '',
        });
      }
      for (let k = pairCount; k < added.length; k++) {
        blocks.push({
          key: `add-${idx++}-${added[k].slice(0, 24)}`,
          kind: 'add',
          oldText: '',
          newText: added[k],
          anchorBefore: added[pairCount - 1] || lastUnchanged,
        });
      }
      i++; // consumed paired added block
      continue;
    }

    if (part.added) {
      for (const p of part.value) {
        blocks.push({
          key: `add-${idx++}-${p.slice(0, 24)}`,
          kind: 'add',
          oldText: '',
          newText: p,
          anchorBefore: lastUnchanged || undefined,
        });
      }
      continue;
    }

    if (part.removed) {
      for (const p of part.value) {
        blocks.push({
          key: `rem-${idx++}-${p.slice(0, 24)}`,
          kind: 'remove',
          oldText: p,
          newText: '',
        });
      }
    }
  }

  return blocks;
}

export function RevisionsView(props: RevisionsViewProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';
  const [selectedSnapshot, setSelectedSnapshot] = useState<string>(props.snapshots[0]?.id || '');
  const [groups, setGroups] = useState<ChapterDiffGroup[]>([]);
  const [loading, setLoading] = useState(false);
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

  // Compute unified diff across ALL chapters against selectedSnapshot (<15ms local)
  useEffect(() => {
    if (!selectedSnapshot || props.chapters.length === 0) {
      setGroups([]);
      return;
    }
    let active = true;
    setLoading(true);
    Promise.all(
      props.chapters.map(async (ch) => {
        const [snapRes, curRes] = await Promise.all([
          api.getSnapshotChapter(selectedSnapshot, ch.file).catch(() => ({ content: '' })),
          api.getChapter(ch.file, true).catch(() => ({ content: '' })),
        ]);
        const blocks = computeChangedBlocks(snapRes.content || '', curRes.content || '');
        return { file: ch.file, title: ch.title, blocks };
      })
    )
      .then((all) => {
        if (!active) return;
        setGroups(all.filter((g) => g.blocks.length > 0));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedSnapshot, props.chapters]);

  const togglePasted = (file: string, blockKey: string) => {
    const fullKey = `${selectedSnapshot}:${file}:${blockKey}`;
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

  const handleCopyFind = async (id: string, text: string, fromTail = false) => {
    const snippet = fromTail
      ? tailSearchPhrase(text)
      : stripMdForSearch(text).split(' ').slice(0, 7).join(' ');
    await navigator.clipboard.writeText(snippet);
    markCopied(`find:${id}`);
    props.onToast(
      isEn
        ? `Copied to find in Word (Cmd+F): "${snippet}"`
        : `Kopirano za iskanje v Wordu (Cmd+F): »${snippet}«`
    );
  };

  const handleCopyNew = async (id: string, newText: string) => {
    await copyMarkdownForWord(newText);
    markCopied(`new:${id}`);
    props.onToast(s.copiedForWord);
  };

  return (
    <main className="page-scroll">
      <div className="page-container page-container-diff">
        {/* Clean Unboxed Header */}
        <header className="diff-page-header">
          <div>
            <h1 className="diff-page-title">
              {isEn ? 'Changes for Word' : 'Spremembe za Word'}
            </h1>
            <p className="diff-page-sub">
              {isEn
                ? 'Red (−) find in Word with Cmd+F · Green (+) paste to replace.'
                : 'Rdeče (−) poišči v Wordu (Cmd+F) · Zeleno (+) prilepi namesto tega.'}
            </p>
          </div>

          {props.snapshots.length > 0 && (
            <div className="select-wrap">
              <select
                className="select-clean"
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
              <ChevronDown size={14} strokeWidth={1.8} className="select-chevron" />
            </div>
          )}
        </header>

        {/* Read-only Mentor Log Strip (only shown when AI logged comments in _sistem/MENTOR_FEEDBACK_LOG.md) */}
        {props.tickets.length > 0 && (
          <section className="mentor-log-section">
            <div className="mentor-log-header">
              <span>{isEn ? 'Advisor comments (from AI)' : 'Pripombe mentorja (iz AI)'}</span>
              <span className="mono-num">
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

        {/* Unified PR-Style Diff Feed (Zero pill soup, zero nested box-in-box) */}
        {props.snapshots.length === 0 ? (
          <div className="diff-empty-state">
            <CheckCircle2 size={22} strokeWidth={1.5} className="diff-empty-icon" />
            <div className="diff-empty-title">
              {isEn ? 'No Word version saved yet' : 'Še ni shranjene primerjave za Word'}
            </div>
            <p className="diff-empty-desc">
              {isEn
                ? 'Click "Copy for Word" in Thesis when pasting into Word. Any edits your AI makes afterwards will appear here automatically as red (−) / green (+) blocks.'
                : 'Ko v Nalogi klikneš »Kopiraj za Word«, se stanje samodejno shrani. Vse poznejše spremembe AI se bodo tukaj samodejno pokazale v rdeče (−) / zeleno (+).'}
            </p>
          </div>
        ) : !loading && groups.length === 0 ? (
          <div className="diff-empty-state">
            <CheckCircle2 size={22} strokeWidth={1.5} className="diff-empty-icon is-ok" />
            <div className="diff-empty-title">
              {isEn ? 'Everything is up to date with Word' : 'Vse je usklajeno z Wordom'}
            </div>
            <p className="diff-empty-desc">
              {isEn
                ? 'No paragraphs changed since this snapshot. Once you or your AI edit any chapter, exact replacements will appear right here.'
                : 'Od te verzije ni spremenjen noben odstavek. Ko ti ali tvoj AI popravita katerokoli poglavje, se bodo spremembe pojavile tukaj.'}
            </p>
          </div>
        ) : (
          <div className="diff-groups-list">
            {groups.map((group) => (
              <section key={group.file} className="diff-chapter-group">
                <div className="diff-chapter-group-head">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h2 className="diff-chapter-group-title">{group.title}</h2>
                    <span className="diff-ch-badge mono-num">{group.blocks.length}</span>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => props.onRestoreChapter(selectedSnapshot, group.file)}
                    title={s.restoreChapter}
                  >
                    <RotateCcw size={13} strokeWidth={1.6} />
                    <span>{isEn ? 'Restore chapter' : 'Obnovi poglavje'}</span>
                  </button>
                </div>

                <div className="code-diff-stack" style={{ marginTop: 10 }}>
                  {group.blocks.map((block, idx) => {
                    const uid = `${group.file}:${block.key}`;
                    const fullKey = `${selectedSnapshot}:${uid}`;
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
                            {(block.oldText || block.anchorBefore) && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  block.oldText
                                    ? handleCopyFind(uid, block.oldText, false)
                                    : handleCopyFind(uid, block.anchorBefore || '', true)
                                }
                              >
                                {copiedId === `find:${uid}` ? (
                                  <Check size={13} strokeWidth={2} />
                                ) : (
                                  <Search size={13} strokeWidth={1.7} />
                                )}
                                <span>
                                  {block.oldText
                                    ? isEn
                                      ? 'Find (Cmd+F)'
                                      : 'Poišči (Cmd+F)'
                                    : isEn
                                      ? 'Find insert spot (Cmd+F)'
                                      : 'Poišči mesto (Cmd+F)'}
                                </span>
                              </button>
                            )}

                            {block.newText && (
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleCopyNew(uid, block.newText)}
                              >
                                {copiedId === `new:${uid}` ? (
                                  <Check size={13} strokeWidth={2} />
                                ) : (
                                  <Copy size={13} strokeWidth={1.7} />
                                )}
                                <span>{isEn ? 'Copy new' : 'Kopiraj novo'}</span>
                              </button>
                            )}

                            <button
                              className={`btn btn-sm ${isPasted ? 'btn-done-pill' : 'btn-ghost'}`}
                              onClick={() => togglePasted(group.file, block.key)}
                            >
                              <Check size={13} strokeWidth={2.2} />
                              <span>{isEn ? 'Done' : 'Opravljeno'}</span>
                            </button>
                          </div>
                        </div>

                        <div className="code-diff-rows">
                          {block.kind === 'add' && block.anchorBefore && (
                            <div className="code-diff-anchor">
                              <span>{isEn ? 'Insert right after:' : 'Prilepi takoj za stavkom:'}</span>
                              <code>…{tailSearchPhrase(block.anchorBefore)}</code>
                            </div>
                          )}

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
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
