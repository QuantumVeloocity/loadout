import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  Mail,
  Sparkles,
  Terminal,
} from 'lucide-react';
import QRCode from 'qrcode';
import type { AppCategory, OperatingSystem } from '../shared/types.ts';

const CATEGORIES: AppCategory[] = [
  'AI',
  'Productivity',
  'Developer Tools',
  'Gaming',
  'Browsers',
  'Media & Design',
  'Communication',
  'Security & Privacy',
];

const MAINTAINER_NAME = 'Aditya Shaurya';
const MAINTAINER_EMAIL = 'aditya.exec0@gmail.com';
const MAINTAINER_WEBSITE = 'https://adityafr.vercel.app';
const MAINTAINER_UPI = '7079762521@fam';

function PageShell({
  title,
  subtitle,
  onBack,
  maxWidthClass = 'max-w-[68ch]',
  children,
}: {
  title: string;
  subtitle?: string;
  onBack: () => void;
  maxWidthClass?: string;
  children: ReactNode;
}) {
  return (
    <div className={`${maxWidthClass} py-7 pb-14`}>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-2 mb-4 cursor-pointer bg-transparent border-0 p-0"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Loadout
      </button>
      <h1 className="text-[clamp(32px,5vw,44px)] font-extrabold tracking-tight leading-none mb-2">
        {title}
      </h1>
      {subtitle && <p className="text-sm text-[var(--mut)] mb-6">{subtitle}</p>}
      <div className="space-y-5 text-[15px] leading-relaxed text-[var(--mut)] [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-[var(--ink)] [&_h2]:mt-6 [&_h2]:mb-1.5 [&_strong]:text-[var(--ink)]">
        {children}
      </div>
    </div>
  );
}

export function PrivacyPolicyView({ onBack }: { onBack: () => void }) {
  return (
    <PageShell
      title="Privacy Policy"
      subtitle="Simple version: we don't collect or sell your personal info."
      onBack={onBack}
    >
      <section>
        <h2>Zero personal data collection</h2>
        <p>
          You don&apos;t need an account to use Loadout. We don&apos;t run analytics, tracking
          cookies, ad profiles, or keep personal information about what apps you browse or download.
        </p>
      </section>

      <section>
        <h2>What stays on your device</h2>
        <p>
          Your ticked app list and chosen OS are saved locally in your browser (
          <code className="mono text-xs text-[var(--ink)]">localStorage</code>) just so refreshing the
          page doesn&apos;t wipe your selection.
        </p>
      </section>

      <section>
        <h2>Share links &amp; featured requests</h2>
        <p>
          If you create a share link, only that loadout&apos;s app IDs, OS, and title are stored so
          anyone with the link can open it. If you send a featured placement request, those details
          are only used to review and reply.
        </p>
      </section>

      <section>
        <h2>Questions or removal</h2>
        <p>
          Maintained by <strong>{MAINTAINER_NAME}</strong> — email{' '}
          <a href={`mailto:${MAINTAINER_EMAIL}`} className="underline text-[var(--ink)]">
            {MAINTAINER_EMAIL}
          </a>{' '}
          to remove any shared link or submission.
        </p>
      </section>
    </PageShell>
  );
}

export function TermsView({ onBack }: { onBack: () => void }) {
  return (
    <PageShell
      title="Terms and Conditions"
      subtitle="Paid featured placements, trademarks & logos, and basic usage."
      onBack={onBack}
    >
      <section>
        <h2>Paid featured placements</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Loadout offers two paid monthly slots: <strong>Homepage Hero Spotlight (₹479/month)</strong>{' '}
            and <strong>Category Top Pin (₹289/month)</strong>.
          </li>
          <li>
            All paid placements are clearly labelled <strong>Sponsored</strong> and never secretly
            alter organic search or ranking.
          </li>
          <li>
            Every featured app must map to an official WinGet, Homebrew Cask, or Flathub package;
            payment does not bypass review, and unsafe or broken listings may be rejected or removed.
          </li>
        </ul>
      </section>

      <section>
        <h2>Logos &amp; trademarks</h2>
        <p>
          All application names, official logos, icons, and trademarks belong to their respective
          publishers and owners. Listing or featuring an app on Loadout does not imply publisher
          endorsement.
        </p>
      </section>

      <section>
        <h2>Scripts &amp; installers</h2>
        <p>
          Loadout does not host installers. Generated scripts run your system&apos;s own package
          manager (WinGet, Homebrew, or Flatpak) to pull software directly from upstream publishers.
          Verify what a script installs before running it.
        </p>
      </section>

      <section>
        <h2>Maintainer</h2>
        <p>
          Questions about featured placements or logo attribution:{' '}
          <a href={`mailto:${MAINTAINER_EMAIL}`} className="underline text-[var(--ink)]">
            {MAINTAINER_EMAIL}
          </a>{' '}
          ·{' '}
          <a
            href={MAINTAINER_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[var(--ink)]"
          >
            adityafr.vercel.app
          </a>
          .
        </p>
      </section>
    </PageShell>
  );
}

export function AboutView({ onBack }: { onBack: () => void }) {
  return (
    <PageShell title="About Loadout" onBack={onBack}>
      <p>
        Loadout turns a ticked list of desktop applications into one clean install script for the
        package manager already built into your computer. We do not host or repackage installers.
      </p>
      <p>
        Windows uses verified <code className="mono text-xs text-[var(--ink)]">winget-pkgs</code>{' '}
        identifiers in an interactive PowerShell script, macOS uses{' '}
        <code className="mono text-xs text-[var(--ink)]">Homebrew Cask</code>, and Linux uses{' '}
        <code className="mono text-xs text-[var(--ink)]">Flathub</code>.
      </p>
      <p>
        Built and maintained by <strong>{MAINTAINER_NAME}</strong> — reach out at{' '}
        <a href={`mailto:${MAINTAINER_EMAIL}`} className="underline text-[var(--ink)]">
          {MAINTAINER_EMAIL}
        </a>{' '}
        or visit{' '}
        <a
          href={MAINTAINER_WEBSITE}
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-[var(--ink)]"
        >
          adityafr.vercel.app
        </a>
        .
      </p>
    </PageShell>
  );
}

export function TeamView({ onBack }: { onBack: () => void }) {
  return (
    <PageShell
      title="Team"
      subtitle="Who builds and maintains Loadout."
      onBack={onBack}
    >
      <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] loadout-shadow space-y-3 text-[var(--ink)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--mut)] m-0">
              Creator &amp; Maintainer
            </p>
            <h2 className="text-2xl font-extrabold m-0! mt-0.5!">{MAINTAINER_NAME}</h2>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-xs font-extrabold text-[#1d1a16]">
            Solo Maintainer
          </span>
        </div>

        <p className="text-sm text-[var(--mut)] m-0">
          Building Loadout so setting up a fresh Windows, macOS, or Linux machine stays fast,
          readable, and completely free of bundled installers.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1 text-sm font-bold">
          <a
            href={`mailto:${MAINTAINER_EMAIL}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--bg)] text-[var(--ink)] no-underline hover:bg-white transition-colors"
          >
            <Mail className="w-4 h-4" />
            {MAINTAINER_EMAIL}
          </a>
          <a
            href={MAINTAINER_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-white text-[#1d1a16] no-underline hover:bg-[var(--sun)] transition-colors"
          >
            adityafr.vercel.app
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <section>
        <h2>What we focus on</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Verified package IDs:</strong> Cross-checking WinGet, Homebrew, and Flathub
            identifiers against upstream repositories.
          </li>
          <li>
            <strong>Readable scripts:</strong> Every script lists what it will install and asks
            before making any change.
          </li>
          <li>
            <strong>Clean presentation:</strong> Official publisher logos, dedicated app pages, and
            no tracking clutter.
          </li>
        </ul>
      </section>
    </PageShell>
  );
}

export function SupportView({ onBack }: { onBack: () => void }) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const upiUri = `upi://pay?pa=${MAINTAINER_UPI}&pn=${encodeURIComponent(MAINTAINER_NAME)}&cu=INR&tn=${encodeURIComponent('Buy Loadout a Diet Coke')}`;

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: {
        dark: '#1d1a16',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [upiUri]);

  return (
    <PageShell
      title="Buy us a Diet Coke"
      subtitle="Loadout stays free, fast, and tracker-free. Scan via UPI if it saved you time."
      onBack={onBack}
      maxWidthClass="max-w-[760px]"
    >
      <div className="grid grid-cols-1 md:grid-cols-[270px_1fr] gap-6 items-stretch text-[var(--ink)]">
        {/* UPI QR Card (QR only, no UPI ID shown) */}
        <div className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[12px] p-5 loadout-shadow flex flex-col items-center justify-center text-center">
          <div className="bg-white border-2 border-[var(--ink)] rounded-[10px] p-3 mb-3">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="UPI payment QR code"
                width={200}
                height={200}
                className="w-[200px] h-[200px] block"
              />
            ) : (
              <div className="w-[200px] h-[200px] grid place-items-center text-xs text-[var(--mut)]">
                Generating QR…
              </div>
            )}
          </div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--mut)] m-0">
            Scan with any UPI app
          </p>
        </div>

        {/* Maintainer Details Card */}
        <div className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[12px] p-6 loadout-shadow flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-xs font-extrabold text-[#1d1a16]">
              UPI Support
            </span>
            <h2 className="text-2xl font-extrabold m-0!">Thanks for using Loadout</h2>
            <p className="text-sm text-[var(--mut)] m-0">
              If picking your apps and running one script saved you half an hour on a fresh setup,
              scan the QR code on any UPI app to send a Diet Coke our way.
            </p>
          </div>

          <div className="border-t-2 border-dashed border-[color-mix(in_srgb,var(--ink)_25%,transparent)] pt-4 space-y-2.5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--mut)] font-medium">Maintainer</span>
              <strong className="font-extrabold">{MAINTAINER_NAME}</strong>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--mut)] font-medium">Email</span>
              <a
                href={`mailto:${MAINTAINER_EMAIL}`}
                className="font-bold underline text-[var(--ink)]"
              >
                {MAINTAINER_EMAIL}
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--mut)] font-medium">Website</span>
              <a
                href={MAINTAINER_WEBSITE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold underline text-[var(--ink)]"
              >
                adityafr.vercel.app
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

type FeatureTierId = 'hero_spotlight' | 'category_top';

export function FeatureAppView({
  onBack,
  onOpenSubmitFreeApp,
}: {
  onBack: () => void;
  onOpenSubmitFreeApp: () => void;
}) {
  const [selectedTier, setSelectedTier] = useState<FeatureTierId>('hero_spotlight');
  const [targetCategory, setTargetCategory] = useState<AppCategory>('Productivity');

  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [appName, setAppName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectedTierSummary =
    selectedTier === 'hero_spotlight'
      ? 'Homepage Hero Spotlight (₹479/month)'
      : `Category Top Pin — ${targetCategory} (₹289/month)`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tierNote = `[Plan: ${selectedTierSummary}]${notes.trim() ? `\n${notes.trim()}` : ''}`;
      const res = await fetch('/api/advertise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactName,
          contactEmail,
          appName,
          websiteUrl,
          notes: tierNote,
        }),
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        throw new Error(
          'Backend API is not running on this static preview. Please email aditya.exec0@gmail.com directly.',
        );
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Unable to submit featured request.');
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit featured request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell
      title="Feature your app on Loadout"
      subtitle="Put your desktop software in front of developers, creators, and power users setting up fresh computers."
      onBack={onBack}
      maxWidthClass="max-w-[900px]"
    >
      {/* Two Monetized Golden Placement Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[var(--ink)]">
        {/* Tier 1: Top-of-Site Golden Hero Spotlight (₹479/mo) */}
        <div
          onClick={() => setSelectedTier('hero_spotlight')}
          className={`relative rounded-[14px] border-2 border-[#1d1a16] p-6 cursor-pointer transition-transform ${
            selectedTier === 'hero_spotlight'
              ? 'bg-gradient-to-br from-[#fff6d1] via-[#ffea9b] to-[#f4ca44] loadout-shadow -translate-y-0.5'
              : 'bg-gradient-to-br from-[#fff9e2] via-[#fff1ba] to-[#f9de7e] opacity-95 hover:opacity-100'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1d1a16] text-[#ffea9b] text-[11px] font-extrabold tracking-wide uppercase">
              <Crown className="w-3.5 h-3.5 text-[#f2b632]" />
              Maximum Reach · Top of Site
            </span>
            {selectedTier === 'hero_spotlight' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--ok)] text-white text-[11px] font-extrabold">
                <Check className="w-3 h-3" /> Selected
              </span>
            )}
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-[#1d1a16]! mt-0! mb-1!">
            Homepage Hero Spotlight
          </h2>
          <div className="flex items-baseline gap-1.5 mb-3">
            <span className="text-[34px] font-extrabold tracking-tight text-[#1d1a16] tabular-nums">
              ₹479
            </span>
            <span className="text-sm font-bold text-[#4a3e22]">/ month</span>
          </div>

          <p className="text-sm text-[#3d331c] leading-relaxed mb-4">
            The highest-impact placement on Loadout. Your app sits pinned right at the top of the
            homepage above every category section with a glowing golden border and{' '}
            <strong className="text-[#1d1a16]!">Sponsored</strong> badge — seen first by every single
            visitor.
          </p>

          <ul className="list-none p-0 m-0 space-y-2 text-xs font-semibold text-[#2d2616] mb-5">
            <li className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--pop)] shrink-0" />
              Pinned #1 at the top of the entire Loadout catalogue
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--pop)] shrink-0" />
              Distinct golden spotlight frame + Sponsored badge
            </li>
            <li className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--pop)] shrink-0" />
              One-click install script inclusion + dedicated app page
            </li>
          </ul>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTier('hero_spotlight');
            }}
            className={`w-full py-2.5 px-4 rounded-[8px] border-2 border-[#1d1a16] text-sm font-extrabold cursor-pointer transition-colors ${
              selectedTier === 'hero_spotlight'
                ? 'bg-[#1d1a16] text-[#ffea9b]'
                : 'bg-white text-[#1d1a16] hover:bg-[#1d1a16] hover:text-white'
            }`}
          >
            {selectedTier === 'hero_spotlight'
              ? 'Selected — Homepage Hero (₹479/mo)'
              : 'Choose Homepage Hero (₹479/mo)'}
          </button>
        </div>

        {/* Tier 2: Category Top Pin (₹289/mo) */}
        <div
          onClick={() => setSelectedTier('category_top')}
          className={`relative rounded-[14px] border-2 border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] p-6 cursor-pointer transition-transform hover:-translate-y-0.5 ${
            selectedTier === 'category_top' ? 'loadout-shadow -translate-y-0.5' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border-[1.5px] border-[var(--ink)] text-[var(--ink)] text-[11px] font-extrabold tracking-wide uppercase">
              Field Leader · Top of Section
            </span>
            {selectedTier === 'category_top' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--ok)] text-white text-[11px] font-extrabold">
                <Check className="w-3 h-3" /> Selected
              </span>
            )}
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--ink)]! mt-0! mb-1!">
            Category Top Pin
          </h2>
          <div className="flex items-baseline gap-1.5 mb-3">
            <span className="text-[34px] font-extrabold tracking-tight text-[var(--ink)] tabular-nums">
              ₹289
            </span>
            <span className="text-sm font-bold text-[var(--mut)]">/ month</span>
          </div>

          <p className="text-sm text-[var(--mut)] leading-relaxed mb-4">
            Own your niche. Your app is pinned at the very top of your chosen category section —
            such as <strong>Productivity</strong>, <strong>Developer Tools</strong>, or{' '}
            <strong>Gaming</strong> — so users browsing that field spot it first.
          </p>

          <ul className="list-none p-0 m-0 space-y-2 text-xs font-semibold text-[var(--ink)] mb-5">
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--ok)] shrink-0" />
              Pinned #1 inside your chosen category section
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--ok)] shrink-0" />
              Clear Sponsored label at the top of your target field
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-[var(--ok)] shrink-0" />
              Includes WinGet / Homebrew / Flatpak mapping + app page
            </li>
          </ul>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTier('category_top');
            }}
            className={`w-full py-2.5 px-4 rounded-[8px] border-2 border-[var(--ink)] text-sm font-extrabold cursor-pointer transition-colors ${
              selectedTier === 'category_top'
                ? 'bg-[var(--ink)] text-[var(--bg)]'
                : 'bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--bg)]'
            }`}
          >
            {selectedTier === 'category_top'
              ? 'Selected — Category Top Pin (₹289/mo)'
              : 'Choose Category Top Pin (₹289/mo)'}
          </button>
        </div>
      </div>

      {/* Booking / Placement Request Card */}
      <div className="mt-6 text-[var(--ink)]">
        {submitted ? (
          <div className="p-6 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] loadout-shadow space-y-3">
            <CheckCircle2 className="w-8 h-8 text-[var(--ok)]" />
            <h2 className="mt-0!">Placement request saved</h2>
            <p className="text-sm text-[var(--mut)] m-0">
              We recorded your request for <strong>{appName}</strong> ({selectedTierSummary}).{' '}
              <strong>{MAINTAINER_NAME}</strong> will review your WinGet / Homebrew / Flatpak IDs
              and follow up at <strong>{contactEmail}</strong>. You can also write directly to{' '}
              <a href={`mailto:${MAINTAINER_EMAIL}`} className="underline text-[var(--ink)]">
                {MAINTAINER_EMAIL}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 text-sm font-bold bg-[var(--sun)] text-[#1d1a16] border-2 border-[var(--ink)] rounded-[6px] cursor-pointer"
            >
              Back to Loadout
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] loadout-shadow space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[color-mix(in_srgb,var(--ink)_18%,transparent)]">
              <div>
                <h2 className="text-xl font-extrabold m-0!">Book your featured slot</h2>
                <p className="text-xs text-[var(--mut)] m-0 mt-0.5">
                  Selected plan: <strong className="text-[var(--ink)]">{selectedTierSummary}</strong>
                </p>
              </div>
              <span className="text-xs text-[var(--mut)]">
                Direct mail:{' '}
                <a href={`mailto:${MAINTAINER_EMAIL}`} className="font-bold underline text-[var(--ink)]">
                  {MAINTAINER_EMAIL}
                </a>
              </span>
            </div>

            {error && (
              <div className="p-3 border-2 border-[var(--pop)] rounded-[6px] text-xs font-bold text-[var(--pop)]">
                {error}
              </div>
            )}

            {selectedTier === 'category_top' && (
              <div>
                <label htmlFor="feat-cat" className="block text-xs font-bold mb-1">
                  Target Category Section (pinned at top) *
                </label>
                <select
                  id="feat-cat"
                  value={targetCategory}
                  onChange={(e) => setTargetCategory(e.target.value as AppCategory)}
                  className="w-full sm:w-64 px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px] m-0!"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="feat-app" className="block text-xs font-bold mb-1">
                  Application Name *
                </label>
                <input
                  id="feat-app"
                  required
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g. Raycast / Linear / MyApp"
                  className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
                />
              </div>
              <div>
                <label htmlFor="feat-url" className="block text-xs font-bold mb-1">
                  Official Website (https://) *
                </label>
                <input
                  id="feat-url"
                  type="url"
                  required
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="feat-comp" className="block text-xs font-bold mb-1">
                  Company / Maker *
                </label>
                <input
                  id="feat-comp"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Studio or Indie Maker"
                  className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
                />
              </div>
              <div>
                <label htmlFor="feat-cname" className="block text-xs font-bold mb-1">
                  Your Name *
                </label>
                <input
                  id="feat-cname"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
                />
              </div>
              <div>
                <label htmlFor="feat-email" className="block text-xs font-bold mb-1">
                  Contact Email *
                </label>
                <input
                  id="feat-email"
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="feat-notes" className="block text-xs font-bold mb-1">
                Package IDs (WinGet / Homebrew / Flathub) &amp; Notes
              </label>
              <textarea
                id="feat-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share your WinGet ID, Homebrew Cask, or Flathub ID and any short tagline."
                className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-extrabold bg-[var(--pop)] text-white border-2 border-[var(--ink)] rounded-[6px] cursor-pointer loadout-shadow-sm disabled:opacity-50"
              >
                {submitting
                  ? 'Sending request...'
                  : selectedTier === 'hero_spotlight'
                    ? 'Request Homepage Hero (₹479/mo)'
                    : `Request ${targetCategory} Top Pin (₹289/mo)`}
              </button>

              <button
                type="button"
                onClick={onOpenSubmitFreeApp}
                className="text-xs font-semibold text-[var(--mut)] hover:text-[var(--ink)] underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Just suggesting a free app without featuring?
              </button>
            </div>
          </form>
        )}
      </div>
    </PageShell>
  );
}

export function SubmitAppView({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState('');
  const [publisher, setPublisher] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [category, setCategory] = useState<AppCategory>('Productivity');
  const [summary, setSummary] = useState('');
  const [wingetId, setWingetId] = useState('');
  const [homebrewCask, setHomebrewCask] = useState('');
  const [flatpakId, setFlatpakId] = useState('');
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          publisher,
          websiteUrl,
          category,
          summary,
          wingetId,
          homebrewCask,
          flatpakId,
          submitterEmail,
        }),
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        throw new Error(
          'Backend API is not running on this static preview. Please email aditya.exec0@gmail.com to suggest this app.',
        );
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Submission failed.');
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell
      title="Suggest an application"
      subtitle="Suggest a desktop app published on WinGet, Homebrew Cask, or Flathub."
      onBack={onBack}
    >
      {submitted ? (
        <div className="p-6 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[6px] loadout-shadow space-y-3 text-[var(--ink)]">
          <CheckCircle2 className="w-8 h-8 text-[var(--ok)]" />
          <h2 className="mt-0!">Submission received</h2>
          <p>
            We&apos;ll verify the official package IDs for <strong>{name}</strong> before listing it
            in the catalogue.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 text-sm font-bold bg-[var(--sun)] text-[#1d1a16] border-2 border-[var(--ink)] rounded-[6px] cursor-pointer"
          >
            Back to Loadout
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[6px] loadout-shadow space-y-4 text-[var(--ink)]"
        >
          {error && (
            <div className="p-3 border-2 border-[var(--pop)] rounded-[6px] text-xs font-bold text-[var(--pop)]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-name" className="block text-xs font-bold mb-1">
                Application Name *
              </label>
              <input
                id="sub-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Zed"
                className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="sub-pub" className="block text-xs font-bold mb-1">
                Publisher *
              </label>
              <input
                id="sub-pub"
                required
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                placeholder="e.g. Zed Industries"
                className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sub-url" className="block text-xs font-bold mb-1">
                Official Website (https://) *
              </label>
              <input
                id="sub-url"
                type="url"
                required
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://zed.dev"
                className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="sub-cat" className="block text-xs font-bold mb-1">
                Section / Category
              </label>
              <select
                id="sub-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as AppCategory)}
                className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px] m-0!"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sub-sum" className="block text-xs font-bold mb-1">
              One-line Description *
            </label>
            <input
              id="sub-sum"
              required
              maxLength={160}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Fast, multiplayer code editor written in Rust."
              className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sub-winget" className="block text-xs font-bold mb-1">
                WinGet ID
              </label>
              <input
                id="sub-winget"
                value={wingetId}
                onChange={(e) => setWingetId(e.target.value)}
                placeholder="Publisher.App"
                className="mono w-full px-3 py-2 text-xs bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="sub-brew" className="block text-xs font-bold mb-1">
                Homebrew Cask
              </label>
              <input
                id="sub-brew"
                value={homebrewCask}
                onChange={(e) => setHomebrewCask(e.target.value)}
                placeholder="app-cask"
                className="mono w-full px-3 py-2 text-xs bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
            <div>
              <label htmlFor="sub-flatpak" className="block text-xs font-bold mb-1">
                Flathub ID
              </label>
              <input
                id="sub-flatpak"
                value={flatpakId}
                onChange={(e) => setFlatpakId(e.target.value)}
                placeholder="dev.example.App"
                className="mono w-full px-3 py-2 text-xs bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="sub-email" className="block text-xs font-bold mb-1">
              Contact Email (optional)
            </label>
            <input
              id="sub-email"
              type="email"
              value={submitterEmail}
              onChange={(e) => setSubmitterEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-sm bg-[var(--bg)] border-2 border-[var(--ink)] rounded-[6px]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 text-sm font-extrabold bg-[var(--pop)] text-white border-2 border-[var(--ink)] rounded-[6px] cursor-pointer loadout-shadow-sm disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit application'}
          </button>
        </form>
      )}
    </PageShell>
  );
}

export function StepsToDownloadView({
  onBack,
  onTryVlcExample,
}: {
  onBack: () => void;
  onTryVlcExample: (os: OperatingSystem) => void;
}) {
  const [osTab, setOsTab] = useState<OperatingSystem>('windows');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const osDetails: Record<
    OperatingSystem,
    {
      label: string;
      manager: string;
      filename: string;
      packageId: string;
      oneLiner: string;
      terminalSteps: string;
      terminalHint: string;
    }
  > = {
    windows: {
      label: 'Windows',
      manager: 'WinGet',
      filename: 'loadout.ps1',
      packageId: 'VideoLAN.VLC',
      oneLiner: 'winget install --id VideoLAN.VLC -e --accept-package-agreements --accept-source-agreements',
      terminalSteps:
        'cd ~\\Downloads\nSet-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass\n.\\loadout.ps1',
      terminalHint:
        'Why not double-click? Windows opens .ps1 files in Notepad by default instead of running them. Opening PowerShell keeps everything safe and lets you review each step.',
    },
    macos: {
      label: 'macOS',
      manager: 'Homebrew',
      filename: 'loadout-macos.sh',
      packageId: 'vlc',
      oneLiner: 'brew install --cask vlc',
      terminalSteps: 'chmod +x ~/Downloads/loadout-macos.sh\n~/Downloads/loadout-macos.sh',
      terminalHint:
        'Make sure Homebrew is installed first (or the script will guide you to install it), then grant execute permission once and run the script.',
    },
    linux: {
      label: 'Linux',
      manager: 'Flatpak',
      filename: 'loadout-linux.sh',
      packageId: 'org.videolan.VLC',
      oneLiner: 'flatpak install -y flathub org.videolan.VLC',
      terminalSteps: 'chmod +x ~/Downloads/loadout-linux.sh\n~/Downloads/loadout-linux.sh',
      terminalHint:
        'Make sure Flatpak + Flathub are enabled on your distro, then run the script in your Terminal to confirm and install.',
    },
  };

  const current = osDetails[osTab];

  const handleCopySteps = async () => {
    try {
      await navigator.clipboard.writeText(current.terminalSteps);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <PageShell
      title="Steps to download & install"
      subtitle="A quick walkthrough showing how Loadout installs an app using VLC media player as an example."
      onBack={onBack}
      maxWidthClass="max-w-[780px]"
    >
      {/* OS Switcher */}
      <div className="flex flex-wrap gap-2 text-[var(--ink)]" role="tablist" aria-label="Operating system guide">
        {(['windows', 'macos', 'linux'] as OperatingSystem[]).map((osKey) => {
          const active = osTab === osKey;
          return (
            <button
              key={osKey}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setOsTab(osKey);
                setCopiedCmd(false);
              }}
              className={`px-4 py-2 rounded-[8px] border-2 border-[var(--ink)] text-sm font-extrabold cursor-pointer transition-colors ${
                active
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : 'bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--bg)]'
              }`}
            >
              {osDetails[osKey].label} ({osDetails[osKey].manager})
            </button>
          );
        })}
      </div>

      {/* Example Banner */}
      <div className="p-4 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] loadout-shadow-sm flex flex-wrap items-center justify-between gap-3 text-[var(--ink)]">
        <div className="text-sm">
          <strong className="font-extrabold">Example app: VLC media player</strong>{' '}
          <span className="text-[var(--mut)]">
            ({current.manager} ID: <code className="mono text-xs text-[var(--ink)]">{current.packageId}</code>)
          </span>
        </div>
        <button
          type="button"
          onClick={() => onTryVlcExample(osTab)}
          className="px-3.5 py-1.5 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--sun)] text-[#1d1a16] text-xs font-extrabold cursor-pointer hover:brightness-95 shrink-0"
        >
          Try selecting VLC now
        </button>
      </div>

      {/* Step-by-Step Cards */}
      <div className="space-y-4 text-[var(--ink)]">
        <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-[#1d1a16] font-extrabold text-sm grid place-items-center shrink-0">
              1
            </span>
            <h2 className="text-lg font-extrabold m-0!">Search for VLC &amp; click +</h2>
          </div>
          <p className="text-sm text-[var(--mut)] m-0 pl-9">
            Type <strong>&ldquo;vlc&rdquo;</strong> into the search box on Loadout (or browse to{' '}
            <strong>Media &amp; Design</strong>) and tap the <strong>+</strong> button on the{' '}
            <strong>VLC media player</strong> card. It immediately appears in{' '}
            <strong>Your loadout</strong> on the right.
          </p>
        </div>

        <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-[#1d1a16] font-extrabold text-sm grid place-items-center shrink-0">
              2
            </span>
            <h2 className="text-lg font-extrabold m-0!">
              Pick {current.label} ({current.manager})
            </h2>
          </div>
          <p className="text-sm text-[var(--mut)] m-0 pl-9">
            In the <strong>Your loadout</strong> receipt box, select{' '}
            <strong>
              {current.label} · {current.manager}
            </strong>
            . Loadout verifies that VLC has the official package ID{' '}
            <code className="mono text-xs text-[var(--ink)]">{current.packageId}</code>.
          </p>
        </div>

        <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] space-y-2">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-[#1d1a16] font-extrabold text-sm grid place-items-center shrink-0">
              3
            </span>
            <h2 className="text-lg font-extrabold m-0!">
              Download <code className="mono text-base">{current.filename}</code> (or copy one-liner)
            </h2>
          </div>
          <p className="text-sm text-[var(--mut)] m-0 pl-9">
            Click <strong>Download script</strong> to save{' '}
            <code className="mono text-xs text-[var(--ink)]">{current.filename}</code> to your{' '}
            <strong>Downloads</strong> folder. Or if you only picked VLC and want the fastest route,
            click <strong>Copy install command</strong> to grab:
          </p>
          <pre className="ml-9 p-3 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--bg)] mono text-xs overflow-x-auto text-[var(--ink)] m-0">
            {current.oneLiner}
          </pre>
        </div>

        <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[var(--sun)] border-[1.5px] border-[var(--ink)] text-[#1d1a16] font-extrabold text-sm grid place-items-center shrink-0">
                4
              </span>
              <h2 className="text-lg font-extrabold m-0!">Run the downloaded file in Terminal</h2>
            </div>
            <button
              type="button"
              onClick={handleCopySteps}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[var(--bg)] text-[var(--ink)] text-xs font-bold cursor-pointer hover:bg-white hover:text-[#1d1a16]"
            >
              {copiedCmd ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy commands
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-[var(--mut)] m-0 pl-9">{current.terminalHint}</p>
          <pre className="ml-9 p-3.5 rounded-[6px] border-[1.5px] border-[var(--ink)] bg-[#1d1a16] text-[#f6efe2] mono text-xs overflow-x-auto m-0 leading-relaxed">
            {current.terminalSteps}
          </pre>
        </div>

        <div className="p-5 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full bg-[var(--ok)] border-[1.5px] border-[var(--ink)] text-white font-extrabold text-sm grid place-items-center shrink-0">
              <Terminal className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-lg font-extrabold m-0!">Confirm &amp; install directly from the publisher</h2>
          </div>
          <p className="text-sm text-[var(--mut)] m-0 pl-9">
            The script checks that {current.manager} is ready, prints{' '}
            <strong>VLC media player ({current.packageId})</strong>, asks <strong>[Y/N]</strong>{' '}
            before touching anything, and installs directly from the official upstream repository —
            nothing is ever downloaded from Loadout.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
