import net from 'node:net';
import YAML from 'yaml';
import type {
  AppCategory,
  ApplicationRecord,
  OperatingSystem,
  PackageManager,
  UpstreamCandidate,
} from '../shared/types.ts';
import { db, getApplicationById, listApplications, recordImportRun, slugify } from './db.ts';

const USER_AGENT = 'Cratekit-Catalogue-Importer/1.0';

export function isSafePublicHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname === '0.0.0.0' ||
      hostname.endsWith('.local') ||
      hostname.endsWith('.internal')
    ) {
      return false;
    }
    if (net.isIP(hostname)) {
      if (
        hostname.startsWith('10.') ||
        hostname.startsWith('192.168.') ||
        hostname.startsWith('169.254.') ||
        hostname.startsWith('127.') ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(hostname) ||
        hostname.startsWith('fc') ||
        hostname.startsWith('fd') ||
        hostname.startsWith('fe80')
      ) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status} from ${new URL(url).hostname}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url: string, timeoutMs = 8000): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!res.ok) {
      throw new Error(`Upstream HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function mapCategoryFromTagsOrText(tags: string[] = [], text = ''): AppCategory {
  const hay = [...tags, text].join(' ').toLowerCase();
  if (/(^|\b)(ai|llm|gpt|claude|gemini|ollama|chatbot|copilot|assistant)(\b|$)/.test(hay)) return 'AI';
  if (/(browser|web|firefox|chrome|chromium|safari)/.test(hay)) return 'Browsers';
  if (/(developer|code|ide|git|terminal|docker|api|programming|sdk|compiler|database)/.test(hay)) {
    return 'Developer Tools';
  }
  if (/(security|password|privacy|vpn|encrypt|vault|auth)/.test(hay)) return 'Security & Privacy';
  if (/(video|audio|music|photo|3d|graphics|design|image|stream|podcast|svg|raster)/.test(hay)) {
    return 'Media & Design';
  }
  if (/(chat|mail|email|messaging|voice|conference|meeting|slack|discord)/.test(hay)) {
    return 'Communication';
  }
  if (/(game|gaming|steam|emulator)/.test(hay)) return 'Gaming';
  if (/(note|office|markdown|document|spreadsheet|task|calendar|wiki|productivity)/.test(hay)) {
    return 'Productivity';
  }
  return 'Productivity';
}

async function verifyImageUrl(candidateUrl: string): Promise<boolean> {
  if (!isSafePublicHttpUrl(candidateUrl)) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(candidateUrl, {
      method: 'HEAD',
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (res.ok) {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (ct.startsWith('image/') || ct.includes('icon')) return true;
    }
    // Some hosts disallow HEAD; try lightweight range/GET
    const getRes = await fetch(candidateUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!getRes.ok) return false;
    const ct = (getRes.headers.get('content-type') || '').toLowerCase();
    return ct.startsWith('image/') || ct.includes('icon');
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function discoverOfficialIcon(opts: {
  explicitIconUrl?: string | null;
  flathubId?: string | null;
  websiteUrl?: string | null;
}): Promise<{ iconUrl: string | null; iconSource: string; iconLicenseNote: string }> {
  // 1. Explicit manifest IconUrl (e.g. WinGet locale manifest)
  if (opts.explicitIconUrl && isSafePublicHttpUrl(opts.explicitIconUrl)) {
    const ok = await verifyImageUrl(opts.explicitIconUrl);
    if (ok) {
      return {
        iconUrl: opts.explicitIconUrl,
        iconSource: 'WinGet Manifest IconUrl',
        iconLicenseNote:
          'Official icon URL declared by the publisher in the WinGet package manifest; trademarks belong to the respective publisher.',
      };
    }
  }

  // 2. Flathub AppStream API official icon
  if (opts.flathubId) {
    try {
      const appstream = await fetchJsonWithTimeout<{ icon?: string; name?: string }>(
        `https://flathub.org/api/v2/appstream/${encodeURIComponent(opts.flathubId)}`,
        undefined,
        5000,
      );
      if (appstream.icon && isSafePublicHttpUrl(appstream.icon)) {
        return {
          iconUrl: appstream.icon,
          iconSource: 'Flathub AppStream Metadata',
          iconLicenseNote:
            'Official application icon served from Flathub AppStream metadata; trademarks belong to the respective publisher.',
        };
      }
    } catch {
      // fall through
    }
  }

  // 3. Publisher domain official touch icon or favicon
  if (opts.websiteUrl && isSafePublicHttpUrl(opts.websiteUrl)) {
    try {
      const parsed = new URL(opts.websiteUrl);
      const origin = `${parsed.protocol}//${parsed.host}`;
      const candidates = [
        {
          url: `${origin}/apple-touch-icon.png`,
          source: 'Publisher Apple Touch Icon',
        },
        {
          url: `${origin}/favicon.png`,
          source: 'Publisher Favicon (PNG)',
        },
        {
          url: `${origin}/favicon.ico`,
          source: 'Publisher Favicon',
        },
      ];
      for (const candidate of candidates) {
        if (await verifyImageUrl(candidate.url)) {
          return {
            iconUrl: candidate.url,
            iconSource: candidate.source,
            iconLicenseNote:
              'Official site icon discovered directly from the publisher homepage domain; trademarks belong to the respective publisher.',
          };
        }
      }
    } catch {
      // ignore
    }
  }

  return {
    iconUrl: null,
    iconSource: 'Local Monogram Fallback',
    iconLicenseNote: 'No verified upstream icon URL available; displaying clean typographic monogram.',
  };
}

// ============================================================================
// 1. Flathub Importer (flathub.org/api/v2)
// ============================================================================
interface FlathubSearchResponse {
  hits?: Array<{
    app_id: string;
    name: string;
    summary?: string;
    description?: string;
    developer_name?: string;
    icon?: string;
    categories?: string[];
  }>;
}

interface FlathubAppStreamResponse {
  id: string;
  name: string;
  summary?: string;
  description?: string;
  developer_name?: string;
  project_license?: string;
  icon?: string;
  categories?: string[];
  urls?: {
    homepage?: string;
  };
  releases?: Array<{ version?: string }>;
}

export async function searchFlathub(query: string): Promise<UpstreamCandidate[]> {
  const data = await fetchJsonWithTimeout<FlathubSearchResponse>('https://flathub.org/api/v2/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: query.trim(), hits_per_page: 8 }),
  });

  const hits = data.hits ?? [];
  const results: UpstreamCandidate[] = [];

  for (const hit of hits.slice(0, 6)) {
    try {
      const detail = await fetchJsonWithTimeout<FlathubAppStreamResponse>(
        `https://flathub.org/api/v2/appstream/${encodeURIComponent(hit.app_id)}`,
        undefined,
        5000,
      );
      const rawDesc = (detail.description ?? detail.summary ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const iconUrl = detail.icon && isSafePublicHttpUrl(detail.icon) ? detail.icon : null;
      results.push({
        source: 'flatpak',
        os: 'linux',
        packageId: detail.id,
        name: detail.name || hit.name,
        publisher: detail.developer_name || 'Flathub Publisher',
        summary: detail.summary || hit.summary || 'Desktop application on Flathub.',
        description: rawDesc || detail.summary || 'Desktop application distributed via Flathub.',
        websiteUrl:
          detail.urls?.homepage && isSafePublicHttpUrl(detail.urls.homepage)
            ? detail.urls.homepage
            : `https://flathub.org/apps/${encodeURIComponent(detail.id)}`,
        license: detail.project_license || 'See Flathub Listing',
        version: detail.releases?.[0]?.version ?? null,
        category: mapCategoryFromTagsOrText(detail.categories ?? [], `${detail.name} ${detail.summary ?? ''}`),
        iconUrl,
        iconSource: iconUrl ? 'Flathub AppStream Metadata' : 'Local Monogram Fallback',
        iconLicenseNote: iconUrl
          ? 'Official application icon referenced from Flathub AppStream metadata; trademarks belong to the respective publisher.'
          : 'No upstream icon available.',
        sourceRepo: 'flathub/flathub',
        manifestUrl: `https://flathub.org/apps/${encodeURIComponent(detail.id)}`,
      });
    } catch {
      // skip individual failing item
    }
  }
  return results;
}

// ============================================================================
// 2. Homebrew Cask Importer (github.com/Homebrew/homebrew-cask & formulae.brew.sh)
// ============================================================================
interface BrewCaskItem {
  token: string;
  name?: string[];
  desc?: string;
  homepage?: string;
  version?: string;
  ruby_source_path?: string;
  deprecated?: boolean;
  disabled?: boolean;
}

let cachedBrewCasks: { fetchedAt: number; items: BrewCaskItem[] } | null = null;

async function getHomebrewCaskIndex(): Promise<BrewCaskItem[]> {
  const now = Date.now();
  if (cachedBrewCasks && now - cachedBrewCasks.fetchedAt < 15 * 60 * 1000) {
    return cachedBrewCasks.items;
  }
  const items = await fetchJsonWithTimeout<BrewCaskItem[]>('https://formulae.brew.sh/api/cask.json', undefined, 10000);
  cachedBrewCasks = { fetchedAt: now, items };
  return items;
}

export async function searchHomebrewCasks(query: string): Promise<UpstreamCandidate[]> {
  const index = await getHomebrewCaskIndex();
  const q = query.trim().toLowerCase();
  const matches = index
    .filter((item) => !item.disabled && !item.deprecated)
    .filter((item) => {
      const names = (item.name ?? []).join(' ').toLowerCase();
      return (
        item.token.toLowerCase().includes(q) ||
        names.includes(q) ||
        (item.desc ?? '').toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  const results: UpstreamCandidate[] = [];
  for (const cask of matches) {
    const displayName = cask.name?.[0] || cask.token;
    const homepage =
      cask.homepage && isSafePublicHttpUrl(cask.homepage)
        ? cask.homepage
        : `https://formulae.brew.sh/cask/${encodeURIComponent(cask.token)}`;
    const manifestUrl = cask.ruby_source_path
      ? `https://github.com/Homebrew/homebrew-cask/blob/HEAD/${cask.ruby_source_path}`
      : `https://formulae.brew.sh/cask/${encodeURIComponent(cask.token)}`;

    let publisher = displayName;
    try {
      publisher = new URL(homepage).hostname.replace(/^www\./, '');
    } catch {
      publisher = displayName;
    }

    results.push({
      source: 'homebrew',
      os: 'macos',
      packageId: cask.token,
      name: displayName,
      publisher,
      summary: cask.desc || `macOS application cask (${cask.token}).`,
      description: cask.desc || `Packaged for macOS via Homebrew Cask (${cask.token}).`,
      websiteUrl: homepage,
      license: 'See Upstream Cask',
      version: cask.version ?? null,
      category: mapCategoryFromTagsOrText([], `${displayName} ${cask.desc ?? ''}`),
      iconUrl: null,
      iconSource: 'Pending Icon Discovery',
      iconLicenseNote: 'Official site icon will be verified from publisher homepage on import.',
      sourceRepo: 'Homebrew/homebrew-cask',
      manifestUrl,
    });
  }
  return results;
}

// ============================================================================
// 3. WinGet Importer (github.com/microsoft/winget-pkgs)
// ============================================================================
function buildWingetManifestPath(packageId: string): string | null {
  const parts = packageId.trim().split('.').filter(Boolean);
  if (parts.length < 2) return null;
  const firstLetter = parts[0][0].toLowerCase();
  return `manifests/${firstLetter}/${parts.join('/')}`;
}

function compareSemverLoose(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split(/[.\-_]/).map((n) => parseInt(n, 10));
  const pb = b.replace(/^v/i, '').split(/[.\-_]/).map((n) => parseInt(n, 10));
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = Number.isFinite(pa[i]) ? pa[i] : 0;
    const vb = Number.isFinite(pb[i]) ? pb[i] : 0;
    if (va !== vb) return va - vb;
  }
  return a.localeCompare(b);
}

export async function lookupWingetPackage(packageId: string): Promise<UpstreamCandidate | null> {
  const manifestPath = buildWingetManifestPath(packageId);
  if (!manifestPath) return null;

  const entries = await fetchJsonWithTimeout<Array<{ name: string; type: string }>>(
    `https://api.github.com/repos/microsoft/winget-pkgs/contents/${manifestPath}`,
  );
  if (!Array.isArray(entries)) return null;

  const versionDirs = entries
    .filter((e) => e.type === 'dir' && /^\d/.test(e.name))
    .map((e) => e.name)
    .sort(compareSemverLoose);

  if (versionDirs.length === 0) return null;
  const latestVersion = versionDirs[versionDirs.length - 1];

  const versionFiles = await fetchJsonWithTimeout<Array<{ name: string; download_url?: string }>>(
    `https://api.github.com/repos/microsoft/winget-pkgs/contents/${manifestPath}/${encodeURIComponent(latestVersion)}`,
  );

  const localeFile =
    versionFiles.find((f) => f.name.toLowerCase().endsWith('.locale.en-us.yaml')) ??
    versionFiles.find((f) => f.name.toLowerCase().endsWith('.yaml') && !f.name.toLowerCase().includes('.installer.'));

  if (!localeFile?.download_url) return null;

  const yamlText = await fetchTextWithTimeout(localeFile.download_url);
  const parsed = YAML.parse(yamlText) as Record<string, unknown>;

  const resolvedId = String(parsed['PackageIdentifier'] || packageId);
  const name = String(parsed['PackageName'] || resolvedId.split('.').slice(1).join(' '));
  const publisher = String(parsed['Publisher'] || resolvedId.split('.')[0]);
  const summary = String(parsed['ShortDescription'] || `${name} Windows desktop package.`);
  const description = String(parsed['Description'] || summary);
  const websiteRaw = String(parsed['PackageUrl'] || parsed['PublisherUrl'] || '');
  const websiteUrl = isSafePublicHttpUrl(websiteRaw)
    ? websiteRaw
    : `https://github.com/microsoft/winget-pkgs/tree/master/${manifestPath}`;
  const license = String(parsed['License'] || 'See Manifest');
  const tags = Array.isArray(parsed['Tags']) ? parsed['Tags'].map(String) : [];
  const manifestIcon = typeof parsed['IconUrl'] === 'string' ? parsed['IconUrl'] : null;

  return {
    source: 'winget',
    os: 'windows',
    packageId: resolvedId,
    name,
    publisher,
    summary,
    description,
    websiteUrl,
    license,
    version: String(parsed['PackageVersion'] || latestVersion),
    category: mapCategoryFromTagsOrText(tags, `${name} ${summary}`),
    iconUrl: manifestIcon && isSafePublicHttpUrl(manifestIcon) ? manifestIcon : null,
    iconSource: manifestIcon ? 'WinGet Manifest IconUrl' : 'Pending Icon Discovery',
    iconLicenseNote:
      'Official metadata parsed from microsoft/winget-pkgs manifest; trademarks belong to the respective publisher.',
    sourceRepo: 'microsoft/winget-pkgs',
    manifestUrl: `https://github.com/microsoft/winget-pkgs/tree/master/${manifestPath}/${encodeURIComponent(latestVersion)}`,
  };
}

export async function searchWingetPackages(query: string): Promise<UpstreamCandidate[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // If user entered a WinGet ID like Publisher.Package, resolve directly first
  if (trimmed.includes('.')) {
    const exact = await lookupWingetPackage(trimmed).catch(() => null);
    if (exact) return [exact];
  }

  // Otherwise search matching publisher directory on microsoft/winget-pkgs
  const cleanFirst = trimmed.replace(/[^a-zA-Z0-9]/g, '');
  if (!cleanFirst) return [];
  const firstLetter = cleanFirst[0].toLowerCase();

  try {
    const publishers = await fetchJsonWithTimeout<Array<{ name: string; type: string }>>(
      `https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/${firstLetter}`,
      undefined,
      6000,
    );
    const qLower = trimmed.toLowerCase();
    const matchedPublishers = publishers
      .filter((p) => p.type === 'dir' && p.name.toLowerCase().includes(qLower))
      .slice(0, 3);

    const candidates: UpstreamCandidate[] = [];
    for (const pub of matchedPublishers) {
      const pkgs = await fetchJsonWithTimeout<Array<{ name: string; type: string }>>(
        `https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/${firstLetter}/${encodeURIComponent(pub.name)}`,
        undefined,
        5000,
      ).catch(() => []);
      for (const pkg of pkgs.filter((x) => x.type === 'dir').slice(0, 3)) {
        const candidate = await lookupWingetPackage(`${pub.name}.${pkg.name}`).catch(() => null);
        if (candidate) candidates.push(candidate);
      }
    }
    return candidates;
  } catch {
    return [];
  }
}

export async function searchUpstreamCatalogue(
  source: PackageManager,
  query: string,
): Promise<UpstreamCandidate[]> {
  if (source === 'flatpak') return searchFlathub(query);
  if (source === 'homebrew') return searchHomebrewCasks(query);
  return searchWingetPackages(query);
}

// ============================================================================
// Commit / Deduplicate Imported Candidate into Database
// ============================================================================
function extractHostname(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

export async function commitUpstreamCandidate(
  candidate: UpstreamCandidate,
  targetAppId?: number,
): Promise<{ app: ApplicationRecord; action: 'created' | 'updated' | 'mapped' }> {
  // Check if this exact package mapping already exists
  const existingMapping = db
    .prepare('SELECT app_id FROM package_mappings WHERE os = ? AND manager = ? AND package_id = ?')
    .get(candidate.os, candidate.source, candidate.packageId) as { app_id: number } | undefined;

  if (existingMapping) {
    db.prepare(
      `UPDATE package_mappings
       SET version = ?, manifest_url = ?, verified = 1, last_checked_at = datetime('now')
       WHERE app_id = ? AND os = ? AND manager = ?`,
    ).run(candidate.version, candidate.manifestUrl, existingMapping.app_id, candidate.os, candidate.source);

    const updated = getApplicationById(existingMapping.app_id)!;
    return { app: updated, action: 'updated' };
  }

  let matchedAppId = targetAppId ?? null;
  if (!matchedAppId) {
    // Deduplicate by normalized name, slug, or same publisher domain
    const allApps = listApplications();
    const candidateSlug = slugify(candidate.name);
    const candidateHost = extractHostname(candidate.websiteUrl);
    const match = allApps.find(
      (a) =>
        a.slug === candidateSlug ||
        a.name.toLowerCase() === candidate.name.toLowerCase() ||
        (candidateHost &&
          candidateHost.length > 4 &&
          !candidateHost.includes('github.com') &&
          !candidateHost.includes('flathub.org') &&
          !candidateHost.includes('brew.sh') &&
          extractHostname(a.websiteUrl) === candidateHost &&
          a.name.toLowerCase().includes(candidate.name.toLowerCase().split(' ')[0])),
    );
    if (match) matchedAppId = match.id;
  }

  const iconInfo = await discoverOfficialIcon({
    explicitIconUrl: candidate.iconUrl,
    flathubId: candidate.source === 'flatpak' ? candidate.packageId : null,
    websiteUrl: candidate.websiteUrl,
  });

  if (matchedAppId) {
    db.prepare(
      `INSERT INTO package_mappings (
        app_id, os, manager, package_id, source_repo, manifest_url, version, verified, last_checked_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
      ON CONFLICT(app_id, os, manager) DO UPDATE SET
        package_id = excluded.package_id,
        source_repo = excluded.source_repo,
        manifest_url = excluded.manifest_url,
        version = excluded.version,
        verified = 1,
        last_checked_at = datetime('now')`,
    ).run(
      matchedAppId,
      candidate.os,
      candidate.source,
      candidate.packageId,
      candidate.sourceRepo,
      candidate.manifestUrl,
      candidate.version,
    );

    const existingApp = getApplicationById(matchedAppId)!;
    if (!existingApp.iconUrl && iconInfo.iconUrl) {
      db.prepare(
        `UPDATE applications SET icon_url = ?, icon_source = ?, icon_license_note = ?, updated_at = datetime('now') WHERE id = ?`,
      ).run(iconInfo.iconUrl, iconInfo.iconSource, iconInfo.iconLicenseNote, matchedAppId);
    }
    return { app: getApplicationById(matchedAppId)!, action: 'mapped' };
  }

  // Create unique slug
  let slug = slugify(candidate.name);
  const slugConflict = db.prepare('SELECT id FROM applications WHERE slug = ?').get(slug);
  if (slugConflict) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  const res = db
    .prepare(
      `INSERT INTO applications (
        slug, name, publisher, summary, description, category, website_url, license,
        icon_url, icon_source, icon_license_note, featured, sponsored, verified
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1)`,
    )
    .run(
      slug,
      candidate.name,
      candidate.publisher,
      candidate.summary,
      candidate.description,
      candidate.category,
      candidate.websiteUrl,
      candidate.license,
      iconInfo.iconUrl,
      iconInfo.iconSource,
      iconInfo.iconLicenseNote,
    );

  const newAppId = Number(res.lastInsertRowid);
  db.prepare(
    `INSERT INTO package_mappings (
      app_id, os, manager, package_id, source_repo, manifest_url, version, verified, last_checked_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))`,
  ).run(
    newAppId,
    candidate.os,
    candidate.source,
    candidate.packageId,
    candidate.sourceRepo,
    candidate.manifestUrl,
    candidate.version,
  );

  recordImportRun({
    source: candidate.source,
    queryOrScope: candidate.packageId,
    importedCount: 1,
    updatedCount: 0,
    skippedCount: 0,
    status: 'success',
    summary: `Imported ${candidate.name} (${candidate.packageId}) from ${candidate.sourceRepo}.`,
  });

  return { app: getApplicationById(newAppId)!, action: 'created' };
}

// ============================================================================
// Verification & Upstream Icon / Version Sync
// ============================================================================
let verificationRunning = false;

export async function verifyAndRefreshCatalogue(limit = 30): Promise<{
  checked: number;
  updated: number;
  failed: number;
}> {
  if (verificationRunning) {
    return { checked: 0, updated: 0, failed: 0 };
  }
  verificationRunning = true;
  let checked = 0;
  let updated = 0;
  let failed = 0;

  try {
    const apps = listApplications().slice(0, limit);
    let brewIndex: BrewCaskItem[] | null = null;
    try {
      brewIndex = await getHomebrewCaskIndex();
    } catch {
      brewIndex = null;
    }

    for (const app of apps) {
      checked++;
      let appChanged = false;

      // Refresh Flathub mapping & official icon
      const flatpakMapping = app.mappings.find((m) => m.manager === 'flatpak');
      if (flatpakMapping) {
        try {
          const detail = await fetchJsonWithTimeout<FlathubAppStreamResponse>(
            `https://flathub.org/api/v2/appstream/${encodeURIComponent(flatpakMapping.packageId)}`,
            undefined,
            4500,
          );
          const version = detail.releases?.[0]?.version ?? null;
          db.prepare(
            `UPDATE package_mappings SET version = COALESCE(?, version), verified = 1, last_checked_at = datetime('now') WHERE id = ?`,
          ).run(version, flatpakMapping.id);
          if (!app.iconUrl && detail.icon && isSafePublicHttpUrl(detail.icon)) {
            db.prepare(
              `UPDATE applications SET icon_url = ?, icon_source = 'Flathub AppStream Metadata', icon_license_note = ?, updated_at = datetime('now') WHERE id = ?`,
            ).run(
              detail.icon,
              'Official application icon referenced from Flathub AppStream metadata; trademarks belong to respective publisher.',
              app.id,
            );
            appChanged = true;
          }
        } catch {
          failed++;
        }
      }

      // Refresh Homebrew Cask version
      const brewMapping = app.mappings.find((m) => m.manager === 'homebrew');
      if (brewMapping && brewIndex && !brewMapping.packageId.startsWith('formula:')) {
        const found = brewIndex.find((c) => c.token === brewMapping.packageId);
        if (found) {
          db.prepare(
            `UPDATE package_mappings SET version = ?, verified = 1, last_checked_at = datetime('now') WHERE id = ?`,
          ).run(found.version ?? null, brewMapping.id);
          appChanged = true;
        }
      }

      // If still missing icon, check publisher domain touch icon / favicon
      const refreshed = getApplicationById(app.id);
      if (refreshed && !refreshed.iconUrl) {
        const iconInfo = await discoverOfficialIcon({
          flathubId: flatpakMapping?.packageId ?? null,
          websiteUrl: app.websiteUrl,
        });
        if (iconInfo.iconUrl) {
          db.prepare(
            `UPDATE applications SET icon_url = ?, icon_source = ?, icon_license_note = ?, updated_at = datetime('now') WHERE id = ?`,
          ).run(iconInfo.iconUrl, iconInfo.iconSource, iconInfo.iconLicenseNote, app.id);
          appChanged = true;
        }
      }

      if (appChanged) updated++;
    }

    recordImportRun({
      source: 'verify_all',
      queryOrScope: `Catalogue verification (${checked} apps)`,
      importedCount: 0,
      updatedCount: updated,
      skippedCount: failed,
      status: failed > 0 && updated === 0 ? 'partial' : 'success',
      summary: `Verified ${checked} applications across upstream metadata; refreshed ${updated} records.`,
    });

    return { checked, updated, failed };
  } finally {
    verificationRunning = false;
  }
}
