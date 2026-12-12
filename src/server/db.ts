import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import type {
  AdInquiry,
  AppCategory,
  ApplicationRecord,
  CuratedCollection,
  ImportRun,
  OperatingSystem,
  PackageManager,
  PackageMapping,
  SharedCollection,
  SubmittedApp,
} from '../shared/types.ts';
import { INITIAL_APPS, INITIAL_COLLECTIONS } from '../shared/seedCatalogue.ts';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    publisher TEXT NOT NULL,
    summary TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    website_url TEXT NOT NULL,
    license TEXT NOT NULL DEFAULT 'Proprietary',
    icon_url TEXT,
    icon_source TEXT NOT NULL DEFAULT 'Local Monogram Fallback',
    icon_license_note TEXT NOT NULL DEFAULT 'Trademarks and official product icons belong to their respective publishers.',
    featured INTEGER NOT NULL DEFAULT 0,
    sponsored INTEGER NOT NULL DEFAULT 0,
    sponsor_label TEXT,
    verified INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS package_mappings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    app_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    os TEXT NOT NULL CHECK (os IN ('windows', 'macos', 'linux')),
    manager TEXT NOT NULL CHECK (manager IN ('winget', 'homebrew', 'flatpak')),
    package_id TEXT NOT NULL,
    source_repo TEXT NOT NULL,
    manifest_url TEXT NOT NULL,
    version TEXT,
    verified INTEGER NOT NULL DEFAULT 1,
    last_checked_at TEXT,
    UNIQUE(app_id, os, manager),
    UNIQUE(os, manager, package_id)
  );

  CREATE TABLE IF NOT EXISTS curated_collections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    image_key TEXT NOT NULL,
    app_slugs_json TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS shared_collections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    os TEXT NOT NULL CHECK (os IN ('windows', 'macos', 'linux')),
    app_ids_json TEXT NOT NULL,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS submitted_apps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    publisher TEXT NOT NULL,
    website_url TEXT NOT NULL,
    category TEXT NOT NULL,
    summary TEXT NOT NULL,
    winget_id TEXT,
    homebrew_cask TEXT,
    flatpak_id TEXT,
    submitter_email TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ad_inquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    app_name TEXT NOT NULL,
    website_url TEXT NOT NULL,
    notes TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'declined')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS import_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    query_or_scope TEXT NOT NULL,
    imported_count INTEGER NOT NULL DEFAULT 0,
    updated_count INTEGER NOT NULL DEFAULT 0,
    skipped_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL CHECK (status IN ('success', 'partial', 'failed')),
    summary TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

const dbPath = path.join(dataDir, 'cratekit.db');

function removeDbFiles(): void {
  for (const suffix of ['', '-wal', '-shm', '-journal']) {
    const target = `${dbPath}${suffix}`;
    if (fs.existsSync(target)) {
      fs.rmSync(target, { force: true });
    }
  }
}

function initDatabase(): DatabaseSync {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let instance: DatabaseSync | null = null;
    try {
      instance = new DatabaseSync(dbPath);
      instance.exec('PRAGMA foreign_keys = ON;');
      instance.exec('PRAGMA journal_mode = DELETE;');
      const check = instance.prepare('PRAGMA quick_check;').get() as
        | { quick_check?: string }
        | undefined;
      if (check?.quick_check !== 'ok') {
        throw new Error(`SQLite quick_check failed: ${check?.quick_check ?? 'unknown'}`);
      }
      instance.exec(SCHEMA_SQL);
      return instance;
    } catch (err) {
      console.error('SQLite database check failed, recreating database:', err);
      try {
        instance?.close();
      } catch {
        // ignore close failure on corrupted handle
      }
      removeDbFiles();
    }
  }
  const fallback = new DatabaseSync(dbPath);
  fallback.exec('PRAGMA foreign_keys = ON;');
  fallback.exec('PRAGMA journal_mode = DELETE;');
  fallback.exec(SCHEMA_SQL);
  return fallback;
}

export const db = initDatabase();

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'app'
  );
}

const REMOVED_APP_SLUGS = [
  'anki',
  'joplin',
  'neovim',
  'docker-desktop',
  'notepad-plus-plus',
  'postman',
  'putty',
  'windows-terminal',
  'krita',
  'inkscape',
  'shotcut',
  'signal',
  'slack',
  'keepassxc',
  'tailscale',
  'rufus',
  'peazip',
  'everything',
  'sharex',
  '7-zip',
  'powertoys',
  'windirstat',
];

export function seedInitialData(): void {
  // Remove apps excluded from the curated catalogue or belonging to the retired Utilities section
  const deleteBySlug = db.prepare('DELETE FROM applications WHERE slug = ?');
  for (const slug of REMOVED_APP_SLUGS) {
    deleteBySlug.run(slug);
  }
  db.prepare(`DELETE FROM applications WHERE category = 'Utilities'`).run();

  const upsertApp = db.prepare(`
    INSERT INTO applications (
      slug, name, publisher, summary, description, category, website_url, license,
      icon_url, icon_source, icon_license_note, featured, sponsored, sponsor_label, verified
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Official icon sourced from publisher assets or Flathub metadata; trademarks belong to respective publishers.', ?, 0, NULL, 1)
    ON CONFLICT(slug) DO UPDATE SET
      category = excluded.category,
      icon_url = excluded.icon_url,
      icon_source = excluded.icon_source,
      updated_at = datetime('now')
  `);

  const selectAppId = db.prepare('SELECT id FROM applications WHERE slug = ?');

  const insertMapping = db.prepare(`
    INSERT OR IGNORE INTO package_mappings (
      app_id, os, manager, package_id, source_repo, manifest_url, version, verified, last_checked_at
    ) VALUES (?, ?, ?, ?, ?, ?, NULL, 1, NULL)
  `);

  for (const app of INITIAL_APPS) {
    upsertApp.run(
      app.slug,
      app.name,
      app.publisher,
      app.summary,
      app.description,
      app.category,
      app.websiteUrl,
      app.license,
      app.iconUrl,
      app.iconSource,
      app.featured ? 1 : 0,
    );
    const row = selectAppId.get(app.slug) as { id: number } | undefined;
    if (row) {
      for (const mapping of app.mappings) {
        insertMapping.run(
          row.id,
          mapping.os,
          mapping.manager,
          mapping.packageId,
          mapping.sourceRepo,
          mapping.manifestUrl,
        );
      }
    }
  }

  db.prepare(
    `DELETE FROM curated_collections WHERE slug NOT IN (${INITIAL_COLLECTIONS.map(() => '?').join(', ')})`,
  ).run(...INITIAL_COLLECTIONS.map((c) => c.slug));

  const upsertCol = db.prepare(`
    INSERT INTO curated_collections (slug, title, subtitle, description, image_key, app_slugs_json, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      subtitle = excluded.subtitle,
      description = excluded.description,
      app_slugs_json = excluded.app_slugs_json,
      sort_order = excluded.sort_order
  `);
  for (const col of INITIAL_COLLECTIONS) {
    upsertCol.run(
      col.slug,
      col.title,
      col.subtitle,
      col.description,
      col.imageKey,
      JSON.stringify(col.appSlugs),
      col.sortOrder,
    );
  }
}

function mapMappingRow(row: Record<string, unknown>): PackageMapping {
  return {
    id: Number(row['id']),
    appId: Number(row['app_id']),
    os: row['os'] as OperatingSystem,
    manager: row['manager'] as PackageManager,
    packageId: String(row['package_id']),
    sourceRepo: String(row['source_repo']),
    manifestUrl: String(row['manifest_url']),
    version: row['version'] ? String(row['version']) : null,
    verified: Boolean(row['verified']),
    lastCheckedAt: row['last_checked_at'] ? String(row['last_checked_at']) : null,
  };
}

function mapAppRow(row: Record<string, unknown>, mappings: PackageMapping[]): ApplicationRecord {
  return {
    id: Number(row['id']),
    slug: String(row['slug']),
    name: String(row['name']),
    publisher: String(row['publisher']),
    summary: String(row['summary']),
    description: String(row['description']),
    category: row['category'] as AppCategory,
    websiteUrl: String(row['website_url']),
    license: String(row['license']),
    iconUrl: row['icon_url'] ? String(row['icon_url']) : null,
    iconSource: String(row['icon_source']),
    iconLicenseNote: String(row['icon_license_note']),
    featured: Boolean(row['featured']),
    sponsored: Boolean(row['sponsored']),
    sponsorLabel: row['sponsor_label'] ? String(row['sponsor_label']) : null,
    verified: Boolean(row['verified']),
    createdAt: String(row['created_at']),
    updatedAt: String(row['updated_at']),
    mappings,
  };
}

export function listApplications(filters?: {
  search?: string;
  category?: string;
  os?: OperatingSystem | 'all';
  sort?: 'featured' | 'name' | 'recent';
}): ApplicationRecord[] {
  const rows = db.prepare('SELECT * FROM applications ORDER BY featured DESC, name ASC').all() as Record<
    string,
    unknown
  >[];
  const mappingRows = db.prepare('SELECT * FROM package_mappings ORDER BY id ASC').all() as Record<
    string,
    unknown
  >[];

  const mappingsByApp = new Map<number, PackageMapping[]>();
  for (const mRow of mappingRows) {
    const mapped = mapMappingRow(mRow);
    const existing = mappingsByApp.get(mapped.appId) ?? [];
    existing.push(mapped);
    mappingsByApp.set(mapped.appId, existing);
  }

  let apps = rows.map((row) => mapAppRow(row, mappingsByApp.get(Number(row['id'])) ?? []));

  if (filters?.os && filters.os !== 'all') {
    const targetOs = filters.os;
    apps = apps.filter((app) => app.mappings.some((m) => m.os === targetOs));
  }

  if (filters?.category && filters.category !== 'All') {
    apps = apps.filter((app) => app.category === filters.category);
  }

  if (filters?.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    apps = apps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.publisher.toLowerCase().includes(q) ||
        app.summary.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.mappings.some((m) => m.packageId.toLowerCase().includes(q)),
    );
  }

  if (filters?.sort === 'name') {
    apps.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters?.sort === 'recent') {
    apps.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } else {
    apps.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  }

  return apps;
}

export function getApplicationById(id: number): ApplicationRecord | null {
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(id) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;
  const mappingRows = db
    .prepare('SELECT * FROM package_mappings WHERE app_id = ? ORDER BY id ASC')
    .all(id) as Record<string, unknown>[];
  return mapAppRow(row, mappingRows.map(mapMappingRow));
}

export function getApplicationsByIds(ids: number[]): ApplicationRecord[] {
  if (ids.length === 0) return [];
  const all = listApplications();
  const byId = new Map(all.map((app) => [app.id, app]));
  return ids.map((id) => byId.get(id)).filter((app): app is ApplicationRecord => Boolean(app));
}

export function listCuratedCollections(): CuratedCollection[] {
  const cols = db
    .prepare('SELECT * FROM curated_collections ORDER BY sort_order ASC, id ASC')
    .all() as Record<string, unknown>[];
  const allApps = listApplications();
  const bySlug = new Map(allApps.map((app) => [app.slug, app.id]));

  return cols.map((row) => {
    const slugs = JSON.parse(String(row['app_slugs_json'])) as string[];
    const appIds = slugs.map((s) => bySlug.get(s)).filter((id): id is number => typeof id === 'number');
    return {
      id: Number(row['id']),
      slug: String(row['slug']),
      title: String(row['title']),
      subtitle: String(row['subtitle']),
      description: String(row['description']),
      imageKey: String(row['image_key']),
      appSlugs: slugs,
      appIds,
      sortOrder: Number(row['sort_order']),
    };
  });
}

export function createSharedCollection(input: {
  title: string;
  os: OperatingSystem;
  appIds: number[];
}): SharedCollection {
  const cleanIds = Array.from(new Set(input.appIds.filter((n) => Number.isInteger(n) && n > 0)));
  const slug = crypto.randomBytes(5).toString('base64url').slice(0, 8);
  const title = input.title.trim().slice(0, 80) || 'Shared Loadout';

  db.prepare(
    `INSERT INTO shared_collections (slug, title, os, app_ids_json) VALUES (?, ?, ?, ?)`,
  ).run(slug, title, input.os, JSON.stringify(cleanIds));

  const created = getSharedCollection(slug, false);
  if (!created) {
    throw new Error('Failed to retrieve created shared collection');
  }
  return created;
}

export function getSharedCollection(slug: string, incrementViews = true): SharedCollection | null {
  const row = db.prepare('SELECT * FROM shared_collections WHERE slug = ?').get(slug) as
    | Record<string, unknown>
    | undefined;
  if (!row) return null;

  if (incrementViews) {
    db.prepare(`UPDATE shared_collections SET view_count = view_count + 1 WHERE slug = ?`).run(slug);
  }

  const appIds = JSON.parse(String(row['app_ids_json'])) as number[];
  const apps = getApplicationsByIds(appIds);

  return {
    slug: String(row['slug']),
    title: String(row['title']),
    os: row['os'] as OperatingSystem,
    appIds,
    apps,
    viewCount: Number(row['view_count']) + (incrementViews ? 1 : 0),
    createdAt: String(row['created_at']),
    updatedAt: String(row['updated_at']),
  };
}

export function createSubmission(input: {
  name: string;
  publisher: string;
  websiteUrl: string;
  category: string;
  summary: string;
  wingetId?: string;
  homebrewCask?: string;
  flatpakId?: string;
  submitterEmail?: string;
}): SubmittedApp {
  const res = db
    .prepare(
      `INSERT INTO submitted_apps (
        name, publisher, website_url, category, summary, winget_id, homebrew_cask, flatpak_id, submitter_email
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.name.trim(),
      input.publisher.trim(),
      input.websiteUrl.trim(),
      input.category.trim(),
      input.summary.trim(),
      input.wingetId?.trim() || null,
      input.homebrewCask?.trim() || null,
      input.flatpakId?.trim() || null,
      input.submitterEmail?.trim() || null,
    );
  const row = db
    .prepare('SELECT * FROM submitted_apps WHERE id = ?')
    .get(Number(res.lastInsertRowid)) as Record<string, unknown>;
  return {
    id: Number(row['id']),
    name: String(row['name']),
    publisher: String(row['publisher']),
    websiteUrl: String(row['website_url']),
    category: String(row['category']),
    summary: String(row['summary']),
    wingetId: row['winget_id'] ? String(row['winget_id']) : null,
    homebrewCask: row['homebrew_cask'] ? String(row['homebrew_cask']) : null,
    flatpakId: row['flatpak_id'] ? String(row['flatpak_id']) : null,
    submitterEmail: row['submitter_email'] ? String(row['submitter_email']) : null,
    status: row['status'] as SubmittedApp['status'],
    createdAt: String(row['created_at']),
  };
}

export function createAdInquiry(input: {
  companyName: string;
  contactName: string;
  contactEmail: string;
  appName: string;
  websiteUrl: string;
  notes: string;
}): AdInquiry {
  const res = db
    .prepare(
      `INSERT INTO ad_inquiries (
        company_name, contact_name, contact_email, app_name, website_url, notes
      ) VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.companyName.trim(),
      input.contactName.trim(),
      input.contactEmail.trim(),
      input.appName.trim(),
      input.websiteUrl.trim(),
      input.notes.trim(),
    );
  const row = db.prepare('SELECT * FROM ad_inquiries WHERE id = ?').get(Number(res.lastInsertRowid)) as Record<
    string,
    unknown
  >;
  return {
    id: Number(row['id']),
    companyName: String(row['company_name']),
    contactName: String(row['contact_name']),
    contactEmail: String(row['contact_email']),
    appName: String(row['app_name']),
    websiteUrl: String(row['website_url']),
    notes: String(row['notes']),
    status: row['status'] as AdInquiry['status'],
    createdAt: String(row['created_at']),
  };
}

export function recordImportRun(input: {
  source: ImportRun['source'];
  queryOrScope: string;
  importedCount: number;
  updatedCount: number;
  skippedCount: number;
  status: ImportRun['status'];
  summary: string;
}): ImportRun {
  const res = db
    .prepare(
      `INSERT INTO import_runs (
        source, query_or_scope, imported_count, updated_count, skipped_count, status, summary
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.source,
      input.queryOrScope,
      input.importedCount,
      input.updatedCount,
      input.skippedCount,
      input.status,
      input.summary,
    );
  const row = db.prepare('SELECT * FROM import_runs WHERE id = ?').get(Number(res.lastInsertRowid)) as Record<
    string,
    unknown
  >;
  return {
    id: Number(row['id']),
    source: row['source'] as ImportRun['source'],
    queryOrScope: String(row['query_or_scope']),
    importedCount: Number(row['imported_count']),
    updatedCount: Number(row['updated_count']),
    skippedCount: Number(row['skipped_count']),
    status: row['status'] as ImportRun['status'],
    summary: String(row['summary']),
    createdAt: String(row['created_at']),
  };
}
