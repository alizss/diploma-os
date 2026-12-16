import { useEffect, useMemo, useState } from 'react';
import { diffArrays, diffWords } from 'diff';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Mail,
  Pencil,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { ChapterSummary, Lang, MentorRound, MentorTicket, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';
import { api } from '../lib/api';
import { copyMarkdownForWord } from '../lib/markdown';

interface RevisionsViewProps {
  lang: Lang;
  chapters: ChapterSummary[];
  snapshots: SnapshotRecord[];
  tickets: MentorTicket[];
  mentorRounds: MentorRound[];
  onToggleTicket: (id: string) => Promise<void>;
  onRestoreChapter: (snapshotId: string, file: string) => Promise<void>;
  onRenameSnapshot: (snapshotId: string, note: string) => Promise<void>;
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

/** Match a mentor ticket's chapter refs (e.g. "Povzetek, 2.4, 6.3" or "3.2, 3.3") to a chapter file/title */
function chapterMatchesTicket(group: ChapterDiffGroup, ticket: MentorTicket): boolean {
  const raw = (ticket.chapters || '').toLowerCase().trim();
  if (!raw || raw === 'all' || raw.includes('vsa') || raw.includes('vse')) return true;

  const tokens = raw
    .split(/[,;/]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const titleLower = group.title.toLowerCase();
  const fileLower = group.file.toLowerCase();
  const fileNumMatch = fileLower.match(/^0*(\d+)_/);
  const titleNumMatch = titleLower.match(/^(\d+)\./);
  const chapterNum = titleNumMatch?.[1] || fileNumMatch?.[1] || null;

  for (const tok of tokens) {
    if (tok.includes('povzetek') || tok.includes('abstract')) {
      if (fileLower.includes('povzetek') || titleLower.includes('povzetek') || titleLower.includes('abstract')) {
        return true;
      }
    }
    const numMatch = tok.match(/\b(\d+)(?:\.\d+)?/);
    if (numMatch && chapterNum && numMatch[1] === chapterNum) {
      return true;
    }
    if (tok.length >= 3 && (titleLower.includes(tok) || fileLower.includes(tok))) {
      return true;
    }
  }
  return false;
}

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
      i++;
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

  const roundNames = useMemo(() => {
    const set = new Set<string>();
    for (const r of props.mentorRounds) set.add(r.round);
    for (const tk of props.tickets) if (tk.round) set.add(tk.round);
    return [...set];
  }, [props.mentorRounds, props.tickets]);

  const [selectedRound, setSelectedRound] = useState<string>(() =>
    roundNames.length > 0 ? roundNames[roundNames.length - 1] : ''
  );
  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [showRawMentor, setShowRawMentor] = useState(false);

  useEffect(() => {
    if (roundNames.length > 0 && (!selectedRound || !roundNames.includes(selectedRound))) {
      setSelectedRound(roundNames[roundNames.length - 1]);
    }
  }, [roundNames, selectedRound]);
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

  const roundTickets = useMemo(() => {
    if (!selectedRound || roundNames.length <= 1) return props.tickets;
    return props.tickets.filter((tk) => tk.round === selectedRound);
  }, [props.tickets, selectedRound, roundNames.length]);

  const activeRoundObj = useMemo(() => {
    if (!selectedRound) return props.mentorRounds[props.mentorRounds.length - 1] || null;
    return props.mentorRounds.find((r) => r.round === selectedRound) || null;
  }, [props.mentorRounds, selectedRound]);

  const handleSelectRound = (roundName: string) => {
    setSelectedRound(roundName);
    setActiveTicketId(null);
    // Auto-pair round #1 -> v1, round #2 -> v2, etc. when matching snapshot exists
    const roundIdx = roundNames.indexOf(roundName);
    if (roundIdx >= 0 && props.snapshots.length > 0) {
      const targetLabel = `v${roundIdx + 1}`;
      const matched = props.snapshots.find((sn) => sn.label.toLowerCase() === targetLabel);
      if (matched) setSelectedSnapshot(matched.id);
    }
  };

  const activeTicketIndex = activeTicketId
    ? roundTickets.findIndex((tk) => tk.id === activeTicketId)
    : -1;
  const activeTicket = activeTicketIndex >= 0 ? roundTickets[activeTicketIndex] : null;
  const prevTicket = activeTicketIndex > 0 ? roundTickets[activeTicketIndex - 1] : null;
  const nextTicket =
    activeTicketIndex >= 0 && activeTicketIndex < roundTickets.length - 1
      ? roundTickets[activeTicketIndex + 1]
      : null;

  const visibleGroups = useMemo(() => {
    if (!activeTicket) return groups;
    return groups.filter((g) => chapterMatchesTicket(g, activeTicket));
  }, [groups, activeTicket]);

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
                ? 'Click a mentor point (M1, M2…) to see its exact red (−) / green (+) changes.'
                : 'Klikni točko mentorja (M1, M2 …), da vidiš točne rdeče (−) / zelene (+) spremembe.'}
            </p>
          </div>

          {props.snapshots.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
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

              <button
                className="icon-btn"
                style={{ width: 32, height: 32 }}
                title={isEn ? 'Rename version' : 'Preimenuj verzijo'}
                onClick={() => {
                  const cur = props.snapshots.find((sn) => sn.id === selectedSnapshot);
                  if (!cur) return;
                  const nextName = window.prompt(
                    isEn ? `Name for ${cur.label}:` : `Ime verzije ${cur.label}:`,
                    cur.note || ''
                  );
                  if (nextName !== null) {
                    props.onRenameSnapshot(cur.id, nextName);
                  }
                }}
              >
                <Pencil size={14} strokeWidth={1.6} />
              </button>
            </div>
          )}
        </header>

        {/* Multiple Review Rounds Switcher (shown cleanly when 2+ advisor rounds exist) */}
        {roundNames.length > 1 && (
          <div className="round-switcher-row">
            <div className="segmented" role="tablist">
              {[...roundNames].reverse().map((rName) => {
                const rTks = props.tickets.filter((tk) => tk.round === rName);
                const rDone = rTks.filter((tk) => tk.done).length;
                const allDone = rTks.length > 0 && rDone === rTks.length;
                return (
                  <button
                    key={rName}
                    className={`segmented-btn ${selectedRound === rName ? 'is-active' : ''}`}
                    style={{ padding: '0 12px', gap: 6 }}
                    onClick={() => handleSelectRound(rName)}
                    role="tab"
                    aria-selected={selectedRound === rName}
                  >
                    <span>{rName}</span>
                    {rTks.length > 0 && (
                      <span className={`round-pill-count mono-num ${allDone ? 'is-done' : ''}`}>
                        {allDone ? '✓' : `${rDone}/${rTks.length}`}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Collapsible Raw Verbatim Mentor Email */}
        {activeRoundObj && (
          <section className="raw-mentor-box">
            <button
              className="raw-mentor-toggle"
              onClick={() => setShowRawMentor((v) => !v)}
              aria-expanded={showRawMentor}
            >
              {showRawMentor ? <ChevronDown size={14} strokeWidth={1.8} /> : <ChevronRight size={14} strokeWidth={1.8} />}
              <Mail size={14} strokeWidth={1.6} style={{ color: 'var(--ink-muted)' }} />
              <span className="raw-mentor-label">
                {isEn ? 'Original advisor message' : 'Originalno sporočilo mentorja'}
              </span>
              <span className="panel-muted" style={{ fontSize: 12 }}>
                {activeRoundObj.round}
              </span>
            </button>

            {showRawMentor && (
              <div className="raw-mentor-body">
                {activeRoundObj.verbatim}
              </div>
            )}
          </section>
        )}

        {/* Clickable Mentor Points (M1, M2, ...) — Click Row to Focus Its Changes */}
        {roundTickets.length > 0 && (
          <section className="mentor-log-section">
            <div className="mentor-log-header">
              <span>
                {isEn
                  ? 'Advisor points (click to focus changes)'
                  : 'Točke mentorja (klikni za ogled sprememb)'}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {activeTicket && (
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ height: 22, padding: '0 6px', fontSize: 11.5 }}
                    onClick={() => setActiveTicketId(null)}
                  >
                    {isEn ? 'Show all' : 'Pokaži vse'}
                  </button>
                )}
                <span className="mono-num">
                  {roundTickets.filter((tk) => tk.done).length}/{roundTickets.length}
                </span>
              </div>
            </div>

            <div className="mentor-log-list">
              {roundTickets.map((tk) => {
                const isSelected = activeTicketId === tk.id;
                const matchCount = groups
                  .filter((g) => chapterMatchesTicket(g, tk))
                  .reduce((sum, g) => sum + g.blocks.length, 0);

                return (
                  <div
                    key={tk.id}
                    className={`ticket-row ticket-row-interactive ${tk.done ? 'is-done' : ''} ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setActiveTicketId((cur) => (cur === tk.id ? null : tk.id))}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveTicketId((cur) => (cur === tk.id ? null : tk.id));
                      }
                    }}
                  >
                    <button
                      className="ticket-check"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onToggleTicket(tk.id);
                      }}
                      aria-label={`Toggle ${tk.id}`}
                    >
                      {tk.done && <Check size={11} strokeWidth={2.5} />}
                    </button>
                    <span className="ticket-id">{tk.id}</span>
                    <span className="mentor-log-text" style={{ textDecoration: tk.done ? 'line-through' : 'none' }}>
                      {tk.summary}
                    </span>
                    {tk.chapters && (
                      <span className="panel-muted" style={{ fontSize: 11.5, flex: 'none' }}>
                        {tk.chapters}
                      </span>
                    )}
                    {matchCount > 0 && (
                      <span className="diff-ch-badge mono-num">{matchCount}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Active Ticket Stepper Bar (M1 → M2 → M3 → M4) */}
        {activeTicket && (
          <div className="ticket-focus-bar">
            <div className="ticket-focus-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="ticket-id">{activeTicket.id}</span>
                <span className="ticket-focus-chapters">{activeTicket.chapters}</span>
              </div>
              <div className="ticket-focus-summary">{activeTicket.summary}</div>
            </div>

            <div className="ticket-focus-nav">
              <button
                className="btn btn-secondary btn-sm"
                disabled={!prevTicket}
                onClick={() => prevTicket && setActiveTicketId(prevTicket.id)}
              >
                <ArrowLeft size={13} strokeWidth={1.7} />
                <span>{prevTicket ? prevTicket.id : isEn ? 'Prev' : 'Nazaj'}</span>
              </button>
              <button
                className="btn btn-primary btn-sm"
                disabled={!nextTicket}
                onClick={() => nextTicket && setActiveTicketId(nextTicket.id)}
              >
                <span>{nextTicket ? `${isEn ? 'Next' : 'Naprej'} (${nextTicket.id})` : isEn ? 'Last point' : 'Zadnja točka'}</span>
                <ArrowRight size={13} strokeWidth={1.7} />
              </button>
            </div>
          </div>
        )}

        {/* Unified PR-Style Diff Feed */}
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
        ) : !loading && visibleGroups.length === 0 ? (
          <div className="diff-empty-state">
            <CheckCircle2 size={22} strokeWidth={1.5} className="diff-empty-icon is-ok" />
            <div className="diff-empty-title">
              {activeTicket
                ? isEn
                  ? `No pending diff for ${activeTicket.id}`
                  : `Za točko ${activeTicket.id} trenutno ni novih sprememb`
                : isEn
                  ? 'Everything is up to date with Word'
                  : 'Vse je usklajeno z Wordom'}
            </div>
            <p className="diff-empty-desc">
              {activeTicket
                ? isEn
                  ? 'Either this point has not been edited yet in your chapters, or it is already synced.'
                  : 'Ta točka še ni bila spremenjena v poglavjih ali pa je že usklajena z Wordom.'
                : isEn
                  ? 'No paragraphs changed since this snapshot. Once you or your AI edit any chapter, exact replacements will appear right here.'
                  : 'Od te verzije ni spremenjen noben odstavek. Ko ti ali tvoj AI popravita katerokoli poglavje, se bodo spremembe pojavile tukaj.'}
            </p>
          </div>
        ) : (
          <div className="diff-groups-list">
            {visibleGroups.map((group) => (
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
