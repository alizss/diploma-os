import type {
  ChapterDetail,
  ChapterFull,
  ChapterSummary,
  ChecksResult,
  FolderInfo,
  MentorTicket,
  ProjectMeta,
  SnapshotRecord,
  SourceItem,
  StudioSettings,
  WorkspaceData,
} from '../types';

const chapterCache = new Map<string, ChapterDetail>();

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getWorkspace: () => request<WorkspaceData>('/api/workspace'),

  updateContext: (meta: Partial<ProjectMeta>) =>
    request<{ meta: ProjectMeta }>('/api/context', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(meta),
    }),

  getCachedChapter: (file: string) => chapterCache.get(file),

  invalidateChapter: (file?: string) => {
    if (file) chapterCache.delete(file);
    else chapterCache.clear();
  },

  getAllChaptersFull: () => request<{ chapters: ChapterFull[] }>('/api/chapters/all'),

  getChapter: async (file: string, bypassCache = false): Promise<ChapterDetail> => {
    if (!bypassCache && chapterCache.has(file)) {
      return chapterCache.get(file)!;
    }
    const detail = await request<ChapterDetail>(`/api/chapters/${encodeURIComponent(file)}`);
    chapterCache.set(file, detail);
    return detail;
  },

  saveChapter: async (file: string, content: string) => {
    const saved = await request<ChapterSummary>(`/api/chapters/${encodeURIComponent(file)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    chapterCache.set(file, {
      file: saved.file,
      title: saved.title,
      content,
      words: saved.words,
      updatedAt: saved.updatedAt,
    });
    return saved;
  },

  createChapter: async (title: string, file?: string) => {
    const created = await request<ChapterDetail>('/api/chapters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, file }),
    });
    chapterCache.set(created.file, created);
    return created;
  },

  seedDefaultChapters: (lang: 'sl' | 'en') =>
    request<{ created: string[]; chapters: ChapterSummary[] }>('/api/chapters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seedDefaults: true, lang }),
    }),

  listFolders: () => request<{ folders: FolderInfo[] }>('/api/files'),

  uploadFile: async (folderId: string, file: File) => {
    const res = await fetch(
      `/api/files/upload?folder=${encodeURIComponent(folderId)}&name=${encodeURIComponent(file.name)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: file,
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    return data;
  },

  deleteFile: (folderId: string, fileName: string) =>
    request<{ ok: boolean }>(
      `/api/files?folder=${encodeURIComponent(folderId)}&name=${encodeURIComponent(fileName)}`,
      { method: 'DELETE' }
    ),

  revealFolder: (dir?: string) =>
    request<{ ok: boolean }>('/api/files/reveal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir }),
    }),

  openFileExternal: (folderId: string, fileName: string) =>
    request<{ ok: boolean }>('/api/files/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folderId, fileName }),
    }),

  createSnapshot: (label?: string, note?: string, dedupe = false) =>
    request<SnapshotRecord>('/api/snapshots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label, note, dedupe }),
    }),

  renameSnapshot: (id: string, note: string) =>
    request<SnapshotRecord>(`/api/snapshots/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ note }),
    }),

  getSnapshotChapter: (id: string, file: string) =>
    request<{ snapshotId: string; file: string; content: string }>(
      `/api/snapshots/chapter?id=${encodeURIComponent(id)}&file=${encodeURIComponent(file)}`
    ),

  restoreSnapshotChapter: async (id: string, file: string) => {
    const res = await request<ChapterSummary>('/api/snapshots/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, file }),
    });
    chapterCache.delete(file);
    return res;
  },

  exportDocx: (opts: { font?: string; fontSize?: number; lineSpacing?: number; chapterFile?: string | null }) =>
    request<{
      fileName: string;
      relativePath: string;
      size: number;
      chaptersIncluded: number;
      downloadUrl: string;
    }>('/api/export/docx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(opts),
    }),

  runChecks: () =>
    request<ChecksResult>('/api/checks/run', {
      method: 'POST',
    }),

  addMentorFeedback: (emailText: string, roundTitle?: string, chapterHint?: string) =>
    request<{ tickets: MentorTicket[] }>('/api/mentor/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailText, roundTitle, chapterHint }),
    }),

  toggleMentorTicket: (id: string) =>
    request<{ tickets: MentorTicket[] }>(`/api/mentor/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
    }),

  addSource: (payload: { title: string; reference: string; verification: string; chapters: string; claim?: string }) =>
    request<{ sources: SourceItem[] }>('/api/sources', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  updateSettings: (patch: Partial<StudioSettings> & { apiKey?: string }) =>
    request<StudioSettings>('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),

  aiChat: (payload: { message: string; chapterFile?: string; chapterContent?: string; lang: 'sl' | 'en' }) =>
    request<{ mode: string; model?: string; text: string | null; readyPrompt?: string }>('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  aiRewrite: (payload: {
    selectedText: string;
    action: string;
    customInstruction?: string;
    chapterFile?: string;
    lang: 'sl' | 'en';
  }) =>
    request<{ mode: string; model?: string; text: string | null; readyPrompt?: string }>('/api/ai/rewrite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
