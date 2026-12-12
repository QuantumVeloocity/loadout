import { useState } from 'react';
import { ArrowLeft, Check, Copy, Download, ExternalLink, Plus } from 'lucide-react';
import type { ApplicationRecord, OperatingSystem, PackageMapping } from '../shared/types.ts';
import { generateInstallScript } from '../shared/scriptGenerator.ts';
import { triggerScriptBlobDownload } from '../shared/browserHelpers.ts';
import { AppIcon } from './AppIcon.tsx';

interface AppDetailPageProps {
  app: ApplicationRecord | null;
  loading: boolean;
  activeOs: OperatingSystem;
  isSelected: boolean;
  serverBacked?: boolean;
  onBack: () => void;
  onToggleSelect: (appId: number) => void;
}

const OS_LABEL: Record<OperatingSystem, { label: string; manager: string; filename: string }> = {
  windows: { label: 'Windows', manager: 'WinGet', filename: 'loadout.ps1' },
  macos: { label: 'macOS', manager: 'Homebrew', filename: 'loadout-macos.sh' },
  linux: { label: 'Linux', manager: 'Flatpak', filename: 'loadout-linux.sh' },
};

function singleAppCommand(mapping: PackageMapping): string {
  if (mapping.manager === 'winget') {
    return `winget install --id ${mapping.packageId} --exact --source winget --accept-package-agreements --accept-source-agreements`;
  }
  if (mapping.manager === 'homebrew') {
    if (mapping.packageId.startsWith('formula:')) {
      return `brew install ${mapping.packageId.slice('formula:'.length)}`;
    }
    return `brew install --cask ${mapping.packageId}`;
  }
  return `flatpak install -y flathub ${mapping.packageId}`;
}

export function AppDetailPage({
  app,
  loading,
  activeOs,
  isSelected,
  serverBacked = true,
  onBack,
  onToggleSelect,
}: AppDetailPageProps) {
  const [copiedOs, setCopiedOs] = useState<OperatingSystem | null>(null);

  if (loading) {
    return (
      <div className="max-w-[760px] py-8 space-y-4">
        <div className="h-6 w-32 bg-[var(--card)] rounded animate-pulse" />
        <div className="h-44 bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] animate-pulse" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="max-w-[68ch] py-10 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Loadout
        </button>
        <h1 className="text-3xl font-extrabold m-0">Application not found</h1>
        <p className="text-[var(--mut)]">
          This application may have been removed from the catalogue. Return to the main list to
          browse available apps.
        </p>
      </div>
    );
  }

  const activeMapping = app.mappings.find((m) => m.os === activeOs);
  const activeMeta = OS_LABEL[activeOs];

  const handleCopyCommand = async (os: OperatingSystem, mapping: PackageMapping) => {
    const cmd = singleAppCommand(mapping);
    await navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedOs(os);
    setTimeout(() => setCopiedOs(null), 1800);
  };

  return (
    <div className="max-w-[820px] py-7 pb-16 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-2 cursor-pointer bg-transparent border-0 p-0"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to all apps
      </button>

      {/* Main Header Card */}
      <section className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] p-5 sm:p-6 loadout-shadow space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <AppIcon name={app.name} idSeed={app.slug} iconUrl={app.iconUrl} size="lg" />
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight m-0">
                {app.name}
              </h1>
              <p className="text-sm text-[var(--mut)] mt-1 m-0">
                {app.publisher} · {app.category}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSelect(app.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-extrabold border-2 border-[var(--ink)] rounded-[8px] cursor-pointer loadout-shadow-sm ${
                isSelected ? 'bg-[var(--ok)] text-white' : 'bg-[var(--pop)] text-white'
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="w-4 h-4" />
                  In your loadout
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add to loadout
                </>
              )}
            </button>

            {activeMapping && (
              serverBacked ? (
                <a
                  href={`/api/scripts/download?os=${activeOs}&ids=${app.id}`}
                  download={activeMeta.filename}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold border-2 border-[var(--ink)] rounded-[8px] bg-[var(--sun)] text-[#1d1a16] no-underline cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download {activeMeta.filename}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => triggerScriptBlobDownload(generateInstallScript([app], activeOs))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold border-2 border-[var(--ink)] rounded-[8px] bg-[var(--sun)] text-[#1d1a16] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Download {activeMeta.filename}
                </button>
              )
            )}
          </div>
        </div>

        {/* About this app */}
        <div className="pt-4 border-t-2 border-dashed border-[var(--mut)] space-y-2">
          <h2 className="text-lg font-extrabold m-0">About {app.name}</h2>
          <p className="text-[15px] leading-relaxed text-[var(--ink)] m-0">{app.description}</p>
        </div>

        {/* Basic Details */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[color-mix(in_srgb,var(--ink)_20%,transparent)] text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-[var(--mut)]">
              Publisher
            </dt>
            <dd className="m-0 mt-0.5 font-semibold">{app.publisher}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-[var(--mut)]">
              Licence
            </dt>
            <dd className="m-0 mt-0.5 font-semibold">{app.license}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wide text-[var(--mut)]">
              Website
            </dt>
            <dd className="m-0 mt-0.5">
              <a
                href={app.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold underline underline-offset-2"
              >
                {app.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </dd>
          </div>
        </dl>
      </section>

      {/* Install Commands & Package IDs across platforms */}
      <section className="bg-[var(--card)] border-2 border-[var(--ink)] rounded-[10px] p-5 sm:p-6 loadout-shadow space-y-4">
        <div>
          <h2 className="text-lg font-extrabold m-0">Install commands &amp; package IDs</h2>
          <p className="text-xs text-[var(--mut)] mt-1 m-0">
            Copy a single terminal command or add {app.name} to your multi-app loadout script.
          </p>
        </div>

        <div className="divide-y divide-[color-mix(in_srgb,var(--ink)_22%,transparent)] border-2 border-[var(--ink)] rounded-[8px] overflow-hidden">
          {(['windows', 'macos', 'linux'] as OperatingSystem[]).map((os) => {
            const mapping = app.mappings.find((m) => m.os === os);
            const meta = OS_LABEL[os];
            const isCurrent = os === activeOs;

            return (
              <div
                key={os}
                className={`p-4 space-y-2.5 ${
                  isCurrent ? 'bg-[color-mix(in_srgb,var(--sun)_18%,transparent)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm">
                      {meta.label} · {meta.manager}
                    </span>
                    {isCurrent && (
                      <span className="text-xs font-bold text-[var(--pop)]">Active OS</span>
                    )}
                    {mapping?.version && (
                      <span className="mono text-xs text-[var(--mut)]">v{mapping.version}</span>
                    )}
                  </div>

                  {mapping && (
                    <a
                      href={mapping.manifestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold underline"
                    >
                      Source manifest ({mapping.sourceRepo})
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {mapping ? (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <code className="mono text-xs flex-1 px-3 py-2 rounded-[6px] border border-[var(--ink)] bg-[var(--bg)] overflow-x-auto whitespace-nowrap">
                      {singleAppCommand(mapping)}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCommand(os, mapping)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] cursor-pointer shrink-0"
                    >
                      {copiedOs === os ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy command
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--mut)] m-0">
                    Not available on {meta.label} ({meta.manager}).
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[var(--mut)] m-0">
          <strong className="text-[var(--ink)]">Logo attribution:</strong> {app.iconSource} —{' '}
          {app.iconLicenseNote}
        </p>
      </section>
    </div>
  );
}
