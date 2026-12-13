import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Command, Copy, Download, Plus, RotateCcw, Search, Share2 } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import type {
  AppCategory,
  ApplicationRecord,
  CuratedCollection,
  OperatingSystem,
  SharedCollection,
} from './shared/types.ts';
import { buildInstallOneLiner } from './shared/commands.ts';
import { getFallbackCatalogue } from './shared/seedCatalogue.ts';
import { generateInstallScript } from './shared/scriptGenerator.ts';
import {
  decodeStaticKitToken,
  encodeStaticKitToken,
  isJsonResponse,
  triggerScriptBlobDownload,
} from './shared/browserHelpers.ts';
import { AppIcon } from './components/AppIcon.tsx';
import { AppDetailPage } from './components/AppDetailPage.tsx';
import { DownloadDialog } from './components/DownloadDialog.tsx';
import {
  AboutView,
  FeatureAppView,
  PrivacyPolicyView,
  StepsToDownloadView,
  SubmitAppView,
  SupportView,
  TeamView,
  TermsView,
} from './components/LegalAndInfoViews.tsx';

type RouteView =
  | 'home'
  | 'app'
  | 'about'
  | 'team'
  | 'steps'
  | 'support'
  | 'privacy'
  | 'terms'
  | 'feature'
  | 'submit';

const SECTION_ORDER: AppCategory[] = [
  'AI',
  'Productivity',
  'Developer Tools',
  'Gaming',
  'Browsers',
  'Media & Design',
  'Communication',
  'Security & Privacy',
];

const CATEGORY_CHIPS: Array<{ id: 'All' | AppCategory; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'AI', label: 'AI' },
  { id: 'Productivity', label: 'Productivity' },
  { id: 'Developer Tools', label: 'Dev' },
  { id: 'Gaming', label: 'Gaming' },
  { id: 'Browsers', label: 'Browsers' },
  { id: 'Media & Design', label: 'Media' },
  { id: 'Communication', label: 'Chat' },
  { id: 'Security & Privacy', label: 'Security' },
];

const OS_OPTIONS: Array<{
  id: OperatingSystem;
  label: string;
  manager: string;
  filename: string;
}> = [
  { id: 'windows', label: 'Windows', manager: 'WinGet', filename: 'loadout.ps1' },
  { id: 'macos', label: 'macOS', manager: 'Homebrew', filename: 'loadout-macos.sh' },
  { id: 'linux', label: 'Linux', manager: 'Flatpak', filename: 'loadout-linux.sh' },
];

const STORAGE_KIT_KEY = 'loadout_selected_ids_v1';
const STORAGE_OS_KEY = 'loadout_selected_os_v1';

function detectInitialOs(): OperatingSystem {
  if (typeof window === 'undefined') return 'windows';
  const saved = window.localStorage.getItem(STORAGE_OS_KEY);
  if (saved === 'windows' || saved === 'macos' || saved === 'linux') return saved;
  const ua = window.navigator.userAgent.toLowerCase();
  if (ua.includes('mac os')) return 'macos';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

function parseRouteFromPath(pathname: string): {
  view: RouteView;
  sharedSlug: string | null;
  appSlug: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/c/')) {
    return { view: 'home', sharedSlug: clean.slice(3), appSlug: null };
  }
  if (clean.startsWith('/app/')) {
    return { view: 'app', sharedSlug: null, appSlug: decodeURIComponent(clean.slice(5)) };
  }
  switch (clean) {
    case '/about':
      return { view: 'about', sharedSlug: null, appSlug: null };
    case '/team':
      return { view: 'team', sharedSlug: null, appSlug: null };
    case '/steps':
    case '/how-to-download':
      return { view: 'steps', sharedSlug: null, appSlug: null };
    case '/support':
      return { view: 'support', sharedSlug: null, appSlug: null };
    case '/privacy':
      return { view: 'privacy', sharedSlug: null, appSlug: null };
    case '/terms':
      return { view: 'terms', sharedSlug: null, appSlug: null };
    case '/feature':
    case '/advertise':
      return { view: 'feature', sharedSlug: null, appSlug: null };
    case '/submit':
      return { view: 'submit', sharedSlug: null, appSlug: null };
    default:
      return { view: 'home', sharedSlug: null, appSlug: null };
  }
}

function LoadoutLogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="1.5" y="1.5" width="25" height="25" rx="6.5" fill="#f2b632" stroke="#1d1a16" strokeWidth="2" />
      <path d="M8.5 9.5H19.5" stroke="#1d1a16" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M8.5 14H14.5" stroke="#1d1a16" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M9 18.8L12.2 21.5L19.5 13.5"
        stroke="#d93a1f"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DietCokeIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="5" y="3" width="10" height="14" rx="2" fill="#f6efe2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M5 7H15" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 11.2H12.5" stroke="#d93a1f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const initialRoute = useMemo(() => parseRouteFromPath(window.location.pathname), []);

  const [view, setView] = useState<RouteView>(initialRoute.view);
  const [activeAppSlug, setActiveAppSlug] = useState<string | null>(initialRoute.appSlug);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [curatedCollections, setCuratedCollections] = useState<CuratedCollection[]>([]);
  const [serverBacked, setServerBacked] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeOs, setActiveOs] = useState<OperatingSystem>(detectInitialOs);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | AppCategory>('All');
  const [sortBy, setSortBy] = useState<'az' | 'pub' | 'featured'>('az');
  const [onlyAvailableOnOs, setOnlyAvailableOnOs] = useState(false);

  const [selectedIds, setSelectedIds] = useState<number[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KIT_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed)
        ? parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0)
        : [];
    } catch {
      return [];
    }
  });

  const [kitTitle, setKitTitle] = useState('My Loadout');
  const [shareSlug, setShareSlug] = useState<string | null>(initialRoute.sharedSlug);
  const [loadedSharedBanner, setLoadedSharedBanner] = useState<SharedCollection | null>(null);
  const [sharedError, setSharedError] = useState<string | null>(null);
  const [loadedStarterSlug, setLoadedStarterSlug] = useState<string | null>(null);

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
  const [activeDownloadUrl, setActiveDownloadUrl] = useState('');
  const [receiptMsg, setReceiptMsg] = useState<string | null>(null);
  const [copiedOneLiner, setCopiedOneLiner] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const navigate = useCallback((nextView: RouteView, path: string, nextAppSlug: string | null = null) => {
    window.history.pushState({}, '', path);
    setView(nextView);
    setActiveAppSlug(nextAppSlug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Browser back/forward + legacy hash routing support
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'about') setView('about');
      else if (hash === 'team') setView('team');
      else if (hash === 'steps') setView('steps');
      else if (hash === 'support') setView('support');
      else if (hash === 'privacy') setView('privacy');
      else if (hash === 'terms') setView('terms');
      else if (hash === 'feature' || hash === 'advertise') setView('feature');
      else if (hash === 'submit') setView('submit');
    };
    syncFromHash();

    const onPopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      setView(parsed.view);
      setShareSlug(parsed.sharedSlug);
      setActiveAppSlug(parsed.appSlug);
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  // Cmd/Ctrl + K focus search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (view !== 'home') {
          navigate('home', '/');
        }
        setTimeout(() => searchInputRef.current?.focus(), 40);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view, navigate]);

  const loadCatalogue = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [appsRes, colRes] = await Promise.all([
        fetch('/api/applications'),
        fetch('/api/collections/curated'),
      ]);
      if (!isJsonResponse(appsRes) || !isJsonResponse(colRes)) {
        throw new Error('Static fallback');
      }
      const appsJson = (await appsRes.json()) as { applications: ApplicationRecord[] };
      const colJson = (await colRes.json()) as { collections: CuratedCollection[] };
      setApplications(appsJson.applications);
      setCuratedCollections(colJson.collections);
      setServerBacked(true);
    } catch {
      const fallback = getFallbackCatalogue();
      setApplications(fallback.applications);
      setCuratedCollections(fallback.collections);
      setServerBacked(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCatalogue();
  }, [loadCatalogue]);

  // Load shared collection from ?kit=... static URL or /c/:slug API
  useEffect(() => {
    const kitParam = new URLSearchParams(window.location.search).get('kit');
    if (kitParam) {
      const decoded = decodeStaticKitToken(kitParam);
      if (decoded) {
        setSelectedIds(decoded.appIds);
        setActiveOs(decoded.os);
        setKitTitle(decoded.title);
        setLoadedSharedBanner({
          slug: 'shared',
          title: decoded.title,
          os: decoded.os,
          appIds: decoded.appIds,
          apps: [],
          viewCount: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
        return;
      }
    }

    if (!initialRoute.sharedSlug) return;
    fetch(`/api/collections/share/${encodeURIComponent(initialRoute.sharedSlug)}`)
      .then(async (res) => {
        if (!isJsonResponse(res)) throw new Error('This shared loadout link could not be found.');
        return (await res.json()) as { collection: SharedCollection };
      })
      .then((data) => {
        setLoadedSharedBanner(data.collection);
        setSelectedIds(data.collection.appIds);
        setActiveOs(data.collection.os);
        setKitTitle(data.collection.title);
      })
      .catch((err: unknown) => {
        setSharedError(err instanceof Error ? err.message : 'Shared loadout not found.');
      });
  }, [initialRoute.sharedSlug]);

  // Persist draft selection in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KIT_KEY, JSON.stringify(selectedIds));
      window.localStorage.setItem(STORAGE_OS_KEY, activeOs);
    } catch {
      // ignore storage quota errors
    }
  }, [selectedIds, activeOs]);

  const appMap = useMemo(() => new Map(applications.map((a) => [a.id, a])), [applications]);

  const activeDetailApp = useMemo(
    () => (activeAppSlug ? applications.find((a) => a.slug === activeAppSlug) ?? null : null),
    [applications, activeAppSlug],
  );

  const selectedApps = useMemo(
    () =>
      selectedIds
        .map((id) => appMap.get(id))
        .filter((app): app is ApplicationRecord => Boolean(app)),
    [selectedIds, appMap],
  );

  const compatibleSelectedApps = useMemo(
    () => selectedApps.filter((a) => a.mappings.some((m) => m.os === activeOs)),
    [selectedApps, activeOs],
  );

  const installCommand = useMemo(
    () => buildInstallOneLiner(selectedApps, activeOs),
    [selectedApps, activeOs],
  );

  const filteredApps = useMemo(() => {
    let list = [...applications];
    if (onlyAvailableOnOs) {
      list = list.filter((a) => a.mappings.some((m) => m.os === activeOs));
    }
    if (selectedCategory !== 'All') {
      list = list.filter((a) => a.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.publisher.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          a.mappings.some((m) => m.packageId.toLowerCase().includes(q)),
      );
    }

    if (sortBy === 'pub') {
      list.sort((a, b) => a.publisher.localeCompare(b.publisher) || a.name.localeCompare(b.name));
    } else if (sortBy === 'featured') {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [applications, onlyAvailableOnOs, activeOs, selectedCategory, searchQuery, sortBy]);

  // Group filtered apps into ordered category sections
  const sections = useMemo(() => {
    const grouped = new Map<AppCategory, ApplicationRecord[]>();
    for (const cat of SECTION_ORDER) {
      grouped.set(cat, []);
    }
    for (const app of filteredApps) {
      const bucket = grouped.get(app.category);
      if (bucket) {
        bucket.push(app);
      } else {
        grouped.set(app.category, [app]);
      }
    }
    return SECTION_ORDER.map((category) => ({
      category,
      apps: grouped.get(category) ?? [],
    })).filter((s) => s.apps.length > 0);
  }, [filteredApps]);

  const activeOsInfo = OS_OPTIONS.find((o) => o.id === activeOs) ?? OS_OPTIONS[0];

  const toggleAppSelection = (appId: number) => {
    setSelectedIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId],
    );
    setShareSlug(null);
    setReceiptMsg(null);
  };

  const handleLoadStarter = (col: CuratedCollection) => {
    setSelectedIds((prev) => Array.from(new Set([...prev, ...col.appIds])));
    setKitTitle(col.title);
    setShareSlug(null);
    setLoadedStarterSlug(col.slug);
    setReceiptMsg(`Added "${col.title}" to your loadout.`);
    setTimeout(() => setLoadedStarterSlug(null), 1800);
  };

  const handleQuickShare = async () => {
    if (selectedApps.length === 0) return;

    const fallbackStaticShare = async () => {
      const token = encodeStaticKitToken({
        os: activeOs,
        title: kitTitle.trim() || 'Shared Loadout',
        appIds: selectedApps.map((a) => a.id),
      });
      const shareUrl = `${window.location.origin}/?kit=${token}`;
      window.history.replaceState({}, '', `/?kit=${token}`);
      await navigator.clipboard?.writeText(shareUrl).catch(() => {});
      setReceiptMsg('Share link copied to clipboard.');
    };

    if (!serverBacked) {
      await fallbackStaticShare();
      return;
    }

    setReceiptMsg('Saving share link...');
    try {
      const res = await fetch('/api/collections/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: kitTitle.trim() || 'Shared Loadout',
          os: activeOs,
          appIds: selectedApps.map((a) => a.id),
        }),
      });
      if (!isJsonResponse(res)) {
        await fallbackStaticShare();
        return;
      }
      const data = (await res.json()) as { collection?: SharedCollection; error?: string };
      if (data.collection) {
        setShareSlug(data.collection.slug);
        const shareUrl = `${window.location.origin}/c/${data.collection.slug}`;
        window.history.replaceState({}, '', `/c/${data.collection.slug}`);
        await navigator.clipboard?.writeText(shareUrl).catch(() => {});
        setReceiptMsg(`Share link copied: /c/${data.collection.slug}`);
      } else {
        await fallbackStaticShare();
      }
    } catch {
      await fallbackStaticShare();
    }
  };

  const handleCopyCommand = async () => {
    if (!installCommand) {
      setReceiptMsg(`None of your picked apps have a ${activeOsInfo.manager} package ID.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopiedOneLiner(true);
      setReceiptMsg(`Copied ${activeOsInfo.manager} command for ${compatibleSelectedApps.length} app(s).`);
      setTimeout(() => setCopiedOneLiner(false), 1800);
    } catch {
      setReceiptMsg('Clipboard blocked — click Download script to copy from dialog.');
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleMakeLoadout = () => {
    if (selectedApps.length === 0) return;
    if (compatibleSelectedApps.length === 0) {
      setReceiptMsg(`None of your picked apps have a ${activeOsInfo.manager} package ID yet.`);
      return;
    }

    if (!serverBacked) {
      const result = generateInstallScript(selectedApps, activeOs);
      triggerScriptBlobDownload(result);
      setActiveDownloadUrl('');
      setDownloadDialogOpen(true);
      setReceiptMsg(null);
      return;
    }

    const params = new URLSearchParams({
      os: activeOs,
      ids: selectedApps.map((a) => a.id).join(','),
    });
    if (shareSlug) {
      params.set('share', shareSlug);
    }

    const downloadUrl = `/api/scripts/download?${params.toString()}`;
    setActiveDownloadUrl(downloadUrl);
    triggerDownload(downloadUrl, activeOsInfo.filename);
    setDownloadDialogOpen(true);
    setReceiptMsg(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      {/* Header with light straight divider line */}
      <header className="border-b border-[color-mix(in_srgb,var(--ink)_18%,transparent)]">
        <div className="max-w-[1120px] mx-auto px-[18px] h-[64px] flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('home', '/');
            }}
            aria-label="Loadout home"
            className="inline-flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.5px] no-underline whitespace-nowrap shrink-0"
          >
            <LoadoutLogoMark size={26} />
            <span>
              load<b className="text-[var(--pop)]">out</b>
            </span>
          </a>

          <nav className="flex items-center gap-4 sm:gap-5 text-[14px] overflow-x-auto py-1">
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('about', '/about');
              }}
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
                view === 'about' ? 'underline font-bold' : ''
              }`}
            >
              About
            </a>
            <a
              href="/team"
              onClick={(e) => {
                e.preventDefault();
                navigate('team', '/team');
              }}
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
                view === 'team' ? 'underline font-bold' : ''
              }`}
            >
              Team
            </a>
            <a
              href="/steps"
              onClick={(e) => {
                e.preventDefault();
                navigate('steps', '/steps');
              }}
              className={`hover:underline underline-offset-4 whitespace-nowrap shrink-0 ${
                view === 'steps' ? 'underline font-bold' : ''
              }`}
            >
              Steps to download
            </a>
            <a
              href="/support"
              onClick={(e) => {
                e.preventDefault();
                navigate('support', '/support');
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[var(--ink)] px-3.5 py-1.5 text-[13px] font-bold no-underline whitespace-nowrap shrink-0 transition-colors ${
                view === 'support'
                  ? 'bg-[var(--sun)] text-[#1d1a16]'
                  : 'bg-[var(--card)] text-[var(--ink)] hover:bg-white hover:text-[#1d1a16]'
              }`}
            >
              <DietCokeIcon />
              Buy us a Diet Coke
            </a>
          </nav>
        </div>
      </header>

      {/* Compact full-width-with-margin bar right below header */}
      {view !== 'feature' && view !== 'submit' && (
        <div className="max-w-[1120px] w-full mx-auto px-[18px] mt-3">
          <div className="bg-[var(--card)] border-[1.5px] border-[color-mix(in_srgb,var(--ink)_35%,transparent)] rounded-[8px] px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-[6px] bg-white border-[1.5px] border-[var(--ink)] text-[#1d1a16] grid place-items-center shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </span>
              <p className="m-0 text-[var(--ink)]">
                <span className="font-bold">Feature your own app at the top of Loadout.</span>{' '}
                <span className="text-[var(--mut)]">
                  Put your software in front of builders setting up new machines.
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('feature', '/feature')}
              className="px-3.5 py-1 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--sun)] text-[#1d1a16] text-xs font-extrabold cursor-pointer hover:brightness-95 transition shrink-0"
            >
              Click here
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1120px] w-full mx-auto px-[18px]">
        {view === 'privacy' && <PrivacyPolicyView onBack={() => navigate('home', '/')} />}
        {view === 'terms' && <TermsView onBack={() => navigate('home', '/')} />}
        {view === 'about' && <AboutView onBack={() => navigate('home', '/')} />}
        {view === 'team' && <TeamView onBack={() => navigate('home', '/')} />}
        {view === 'steps' && (
          <StepsToDownloadView
            onBack={() => navigate('home', '/')}
            onTryVlcExample={(os) => {
              const vlc = applications.find((a) => a.slug === 'vlc');
              setActiveOs(os);
              if (vlc) {
                setSelectedIds((prev) => (prev.includes(vlc.id) ? prev : [...prev, vlc.id]));
              }
              navigate('home', '/');
            }}
          />
        )}
        {view === 'support' && <SupportView onBack={() => navigate('home', '/')} />}
        {view === 'feature' && (
          <FeatureAppView
            onBack={() => navigate('home', '/')}
            onOpenSubmitFreeApp={() => navigate('submit', '/submit')}
          />
        )}
        {view === 'submit' && <SubmitAppView onBack={() => navigate('home', '/')} />}
        {view === 'app' && (
          <AppDetailPage
            app={activeDetailApp}
            loading={loading}
            activeOs={activeOs}
            isSelected={activeDetailApp ? selectedIds.includes(activeDetailApp.id) : false}
            serverBacked={serverBacked}
            onBack={() => navigate('home', '/')}
            onToggleSelect={toggleAppSelection}
          />
        )}

        {view === 'home' && (
          <>
            {/* Shared Loadout Notice */}
            {loadedSharedBanner && (
              <div className="mt-2 p-3 border-2 border-[var(--ink)] bg-[var(--card)] rounded-[6px] loadout-shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <strong>Shared loadout loaded:</strong> {loadedSharedBanner.title} ·{' '}
                  <span className="tabular-nums">{selectedIds.length} apps</span> ·{' '}
                  <span className="capitalize">{loadedSharedBanner.os}</span>. Add or remove apps
                  below before downloading.
                </div>
                <button
                  type="button"
                  onClick={() => setLoadedSharedBanner(null)}
                  className="font-bold underline cursor-pointer bg-transparent border-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {sharedError && (
              <div className="mt-2 p-3 border-2 border-[var(--pop)] bg-[var(--card)] rounded-[6px] flex items-center justify-between text-xs text-[var(--pop)] font-semibold">
                <span>{sharedError}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSharedError(null);
                    navigate('home', '/');
                  }}
                  className="underline cursor-pointer bg-transparent border-0"
                >
                  Reset URL
                </button>
              </div>
            )}

            {/* Hero */}
            <section className="pt-[26px] pb-[18px]">
              <h1 className="text-[clamp(34px,6vw,58px)] leading-none m-0 mb-[10px] tracking-[-1.5px] font-extrabold">
                Pick your apps.
                <br />
                Get{' '}
                <em className="not-italic bg-[var(--sun)] text-[#1d1a16] px-[0.14em] rounded-[4px]">
                  one script.
                </em>
              </h1>
              <p className="text-[var(--mut)] max-w-[52ch] m-0">
                Search, tick what you want, and copy a command or download a single install script.
                Your system&apos;s own {activeOsInfo.manager} does the installing — nothing is
                downloaded from us.
              </p>
            </section>

            {/* 2-Column Workspace: Sectioned Catalogue + Sticky Receipt */}
            <div className="grid grid-cols-1 min-[821px]:grid-cols-[1fr_336px] gap-8 items-start">
              {/* Left Column */}
              <div>
                {/* Search Input */}
                <label className="flex items-center gap-2.5 border-2 border-[var(--ink)] bg-[var(--card)] rounded-[8px] loadout-shadow px-3 focus-within:outline-3 focus-within:outline-[var(--pop)] focus-within:outline-offset-2">
                  <Search className="w-5 h-5 text-[var(--mut)] shrink-0" aria-hidden="true" />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search apps, e.g. “vlc”, “steam”, “code”…"
                    aria-label="Search applications"
                    autoComplete="off"
                    className="flex-1 border-0 bg-transparent h-[50px] text-[18px] outline-0 min-w-0"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="text-xs font-bold underline cursor-pointer bg-transparent border-0 text-[var(--mut)]"
                    >
                      Clear
                    </button>
                  ) : (
                    <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] mono text-[var(--mut)] border border-[var(--ink)] rounded-[4px] pointer-events-none">
                      <Command className="w-2.5 h-2.5" />K
                    </kbd>
                  )}
                </label>

                {/* Category Filter Chips */}
                <div className="flex flex-wrap gap-2 items-center mt-4 mb-2" role="group" aria-label="Categories">
                  {CATEGORY_CHIPS.map((chip) => {
                    const active = selectedCategory === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedCategory(chip.id)}
                        className={`border-[1.5px] border-[var(--ink)] rounded-full px-3 py-[3px] text-[14px] cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--ink)] text-[var(--bg)] font-bold'
                            : 'bg-transparent text-[var(--ink)] hover:bg-white hover:text-[#1d1a16]'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Starter Loadouts */}
                {curatedCollections.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 my-2.5 text-xs">
                    <span className="text-[var(--mut)] font-semibold mr-1">Starter kits:</span>
                    {curatedCollections.map((col) => {
                      const isLoaded = loadedStarterSlug === col.slug;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => handleLoadStarter(col)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border-[1.5px] border-[var(--ink)] cursor-pointer transition-colors ${
                            isLoaded
                              ? 'bg-[var(--ok)] text-white border-[var(--ok)] font-bold'
                              : 'bg-[var(--card)] text-[var(--ink)] hover:bg-white hover:text-[#1d1a16]'
                          }`}
                          title={col.description}
                        >
                          {isLoaded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          {col.title}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Count + OS Filter + Sort Bar */}
                <div className="flex flex-wrap items-center gap-3 mt-2 mb-5 text-[12px] text-[var(--mut)]">
                  <span aria-live="polite" className="tabular-nums">
                    {filteredApps.length} app{filteredApps.length === 1 ? '' : 's'}
                    {selectedCategory === 'All' && sections.length > 0
                      ? ` across ${sections.length} sections`
                      : ''}
                  </span>

                  <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyAvailableOnOs}
                      onChange={(e) => setOnlyAvailableOnOs(e.target.checked)}
                      className="accent-[var(--ink)]"
                    />
                    <span>{activeOsInfo.label} only</span>
                  </label>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'az' | 'pub' | 'featured')}
                    aria-label="Sort applications"
                    className="ml-auto bg-[var(--card)] border-[1.5px] border-[var(--ink)] rounded-[6px] px-2 py-1 text-[13px] text-[var(--ink)]"
                  >
                    <option value="az">Name A–Z</option>
                    <option value="pub">Publisher</option>
                    <option value="featured">Featured first</option>
                  </select>
                </div>

                {/* Loading / Error / Empty / Sectioned Clean Spread Cards */}
                {loading ? (
                  <div className="grid grid-cols-1 min-[821px]:grid-cols-2 gap-3.5 pt-2">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <div key={idx} className="h-[68px] rounded-[12px] bg-[var(--card)] opacity-60 animate-pulse" />
                    ))}
                  </div>
                ) : loadError ? (
                  <div className="p-6 bg-[var(--card)] border-2 border-[var(--pop)] rounded-[8px] space-y-3">
                    <p className="text-sm font-bold text-[var(--pop)]">{loadError}</p>
                    <button
                      type="button"
                      onClick={loadCatalogue}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--sun)] text-[#1d1a16] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retry loading
                    </button>
                  </div>
                ) : sections.length === 0 ? (
                  <div className="py-10 px-2 border-t-2 border-[var(--ink)] text-[var(--mut)] space-y-3">
                    <p className="m-0">
                      Nothing matches &ldquo;{searchQuery}&rdquo;. Try a shorter word, reset filters,
                      or{' '}
                      <button
                        type="button"
                        onClick={() => navigate('submit', '/submit')}
                        className="underline font-bold text-[var(--ink)] bg-transparent border-0 p-0 cursor-pointer"
                      >
                        suggest the app
                      </button>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                        setOnlyAvailableOnOs(false);
                      }}
                      className="px-3 py-1.5 text-xs font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] text-[var(--ink)] cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-9">
                    {sections.map(({ category, apps }) => (
                      <section key={category} aria-labelledby={`sec-${category}`}>
                        <div className="flex items-baseline justify-between gap-3 pb-2 mb-3.5 border-b-2 border-[var(--ink)]">
                          <h2
                            id={`sec-${category}`}
                            className="text-[20px] font-extrabold tracking-tight m-0"
                          >
                            {category}
                          </h2>
                          <span className="mono text-xs text-[var(--mut)] tabular-nums">
                            {apps.length} {apps.length === 1 ? 'app' : 'apps'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {apps.map((app) => {
                            const isSelected = selectedIds.includes(app.id);

                            return (
                              <div
                                key={app.id}
                                className={`loadout-card flex items-center gap-3.5 px-3.5 py-3 ${
                                  isSelected ? 'loadout-card-on' : ''
                                }`}
                              >
                                <AppIcon
                                  name={app.name}
                                  idSeed={app.slug}
                                  iconUrl={app.iconUrl}
                                  size="md"
                                />

                                <div className="flex-1 min-w-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate('app', `/app/${encodeURIComponent(app.slug)}`, app.slug)
                                    }
                                    className="block w-full text-left font-bold text-[15px] leading-snug truncate bg-transparent border-0 p-0 cursor-pointer hover:underline"
                                  >
                                    {app.name}
                                  </button>
                                  {app.sponsored && (
                                    <span className="block text-[11px] font-bold text-[var(--pop)] mt-0.5">
                                      Sponsored
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate('app', `/app/${encodeURIComponent(app.slug)}`, app.slug)
                                    }
                                    aria-label={`About ${app.name}`}
                                    title={`About ${app.name}`}
                                    className="w-8 h-8 rounded-full border border-transparent hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)] grid place-items-center cursor-pointer bg-transparent loadout-card-mut hover:text-[var(--ink)] transition-colors"
                                  >
                                    <ArrowUpRight className="w-4 h-4" />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => toggleAppSelection(app.id)}
                                    aria-pressed={isSelected}
                                    aria-label={`${isSelected ? 'Remove' : 'Add'} ${app.name}`}
                                    className={`w-9 h-9 rounded-full border-2 text-[20px] leading-none grid place-items-center cursor-pointer transition-transform active:scale-90 ${
                                      isSelected
                                        ? 'bg-[var(--ok)] border-[var(--ok)] text-white'
                                        : 'bg-[var(--card)] border-[var(--ink)] text-[var(--ink)]'
                                    }`}
                                  >
                                    {isSelected ? '✓' : '+'}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Sticky Receipt (Desktop) / Bottom Sheet (Mobile <=820px) */}
              <aside
                aria-label="Your selection"
                className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[8px] p-4 loadout-receipt-shadow max-[820px]:fixed max-[820px]:left-0 max-[820px]:right-0 max-[820px]:bottom-0 max-[820px]:z-20 max-[820px]:rounded-t-[12px] max-[820px]:rounded-b-none max-[820px]:px-4 max-[820px]:py-3 min-[821px]:sticky min-[821px]:top-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="m-0 text-[20px] font-extrabold tracking-tight">Your loadout</h2>
                  <span className="mono text-[18px] font-bold tabular-nums">
                    {selectedApps.length}
                  </span>
                </div>

                <div className="min-[821px]:hidden flex items-center justify-between mt-1 mb-1">
                  <button
                    type="button"
                    aria-expanded={mobileSheetOpen}
                    onClick={() => setMobileSheetOpen((v) => !v)}
                    className="text-xs font-bold underline bg-transparent border-0 p-0 cursor-pointer"
                  >
                    {mobileSheetOpen ? 'Hide list' : 'Show list'}
                  </button>
                  {selectedApps.length > 0 && (
                    <span className="text-xs text-[var(--mut)]">
                      {activeOsInfo.label} · {activeOsInfo.manager}
                    </span>
                  )}
                </div>

                <div className={`${mobileSheetOpen ? 'block' : 'hidden'} min-[821px]:block`}>
                  <ul
                    aria-label="Selected apps"
                    className="list-none my-[10px] py-[10px] px-0 border-y-2 border-dashed border-[var(--mut)] max-h-[30vh] overflow-auto text-[14px] space-y-1.5"
                  >
                    {selectedApps.length === 0 ? (
                      <li className="text-[var(--mut)]">Empty for now. Tap + on any app.</li>
                    ) : (
                      selectedApps.map((app) => {
                        const supported = app.mappings.some((m) => m.os === activeOs);
                        return (
                          <li key={app.id} className="flex items-center justify-between gap-2 py-0.5">
                            <span className="truncate">
                              {app.name}
                              {!supported && (
                                <span className="text-[11px] text-[var(--pop)] ml-1">
                                  (no {activeOsInfo.label})
                                </span>
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAppSelection(app.id)}
                              aria-label={`Remove ${app.name}`}
                              className="border-0 bg-transparent cursor-pointer text-[var(--pop)] font-bold px-1 shrink-0"
                            >
                              ✕
                            </button>
                          </li>
                        );
                      })
                    )}
                  </ul>

                  {selectedApps.length > 0 && (
                    <div className="flex items-center justify-between gap-2 mb-3 text-xs">
                      <button
                        type="button"
                        onClick={handleQuickShare}
                        className="inline-flex items-center gap-1 font-bold underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Copy share link
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIds([]);
                          setShareSlug(null);
                          setReceiptMsg(null);
                        }}
                        className="font-semibold text-[var(--mut)] hover:text-[var(--ink)] underline bg-transparent border-0 p-0 cursor-pointer"
                      >
                        Clear all
                      </button>
                    </div>
                  )}

                  {/* OS Selector */}
                  <div className="flex gap-1.5 mb-3" role="group" aria-label="Operating system">
                    {OS_OPTIONS.map((os) => {
                      const active = activeOs === os.id;
                      return (
                        <button
                          key={os.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setActiveOs(os.id);
                            setReceiptMsg(null);
                          }}
                          className={`flex-1 border-[1.5px] border-[var(--ink)] rounded-[6px] py-[5px] px-1 text-[13px] cursor-pointer leading-tight ${
                            active
                              ? 'bg-[var(--ink)] text-[var(--bg)] font-bold'
                              : 'bg-transparent text-[var(--ink)]'
                          }`}
                        >
                          {os.label}
                          <br />
                          <small className="text-[11px] opacity-85">{os.manager}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Both Download AND Copy Command buttons after selecting apps */}
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={selectedApps.length === 0}
                    onClick={handleMakeLoadout}
                    className="w-full inline-flex items-center justify-center gap-2 border-2 border-[var(--ink)] bg-[var(--pop)] text-white font-extrabold text-[17px] py-2.5 px-3 rounded-[6px] cursor-pointer loadout-shadow-sm transition-transform active:translate-x-[2px] active:translate-y-[2px] disabled:bg-[var(--mut)] disabled:shadow-none disabled:cursor-not-allowed"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    {selectedApps.length > 0
                      ? `Download script (${compatibleSelectedApps.length})`
                      : 'Pick at least one app'}
                  </button>

                  {selectedApps.length > 0 && (
                    <button
                      type="button"
                      disabled={!installCommand}
                      onClick={handleCopyCommand}
                      className="w-full inline-flex items-center justify-center gap-2 border-2 border-[var(--ink)] bg-[var(--sun)] text-[#1d1a16] font-extrabold text-[14px] py-2 px-3 rounded-[6px] cursor-pointer transition-transform active:translate-x-[1px] active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {copiedOneLiner ? (
                        <>
                          <Check className="w-4 h-4 text-[var(--ok)]" />
                          Copied install command
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy install command
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p
                  className={`text-[12px] text-[var(--mut)] mt-2 mb-0 ${
                    mobileSheetOpen ? 'block' : 'hidden'
                  } min-[821px]:block`}
                >
                  {receiptMsg ? (
                    <span className="font-semibold text-[var(--ok)]">{receiptMsg}</span>
                  ) : (
                    <>
                      Downloads {activeOsInfo.filename} or copies {activeOsInfo.manager} command.
                    </>
                  )}
                </p>
              </aside>
            </div>
          </>
        )}
      </main>

      {/* Buy us a Diet Coke strip directly above footer */}
      <section aria-label="Support Loadout" className="max-w-[1120px] w-full mx-auto px-[18px] mt-14 mb-6">
        <div className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] px-5 py-4 loadout-shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm">
            <strong className="font-extrabold">Saved time setting up your computer?</strong>{' '}
            <span className="text-[var(--mut)]">
              Loadout stays free and tracker-free thanks to community support.
            </span>
          </div>
          <a
            href="/support"
            onClick={(e) => {
              e.preventDefault();
              navigate('support', '/support');
            }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--ink)] bg-[var(--sun)] text-[#1d1a16] px-4 py-2 text-sm font-extrabold no-underline cursor-pointer hover:brightness-95 transition shrink-0"
          >
            <DietCokeIcon />
            Buy us a Diet Coke
          </a>
        </div>
      </section>

      {/* Taller Footer: Logo + Name + Short Description on left, all options on right */}
      <footer className="border-t-2 border-[var(--ink)] bg-[var(--card)] py-10 min-[821px]:py-12 max-[820px]:pb-28 text-[14px]">
        <div className="max-w-[1120px] mx-auto px-[18px] flex flex-col md:flex-row md:items-start justify-between gap-8">
          <div className="max-w-[360px] space-y-2.5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('home', '/');
              }}
              className="inline-flex items-center gap-2.5 text-[22px] font-extrabold tracking-[-0.5px] no-underline"
            >
              <LoadoutLogoMark size={30} />
              <span>
                load<b className="text-[var(--pop)]">out</b>
              </span>
            </a>
            <p className="text-[13px] leading-relaxed text-[var(--mut)] m-0">
              Pick the desktop apps you want and get one readable install script for WinGet,
              Homebrew, or Flatpak. No accounts, no bundled installers.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-3 font-medium"
          >
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigate('about', '/about');
              }}
              className="hover:underline"
            >
              About
            </a>
            <a
              href="/team"
              onClick={(e) => {
                e.preventDefault();
                navigate('team', '/team');
              }}
              className="hover:underline"
            >
              Team
            </a>
            <a
              href="/steps"
              onClick={(e) => {
                e.preventDefault();
                navigate('steps', '/steps');
              }}
              className="hover:underline"
            >
              Steps to download
            </a>
            <a
              href="/feature"
              onClick={(e) => {
                e.preventDefault();
                navigate('feature', '/feature');
              }}
              className="hover:underline"
            >
              Feature your app
            </a>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigate('privacy', '/privacy');
              }}
              className="hover:underline"
            >
              Privacy
            </a>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigate('terms', '/terms');
              }}
              className="hover:underline"
            >
              Terms
            </a>
            <a
              href="/support"
              onClick={(e) => {
                e.preventDefault();
                navigate('support', '/support');
              }}
              className="hover:underline"
            >
              Buy us a Diet Coke
            </a>
          </nav>
        </div>
      </footer>

      {/* Clean Download Confirmation & Command Dialog */}
      <DownloadDialog
        open={downloadDialogOpen}
        activeOs={activeOs}
        selectedApps={selectedApps}
        kitTitle={kitTitle}
        shareSlug={shareSlug}
        downloadUrl={activeDownloadUrl}
        serverBacked={serverBacked}
        onClose={() => setDownloadDialogOpen(false)}
        onShareCreated={(slug) => {
          setShareSlug(slug);
          window.history.replaceState({}, '', `/c/${slug}`);
        }}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
