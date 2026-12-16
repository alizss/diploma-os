import { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { FolderInfo, Lang } from '../types';

interface FilesSidebarProps {
  lang: Lang;
  folders: FolderInfo[];
  activePreviewKey: string | null;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onUploadFiles: (folderId: string, files: FileList | File[]) => Promise<void>;
  onUploadSmartFiles: (files: FileList | File[]) => Promise<{ name: string; folderLabel: string }[]>;
  onDeleteFile: (folderId: string, fileName: string) => Promise<void>;
  onRevealFolder: (dir?: string) => void;
}

function fileIcon(ext: string) {
  const e = ext.toLowerCase();
  if (['png', 'jpg', 'jpeg', 'svg', 'webp', 'gif'].includes(e)) {
    return <FileImage size={13} strokeWidth={1.6} className="ft-icon is-img" />;
  }
  if (['csv', 'xlsx', 'xls', 'tsv'].includes(e)) {
    return <FileSpreadsheet size={13} strokeWidth={1.6} className="ft-icon is-data" />;
  }
  if (['md', 'txt', 'json'].includes(e)) {
    return <FileCode2 size={13} strokeWidth={1.6} className="ft-icon is-md" />;
  }
  if (e === 'pdf') {
    return <FileText size={13} strokeWidth={1.6} className="ft-icon is-pdf" />;
  }
  if (e === 'docx' || e === 'doc') {
    return <FileText size={13} strokeWidth={1.6} className="ft-icon is-doc" />;
  }
  return <FileText size={13} strokeWidth={1.6} className="ft-icon" />;
}

export function FilesSidebar(props: FilesSidebarProps) {
  const isEn = props.lang === 'en';
  const [query, setQuery] = useState('');
  const [dragFolder, setDragFolder] = useState<string | null>(null);
  const [dragRoot, setDragRoot] = useState(false);
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const f of props.folders) {
      // Auto-expand folders that have user files; keep _sistem collapsed until clicked
      init[f.id] = f.id !== 'system' && f.files.length > 0;
    }
    return init;
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('__smart__');

  const triggerUpload = (folderId: string) => {
    uploadTargetRef.current = folderId;
    fileInputRef.current?.click();
  };

  const toggleFolder = (id: string) => {
    setOpenFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const q = query.trim().toLowerCase();

  const filteredFolders = useMemo(() => {
    if (!q) return props.folders;
    return props.folders
      .map((folder) => {
        const folderLabel = (isEn ? folder.labelEn : folder.labelSl).toLowerCase();
        const folderMatch = folderLabel.includes(q) || folder.dir.toLowerCase().includes(q);
        const matchingFiles = folderMatch
          ? folder.files
          : folder.files.filter((f) => f.name.toLowerCase().includes(q));
        return { ...folder, files: matchingFiles, _forceOpen: matchingFiles.length > 0 };
      })
      .filter((f) => f.files.length > 0);
  }, [props.folders, q, isEn]);

  return (
    <aside
      className={`files-pane ${dragRoot ? 'is-dragover' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragFolder) setDragRoot(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragRoot(false);
        }
      }}
      onDrop={async (e) => {
        e.preventDefault();
        setDragRoot(false);
        if (dragFolder) return;
        if (e.dataTransfer.files?.length) {
          await props.onUploadSmartFiles(e.dataTransfer.files);
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files?.length) {
            if (uploadTargetRef.current === '__smart__') {
              await props.onUploadSmartFiles(e.target.files);
            } else {
              await props.onUploadFiles(uploadTargetRef.current, e.target.files);
            }
            e.target.value = '';
          }
        }}
      />

      {/* Crisp Header (matches 44px toolbar hairline) */}
      <div className="files-pane-header">
        <span className="files-pane-title">{isEn ? 'Files' : 'Datoteke'}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button
            className="icon-btn"
            style={{ width: 26, height: 26 }}
            onClick={() => triggerUpload('__smart__')}
            title={isEn ? 'Add files (auto-sorted)' : 'Dodaj datoteke (samodejno razvrščanje)'}
          >
            <Plus size={14} strokeWidth={1.8} />
          </button>
          <button
            className="icon-btn"
            style={{ width: 26, height: 26 }}
            onClick={() => props.onRevealFolder()}
            title={isEn ? 'Open in Finder / Explorer' : 'Odpri mapo v sistemu'}
          >
            <FolderOpen size={14} strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="files-search-wrap">
        <Search size={13} strokeWidth={1.7} className="files-search-icon" />
        <input
          className="files-search-input"
          placeholder={isEn ? 'Search files...' : 'Išči datoteke...'}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Folder Tree */}
      <div className="files-tree-scroll">
        {filteredFolders.map((folder) => {
          const isExpanded = q ? true : Boolean(openFolders[folder.id]);
          const isOver = dragFolder === folder.id;
          const label = isEn ? folder.labelEn : folder.labelSl;
          const isSystem = folder.id === 'system';

          return (
            <div
              key={folder.id}
              className={`ft-folder-group ${isOver ? 'is-dragover' : ''}`}
              onDragOver={(e) => {
                if (isSystem) return;
                e.preventDefault();
                e.stopPropagation();
                setDragRoot(false);
                if (dragFolder !== folder.id) setDragFolder(folder.id);
              }}
              onDragLeave={() => setDragFolder((c) => (c === folder.id ? null : c))}
              onDrop={async (e) => {
                if (isSystem) return;
                e.preventDefault();
                e.stopPropagation();
                setDragFolder(null);
                setDragRoot(false);
                if (e.dataTransfer.files?.length) {
                  await props.onUploadFiles(folder.id, e.dataTransfer.files);
                  setOpenFolders((prev) => ({ ...prev, [folder.id]: true }));
                }
              }}
            >
              <div className="ft-folder-row">
                <button className="ft-folder-btn" onClick={() => toggleFolder(folder.id)}>
                  {isExpanded ? (
                    <ChevronDown size={13} strokeWidth={1.8} className="ft-chevron" />
                  ) : (
                    <ChevronRight size={13} strokeWidth={1.8} className="ft-chevron" />
                  )}
                  <Folder size={13} strokeWidth={1.6} className="ft-folder-icon" />
                  <span className="ft-folder-name">{label}</span>
                  <span className="ft-count mono-num">{folder.files.length}</span>
                </button>
                {!isSystem && (
                  <button
                    className="ft-folder-add"
                    onClick={() => triggerUpload(folder.id)}
                    title={isEn ? `Add to ${label}` : `Dodaj v ${label}`}
                  >
                    <Plus size={12} strokeWidth={1.8} />
                  </button>
                )}
              </div>

              {isExpanded && (
                <div className="ft-children">
                  {folder.files.length === 0 ? (
                    <button
                      className="ft-empty-row"
                      disabled={isSystem}
                      onClick={() => !isSystem && triggerUpload(folder.id)}
                    >
                      {isEn ? 'Drop file here...' : 'Spusti datoteko sem...'}
                    </button>
                  ) : (
                    folder.files.map((file) => {
                      const key = `${folder.id}:${file.name}`;
                      const isActive = props.activePreviewKey === key;
                      return (
                        <div
                          key={file.name}
                          className={`ft-file-row ${isActive ? 'is-active' : ''}`}
                          onClick={() => props.onPreviewFile(folder, file)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              props.onPreviewFile(folder, file);
                            }
                          }}
                        >
                          {fileIcon(file.ext)}
                          <span className="ft-file-name" title={file.name}>
                            {file.name}
                          </span>
                          {!isSystem && (
                            <button
                              className="ft-file-del"
                              onClick={(e) => {
                                e.stopPropagation();
                                props.onDeleteFile(folder.id, file.name);
                              }}
                              aria-label={`Remove ${file.name}`}
                            >
                              <Trash2 size={11} strokeWidth={1.7} />
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
