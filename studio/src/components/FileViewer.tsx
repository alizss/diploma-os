import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import type { Lang } from '../types';
import { t } from '../lib/i18n';
import { api } from '../lib/api';

export interface ActivePreviewFile {
  folderId: string;
  folderLabel: string;
  name: string;
  ext: string;
  size: number;
}

interface FileViewerProps {
  lang: Lang;
  file: ActivePreviewFile;
  splitMode: boolean;
  onToggleSplit: () => void;
  onClose: () => void;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileViewer({ lang, file, splitMode, onToggleSplit, onClose }: FileViewerProps) {
  const s = t(lang);
  const isEn = lang === 'en';
  const [textContent, setTextContent] = useState<string | null>(null);

  const ext = file.ext.toLowerCase();
  const rawUrl = `/api/files/raw?folder=${encodeURIComponent(file.folderId)}&name=${encodeURIComponent(file.name)}`;
  const downloadUrl = `${rawUrl}&download=1`;

  const isPdf = ext === 'pdf';
  const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext);
  const isText = ['txt', 'md', 'csv', 'json'].includes(ext);
  const isCsv = ext === 'csv';

  useEffect(() => {
    let active = true;
    if (!isText) {
      setTextContent(null);
      return;
    }
    fetch(rawUrl)
      .then((r) => r.text())
      .then((txt) => {
        if (active) setTextContent(txt);
      })
      .catch(() => {
        if (active) setTextContent('');
      });
    return () => {
      active = false;
    };
  }, [rawUrl, isText]);

  const csvRows =
    isCsv && textContent
      ? textContent
          .trim()
          .split(/\r?\n/)
          .slice(0, 120)
          .map((row) => row.split(/[,;]/).map((c) => c.trim()))
      : null;

  return (
    <section className={`file-viewer-pane ${splitMode ? 'is-split' : 'is-center'}`}>
      {/* Unbroken 44px Header Bar */}
      <div className="file-viewer-header">
        <div className="file-viewer-title-group">
          {!splitMode && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ height: 28, padding: '0 8px' }}
              onClick={onClose}
            >
              <ArrowLeft size={14} strokeWidth={1.7} />
              <span>{isEn ? 'Back to thesis' : 'Nazaj na nalogo'}</span>
            </button>
          )}
          <FileText size={14} strokeWidth={1.6} style={{ color: 'var(--ink-secondary)', flex: 'none' }} />
          <span className="file-viewer-name" title={file.name}>
            {file.name}
          </span>
          <span className="file-viewer-badge">{file.folderLabel}</span>
        </div>

        <div className="toolbar-group" style={{ gap: 4 }}>
          <button
            className={`btn btn-ghost btn-sm ${splitMode ? 'is-active' : ''}`}
            onClick={onToggleSplit}
            title={
              splitMode
                ? isEn
                  ? 'Exit split view'
                  : 'Zapri deljeni pogled'
                : isEn
                  ? 'Side-by-side with chapter'
                  : 'Vzporedno s poglavjem'
            }
          >
            <Columns2 size={14} strokeWidth={1.6} />
            <span>{splitMode ? (isEn ? 'Single' : 'Enojno') : isEn ? 'Split' : 'Vzporedno'}</span>
          </button>
          <button
            className="tool-btn"
            onClick={() => api.openFileExternal(file.folderId, file.name)}
            title={s.openExternal}
          >
            <ExternalLink size={14} strokeWidth={1.6} />
          </button>
          <a className="tool-btn" href={downloadUrl} download={file.name} title={s.downloadFile}>
            <Download size={14} strokeWidth={1.6} />
          </a>
          <button className="tool-btn" onClick={onClose} title={s.closeViewer}>
            <X size={15} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Viewer Surface */}
      <div className="file-viewer-body">
        {isPdf && (
          <iframe
            key={rawUrl}
            src={`${rawUrl}#navpanes=0&view=FitH`}
            title={file.name}
            className="pdf-frame"
          />
        )}

        {isImage && (
          <div className="image-stage">
            <img src={rawUrl} alt={file.name} className="preview-image" />
          </div>
        )}

        {isText && !isCsv && (
          <div className="text-preview-wrap">
            <pre className="text-preview-block">{textContent ?? ''}</pre>
          </div>
        )}

        {isCsv && csvRows && (
          <div className="csv-table-wrap">
            <table className="csv-table">
              <thead>
                <tr>
                  {csvRows[0]?.map((cell, i) => (
                    <th key={i}>{cell}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {csvRows.slice(1).map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isPdf && !isImage && !isText && (
          <div className="empty-canvas" style={{ padding: '48px 24px' }}>
            <div className="empty-icon-box">
              <FileText size={22} strokeWidth={1.6} />
            </div>
            <h2 style={{ fontSize: 16 }}>{file.name}</h2>
            <p className="mono-num" style={{ fontSize: 12 }}>
              .{ext.toUpperCase()} · {formatBytes(file.size)}
            </p>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => api.openFileExternal(file.folderId, file.name)}
              >
                <ExternalLink size={14} strokeWidth={1.6} />
                <span>{s.openExternal}</span>
              </button>
              <a className="btn btn-secondary btn-sm" href={downloadUrl} download={file.name}>
                <Download size={14} strokeWidth={1.6} />
                <span>{s.downloadFile}</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
