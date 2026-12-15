export type Lang = 'sl' | 'en';
export type Theme = 'light' | 'dark';
export type PaperFont = 'serif' | 'sans';
export type AppTab = 'chapters' | 'revisions';

export interface ProjectMeta {
  status: string;
  phase: string;
  nextStep: string;
  language: string;
  university: string;
  program: string;
  titleLocal: string;
  titleEn: string;
  advisor: string;
  thesisType: string;
  anonymization: string;
  format: string;
  deadline: string;
}

export interface ChapterSummary {
  file: string;
  title: string;
  words: number;
  pages: number;
  status: string;
  updatedAt: string;
  size: number;
}

export interface ChapterHeading {
  level: number;
  text: string;
}

export interface ChapterFull extends ChapterSummary {
  content: string;
  headings: ChapterHeading[];
}

export interface ChapterDetail {
  file: string;
  title: string;
  content: string;
  words: number;
  updatedAt: string;
}

export interface FolderFile {
  name: string;
  size: number;
  ext: string;
  updatedAt: string;
}

export interface FolderInfo {
  id: string;
  dir: string;
  labelSl: string;
  labelEn: string;
  descSl: string;
  descEn: string;
  files: FolderFile[];
}

export interface SnapshotRecord {
  id: string;
  label: string;
  note: string;
  createdAt: string;
  totalWords: number;
  chapterCount: number;
  chapters: { file: string; title: string; words: number }[];
}

export interface MentorTicket {
  id: string;
  summary: string;
  chapters: string;
  priority: string;
  done: boolean;
  round: string;
}

export interface MentorRound {
  round: string;
  verbatim: string;
}

export interface SourceItem {
  title: string;
  reference: string;
  verification: string;
  chapters: string;
  claims: string[];
}

export interface StudioSettings {
  provider: 'sync' | 'anthropic' | 'gemini' | 'openai';
  model: string;
  hasApiKey: boolean;
  apiKeyMasked: string;
  exportFont: string;
  exportFontSize: number;
  exportLineSpacing: number;
}

export interface ChecksResult {
  durationMs: number;
  totalWords: number;
  chapterCount: number;
  acronyms: { acronym: string; count: number; firstFile: string; expandedOnFirstUse: boolean }[];
  unexpandedAcronyms: number;
  aiTells: { chapter: string; phrase: string; tip: string }[];
  citations: {
    total: number;
    byChapter: { file: string; title: string; citations: number; words: number }[];
  };
  metrics: { value: string; files: string[] }[];
  pythonScripts: {
    available: boolean;
    acronymsOutput: string;
    consistencyOutput: string;
  };
}

export interface ReadinessItem {
  id: string;
  folderId: string;
  dir: string;
  labelSl: string;
  labelEn: string;
  required: boolean;
  status: 'have' | 'partial' | 'missing' | 'optional';
  hintSl: string;
  hintEn: string;
  files: FolderFile[];
}

export interface AssetReadiness {
  items: ReadinessItem[];
  doneRequired: number;
  totalRequired: number;
  pct: number;
  missingSl: string[];
  missingEn: string[];
}

export interface WorkspaceData {
  rootDir: string;
  platform: string;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  chaptersFull?: ChapterFull[];
  folders: FolderInfo[];
  readiness: AssetReadiness;
  snapshots: SnapshotRecord[];
  tickets: MentorTicket[];
  mentorRounds?: MentorRound[];
  sources: SourceItem[];
  settings: StudioSettings;
  initialChapter?: ChapterDetail | null;
}
