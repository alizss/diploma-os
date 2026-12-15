import { useState } from 'react';
import {
  Check,
  GitCompare,
  History,
  Plus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import type {
  ChecksResult,
  InspectorTab,
  Lang,
  MentorTicket,
  SnapshotRecord,
  SourceItem,
} from '../types';
import { t } from '../lib/i18n';

interface RightInspectorProps {
  lang: Lang;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  tickets: MentorTicket[];
  sources: SourceItem[];
  snapshots: SnapshotRecord[];
  checks: ChecksResult | null;
  checksLoading: boolean;
  onRunChecks: () => void;
  onAddMentorFeedback: (text: string) => Promise<void>;
  onToggleTicket: (id: string) => Promise<void>;
  onAddSource: (payload: { title: string; reference: string; verification: string; chapters: string }) => Promise<void>;
  onInsertCitation: (cite: string) => void;
  onCreateSnapshot: (note: string) => Promise<void>;
  onCompareSnapshot: (id: string) => void;
  onRestoreSnapshot: (id: string) => void;
}

export function RightInspector(props: RightInspectorProps) {
  const s = t(props.lang);

  // Mentor state
  const [mentorInput, setMentorInput] = useState('');

  // Sources form state
  const [showAddSource, setShowAddSource] = useState(false);
  const [srcTitle, setSrcTitle] = useState('');
  const [srcRef, setSrcRef] = useState('');
  const [srcVerif, setSrcVerif] = useState('');
  const [srcChapters, setSrcChapters] = useState('3.1');

  // Snapshot state
  const [snapNote, setSnapNote] = useState('');

  const extractShortCite = (title: string) => {
    const m = title.match(/^(\d+\.\s*)?([^(]+)\((\d{4}[a-z]?)\)/);
    if (m) return `(${m[2].trim()}, ${m[3]})`;
    return `(${title.slice(0, 24).trim()})`;
  };

  const openTicketCount = props.tickets.filter((tk) => !tk.done).length;

  return (
    <aside className="sidebar-right">
      <div className="inspector-tabs" role="tablist">
        <button
          className={`inspector-tab ${props.activeTab === 'mentor' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('mentor')}
        >
          <span>{s.tabMentor}</span>
          {openTicketCount > 0 && <span className="mono-num tab-count">{openTicketCount}</span>}
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'sources' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('sources')}
        >
          <span>{s.tabSources}</span>
          {props.sources.length > 0 && <span className="mono-num tab-count">{props.sources.length}</span>}
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'checks' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('checks')}
        >
          <span>{s.tabChecks}</span>
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'versions' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('versions')}
        >
          <span>{s.tabVersions}</span>
        </button>
      </div>

      {/* TAB 1: MENTOR TICKETS */}
      {props.activeTab === 'mentor' && (
        <div className="inspector-content">
          <div className="panel-card">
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
            <div className="panel-muted" style={{ textAlign: 'center', padding: '16px 8px' }}>
              {s.mentorEmpty}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                    <div style={{ fontSize: 12.5, lineHeight: 1.4, textDecoration: tk.done ? 'line-through' : 'none' }}>
                      {tk.summary}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VERIFIED SOURCES */}
      {props.activeTab === 'sources' && (
        <div className="inspector-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="panel-title">{s.tabSources}</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowAddSource((v) => !v)}>
              <Plus size={13} strokeWidth={1.6} />
              <span>{s.addSource}</span>
            </button>
          </div>

          {showAddSource && (
            <form
              className="panel-card"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!srcTitle.trim()) return;
                await props.onAddSource({
                  title: srcTitle,
                  reference: srcRef || srcTitle,
                  verification: srcVerif || '03_Literatura/',
                  chapters: srcChapters || '3.1',
                });
                setSrcTitle('');
                setSrcRef('');
                setSrcVerif('');
                setShowAddSource(false);
              }}
            >
              <input className="input" placeholder={s.sourceTitle} value={srcTitle} onChange={(e) => setSrcTitle(e.target.value)} required />
              <input className="input" placeholder={s.sourceRef} value={srcRef} onChange={(e) => setSrcRef(e.target.value)} />
              <input className="input" placeholder={s.sourceVerif} value={srcVerif} onChange={(e) => setSrcVerif(e.target.value)} />
              <input className="input" placeholder={s.sourceChapters} value={srcChapters} onChange={(e) => setSrcChapters(e.target.value)} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddSource(false)}>
                  {s.cancel}
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  {s.save}
                </button>
              </div>
            </form>
          )}

          {props.sources.length === 0 ? (
            <div className="panel-muted" style={{ textAlign: 'center', padding: '16px 8px' }}>
              {s.sourcesEmpty}
            </div>
          ) : (
            props.sources.map((src, idx) => (
              <div key={idx} className="panel-card">
                <div className="panel-title" style={{ fontSize: 12.5 }}>{src.title}</div>
                {src.verification && (
                  <div className="panel-muted mono-num" style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {src.verification}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                  <span className="panel-muted" style={{ fontSize: 11 }}>{src.chapters}</span>
                  <button
                    className="btn btn-secondary btn-sm"
                    style={{ height: 24, fontSize: 11.5 }}
                    onClick={() => props.onInsertCitation(extractShortCite(src.title))}
                  >
                    {s.insertCite}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: QUALITY CHECKS */}
      {props.activeTab === 'checks' && (
        <div className="inspector-content">
          <button className="btn btn-primary" onClick={props.onRunChecks} disabled={props.checksLoading}>
            <ShieldCheck size={15} strokeWidth={1.7} />
            <span>{s.runChecks}</span>
          </button>

          {!props.checks ? (
            <div className="panel-muted" style={{ textAlign: 'center', padding: '12px 4px' }}>
              {s.checksEmpty}
            </div>
          ) : (
            <>
              <div className="stat-grid">
                <div className="stat-tile">
                  <span className="stat-value mono-num">{props.checks.totalWords.toLocaleString()}</span>
                  <span className="stat-label">{s.words}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value mono-num">{props.checks.citations.total}</span>
                  <span className="stat-label">{s.citations}</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value mono-num" style={{ color: props.checks.unexpandedAcronyms > 0 ? 'var(--warn)' : 'var(--ok)' }}>
                    {props.checks.unexpandedAcronyms}
                  </span>
                  <span className="stat-label">{s.acronyms} ({s.unexpanded})</span>
                </div>
                <div className="stat-tile">
                  <span className="stat-value mono-num" style={{ color: props.checks.aiTells.length > 0 ? 'var(--danger)' : 'var(--ok)' }}>
                    {props.checks.aiTells.length}
                  </span>
                  <span className="stat-label">{s.aiTells}</span>
                </div>
              </div>

              {props.checks.aiTells.length > 0 && (
                <div className="panel-card">
                  <div className="panel-title">{s.aiTells}</div>
                  {props.checks.aiTells.map((hit, idx) => (
                    <div key={idx} style={{ fontSize: 12, paddingTop: 4, borderTop: idx > 0 ? '1px solid var(--border)' : 'none' }}>
                      <div style={{ fontWeight: 500, color: 'var(--danger)' }}>“{hit.phrase}”</div>
                      <div className="panel-muted">{hit.chapter} · {hit.tip}</div>
                    </div>
                  ))}
                </div>
              )}

              {props.checks.acronyms.length > 0 && (
                <div className="panel-card">
                  <div className="panel-title">{s.acronyms}</div>
                  {props.checks.acronyms.slice(0, 12).map((a) => (
                    <div key={a.acronym} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span className="mono-num" style={{ fontWeight: 500 }}>{a.acronym}</span>
                      <span className="panel-muted">
                        {a.expandedOnFirstUse ? 'OK' : s.unexpanded} · {a.count}×
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 4: VERSION SNAPSHOTS */}
      {props.activeTab === 'versions' && (
        <div className="inspector-content">
          <div className="panel-card">
            <input
              className="input"
              placeholder={s.snapshotNotePlaceholder}
              value={snapNote}
              onChange={(e) => setSnapNote(e.target.value)}
            />
            <button
              className="btn btn-primary btn-sm"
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
            <div className="panel-muted" style={{ textAlign: 'center', padding: '16px 8px' }}>
              {s.versionsEmpty}
            </div>
          ) : (
            props.snapshots.map((snap) => (
              <div key={snap.id} className="panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="panel-title mono-num">{snap.label}</span>
                  <span className="panel-muted mono-num" style={{ fontSize: 11 }}>
                    {snap.totalWords.toLocaleString()} {s.words}
                  </span>
                </div>
                {snap.note && <div className="panel-muted">{snap.note}</div>}
                <div className="panel-muted" style={{ fontSize: 11 }}>
                  {new Date(snap.createdAt).toLocaleString()}
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => props.onCompareSnapshot(snap.id)}>
                    <GitCompare size={13} strokeWidth={1.6} />
                    <span>{s.compareWithCurrent}</span>
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => props.onRestoreSnapshot(snap.id)}
                    title={s.restoreChapter}
                  >
                    <RotateCcw size={13} strokeWidth={1.6} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </aside>
  );
}
