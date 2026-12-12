export type OperatingSystem = 'windows' | 'macos' | 'linux';

export type PackageManager = 'winget' | 'homebrew' | 'flatpak';

export type AppCategory =
  | 'AI'
  | 'Browsers'
  | 'Developer Tools'
  | 'Productivity'
  | 'Communication'
  | 'Media & Design'
  | 'Security & Privacy'
  | 'Gaming';

export interface PackageMapping {
  id: number;
  appId: number;
  os: OperatingSystem;
  manager: PackageManager;
  packageId: string;
  sourceRepo: string;
  manifestUrl: string;
  version: string | null;
  verified: boolean;
  lastCheckedAt: string | null;
}

export interface ApplicationRecord {
  id: number;
  slug: string;
  name: string;
  publisher: string;
  summary: string;
  description: string;
  category: AppCategory;
  websiteUrl: string;
  license: string;
  iconUrl: string | null;
  iconSource: string;
  iconLicenseNote: string;
  featured: boolean;
  sponsored: boolean;
  sponsorLabel: string | null;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
  mappings: PackageMapping[];
}

export interface CuratedCollection {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  imageKey: string;
  appIds: number[];
  appSlugs: string[];
  sortOrder: number;
}

export interface SharedCollection {
  slug: string;
  title: string;
  os: OperatingSystem;
  appIds: number[];
  apps: ApplicationRecord[];
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SubmittedApp {
  id: number;
  name: string;
  publisher: string;
  websiteUrl: string;
  category: string;
  summary: string;
  wingetId: string | null;
  homebrewCask: string | null;
  flatpakId: string | null;
  submitterEmail: string | null;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface AdInquiry {
  id: number;
  companyName: string;
  contactName: string;
  contactEmail: string;
  appName: string;
  websiteUrl: string;
  notes: string;
  status: 'new' | 'reviewed' | 'declined';
  createdAt: string;
}

export interface ImportRun {
  id: number;
  source: PackageManager | 'verify_all';
  queryOrScope: string;
  importedCount: number;
  updatedCount: number;
  skippedCount: number;
  status: 'success' | 'partial' | 'failed';
  summary: string;
  createdAt: string;
}

export interface UpstreamCandidate {
  source: PackageManager;
  os: OperatingSystem;
  packageId: string;
  name: string;
  publisher: string;
  summary: string;
  description: string;
  websiteUrl: string;
  license: string;
  version: string | null;
  category: AppCategory;
  iconUrl: string | null;
  iconSource: string;
  iconLicenseNote: string;
  sourceRepo: string;
  manifestUrl: string;
}

export interface GeneratedScriptResult {
  os: OperatingSystem;
  manager: PackageManager;
  filename: string;
  language: 'powershell' | 'bash';
  script: string;
  includedApps: Array<{ id: number; name: string; publisher: string; packageId: string }>;
  skippedApps: Array<{ id: number; name: string; reason: string }>;
}
