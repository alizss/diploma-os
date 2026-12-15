import { useState } from 'react';
import {
  BookMarked,
  Check,
  ClipboardCheck,
  Copy,
  GitCompare,
  History,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type {
  ChecksResult,
  InspectorTab,
  Lang,
  MentorTicket,
  SnapshotRecord,
  SourceItem,
  StudioSettings,
} from '../types';
import { t } from '../lib/i18n';
import { api } from '../lib/api';

interface RightInspectorProps {
  lang: Lang;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  activeFile: string | null;
  activeContent: string;
  settings: StudioSettings;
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
  onToast: (msg: string) => void;
}

interface ChatItem {
  role: 'user' | 'assistant';
  text: string;
  copyable?: string;
}

export function RightInspector(props: RightInspectorProps) {
  const s = t(props.lang);

  // Co-pilot state
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([]);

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

  const sendChat = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? chatInput).trim();
    if (!prompt) return;
    setMessages((prev) => [...prev, { role: 'user', text: prompt }]);
    if (!customPrompt) setChatInput('');
    setChatLoading(true);
    try {
      const res = await api.aiChat({
        message: prompt,
        chapterFile: props.activeFile || undefined,
        chapterContent: props.activeContent,
        lang: props.lang,
      });
      if (res.text) {
        setMessages((prev) => [...prev, { role: 'assistant', text: res.text! }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text:
              props.lang === 'en'
                ? 'Ready to paste into Cursor / Antigravity / Claude Desktop (or add an optional API key in Settings for inline replies):'
                : 'Pripravljeno za lepljenje v Cursor / Antigravity / Claude Desktop (ali dodaj API ključ v nastavitvah za neposredne odgovore):',
            copyable: res.readyPrompt || prompt,
          },
        ]);
      }
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: err instanceof Error ? err.message : 'Request failed' },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const quickActions = [
    {
      label: s.qaRules,
      prompt:
        props.lang === 'en'
          ? 'Review my uploaded faculty rules in 01_Pravila_fakultete and summarize the required margins, font, citation style, and AI disclosure policy.'
          : 'Preglej naložena pravila fakultete v 01_Pravila_fakultete in povzemi zahtevane robove, pisavo, citiranje in pravila glede uporabe AI.',
    },
    {
      label: s.qaOutline,
      prompt:
        props.lang === 'en'
          ? 'Audit the structure and logical flow of this chapter against academic thesis standards.'
          : 'Preglej strukturo in logični tok tega poglavja ter predlagaj konkretne izboljšave.',
    },
    {
      label: s.qaHumanize,
      prompt:
        props.lang === 'en'
          ? 'Flag any robotic AI phrasing in this chapter and suggest more natural scholarly wording.'
          : 'Označi morebitna generična AI mašila v tem poglavju in predlagaj bolj naraven strokovni slog.',
    },
    {
      label: s.qaDefense,
      prompt:
        props.lang === 'en'
          ? 'Generate 5 tough defense committee questions based on this chapter.'
          : 'Pripravi 5 zahtevnih vprašanj komisije za zagovor na podlagi tega poglavja.',
    },
  ];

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
          className={`inspector-tab ${props.activeTab === 'copilot' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('copilot')}
          title={s.tabCopilot}
        >
          <MessageSquare size={14} strokeWidth={1.6} />
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'mentor' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('mentor')}
          title={s.tabMentor}
        >
          <ClipboardCheck size={14} strokeWidth={1.6} />
          {openTicketCount > 0 && <span className="mono-num" style={{ fontSize: 11 }}>{openTicketCount}</span>}
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'sources' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('sources')}
          title={s.tabSources}
        >
          <BookMarked size={14} strokeWidth={1.6} />
          {props.sources.length > 0 && <span className="mono-num" style={{ fontSize: 11 }}>{props.sources.length}</span>}
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'checks' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('checks')}
          title={s.tabChecks}
        >
          <ShieldCheck size={14} strokeWidth={1.6} />
        </button>
        <button
          className={`inspector-tab ${props.activeTab === 'versions' ? 'is-active' : ''}`}
          onClick={() => props.onTabChange('versions')}
          title={s.tabVersions}
        >
          <History size={14} strokeWidth={1.6} />
        </button>
      </div>

      {/* TAB 1: CO-PILOT */}
      {props.activeTab === 'copilot' && (
        <div className="inspector-content">
          <div className="panel-card">
            <div className="panel-title">{s.tabCopilot}</div>
            <div className="panel-muted">
              {props.settings.hasApiKey ? s.copilotIntro : s.copilotSyncHint}
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((qa) => (
                <button
                  key={qa.label}
                  className="btn btn-secondary btn-sm"
                  style={{ height: 30, fontSize: 12, padding: '0 8px' }}
                  onClick={() => sendChat(qa.prompt)}
                  disabled={chatLoading}
                >
                  {qa.label}
                </button>
              ))}
            </div>
          </div>

          <div className="chat-list" style={{ flex: 1 }}>
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-msg ${m.role === 'user' ? 'is-user' : 'is-assistant'}`}>
                <div>{m.text}</div>
                {m.copyable && (
                  <div style={{ marginTop: 8, display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={async () => {
                        await navigator.clipboard.writeText(m.copyable!);
                        props.onToast(s.copied);
                      }}
                    >
                      <Copy size={13} strokeWidth={1.6} />
                      <span>{s.copyPrompt}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendChat();
            }}
            style={{ display: 'flex', gap: 6, marginTop: 'auto' }}
          >
            <input
              className="input"
              placeholder={s.copilotPlaceholder}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={chatLoading}
            />
            <button className="btn btn-primary" type="submit" disabled={chatLoading || !chatInput.trim()}>
              <Send size={14} strokeWidth={1.7} />
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: MENTOR TICKETS */}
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

      {/* TAB 3: VERIFIED SOURCES */}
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

      {/* TAB 4: QUALITY CHECKS */}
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

      {/* TAB 5: VERSION SNAPSHOTS */}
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
