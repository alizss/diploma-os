import { useState } from 'react';
import { Copy, Plus, ShieldCheck } from 'lucide-react';
import type { ChecksResult, Lang, SourceItem } from '../types';
import { t } from '../lib/i18n';

interface ChecksViewProps {
  lang: Lang;
  checks: ChecksResult | null;
  checksLoading: boolean;
  sources: SourceItem[];
  onRunChecks: () => void;
  onAddSource: (payload: { title: string; reference: string; verification: string; chapters: string }) => Promise<void>;
  onToast: (msg: string) => void;
}

export function ChecksView(props: ChecksViewProps) {
  const s = t(props.lang);
  const [showAddSource, setShowAddSource] = useState(false);
  const [srcTitle, setSrcTitle] = useState('');
  const [srcRef, setSrcRef] = useState('');
  const [srcVerif, setSrcVerif] = useState('');
  const [srcChapters, setSrcChapters] = useState('3.1');

  const extractShortCite = (title: string) => {
    const m = title.match(/^(\d+\.\s*)?([^(]+)\((\d{4}[a-z]?)\)/);
    if (m) return `(${m[2].trim()}, ${m[3]})`;
    return `(${title.slice(0, 24).trim()})`;
  };

  return (
    <main className="page-scroll">
      <div className="page-container">
        <section className="home-hero">
          <div>
            <h1 className="home-title">{s.checksTitle}</h1>
            <p className="home-sub">{s.checksSub}</p>
          </div>
          <button className="btn btn-primary" onClick={props.onRunChecks} disabled={props.checksLoading}>
            <ShieldCheck size={15} strokeWidth={1.7} />
            <span>{s.runChecks}</span>
          </button>
        </section>

        {props.checks && (
          <section className="stat-row-4">
            <div className="stat-tile">
              <span className="stat-value mono-num">{props.checks.totalWords.toLocaleString()}</span>
              <span className="stat-label">{s.totalWords}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value mono-num">{props.checks.citations.total}</span>
              <span className="stat-label">{s.citations}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value mono-num" style={{ color: props.checks.unexpandedAcronyms > 0 ? 'var(--warn)' : 'var(--ok)' }}>
                {props.checks.unexpandedAcronyms}
              </span>
              <span className="stat-label">{s.acronyms}</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value mono-num" style={{ color: props.checks.aiTells.length > 0 ? 'var(--danger)' : 'var(--ok)' }}>
                {props.checks.aiTells.length}
              </span>
              <span className="stat-label">{s.aiTells}</span>
            </div>
          </section>
        )}

        <div className="revisions-grid">
          {/* Left: Detected Issues */}
          <section className="surface-section">
            <h2 className="section-heading" style={{ marginBottom: 12 }}>
              {s.aiTells} & {s.acronyms}
            </h2>

            {!props.checks ? (
              <p className="panel-muted">{s.checksSub}</p>
            ) : props.checks.aiTells.length === 0 && props.checks.unexpandedAcronyms === 0 ? (
              <div className="panel-card" style={{ borderColor: 'var(--ok)' }}>
                <span style={{ color: 'var(--ok)', fontWeight: 500 }}>{s.noIssues}</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {props.checks.aiTells.map((hit, idx) => (
                  <div key={idx} className="panel-card">
                    <div style={{ fontWeight: 600, color: 'var(--danger)', fontSize: 13 }}>“{hit.phrase}”</div>
                    <div className="panel-muted">{hit.chapter} · {hit.tip}</div>
                  </div>
                ))}

                {props.checks.acronyms
                  .filter((a) => !a.expandedOnFirstUse)
                  .map((a) => (
                    <div key={a.acronym} className="panel-card" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <span className="mono-num" style={{ fontWeight: 600 }}>{a.acronym}</span>
                        <span className="panel-muted" style={{ marginLeft: 8 }}>{a.firstFile}</span>
                      </div>
                      <span className="panel-muted mono-num">{a.count}×</span>
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* Right: Verified Sources */}
          <section className="surface-section">
            <div className="section-header-row" style={{ marginBottom: 12 }}>
              <h2 className="section-heading">{s.sourcesTitle}</h2>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowAddSource((v) => !v)}>
                <Plus size={13} strokeWidth={1.6} />
                <span>{s.addSource}</span>
              </button>
            </div>

            {showAddSource && (
              <form
                className="panel-card"
                style={{ marginBottom: 12 }}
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
              <p className="panel-muted">{s.sourcesEmpty}</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {props.sources.map((src, idx) => {
                  const shortCite = extractShortCite(src.title);
                  return (
                    <div key={idx} className="panel-card">
                      <div className="panel-title">{src.title}</div>
                      {src.verification && (
                        <div className="panel-muted mono-num" style={{ fontSize: 11.5 }}>{src.verification}</div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                        <span className="panel-muted" style={{ fontSize: 12 }}>{src.chapters}</span>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={async () => {
                            await navigator.clipboard.writeText(shortCite);
                            props.onToast(`${s.copied}: ${shortCite}`);
                          }}
                        >
                          <Copy size={12} strokeWidth={1.6} />
                          <span>{s.copyCite}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
