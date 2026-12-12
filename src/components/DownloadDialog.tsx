import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy, Download, Share2, Terminal, X } from 'lucide-react';
import type {
  ApplicationRecord,
  GeneratedScriptResult,
  OperatingSystem,
} from '../shared/types.ts';
import { buildInstallOneLiner } from '../shared/commands.ts';
import { generateInstallScript } from '../shared/scriptGenerator.ts';
import {
  encodeStaticKitToken,
  isJsonResponse,
  triggerScriptBlobDownload,
} from '../shared/browserHelpers.ts';

interface DownloadDialogProps {
  open: boolean;
  activeOs: OperatingSystem;
  selectedApps: ApplicationRecord[];
  kitTitle: string;
  shareSlug: string | null;
  downloadUrl: string;
  serverBacked?: boolean;
  onClose: () => void;
  onShareCreated: (slug: string) => void;
}

const OS_LABEL: Record<OperatingSystem, { name: string; manager: string; filename: string }> = {
  windows: { name: 'Windows', manager: 'WinGet', filename: 'loadout.ps1' },
  macos: { name: 'macOS', manager: 'Homebrew', filename: 'loadout-macos.sh' },
  linux: { name: 'Linux', manager: 'Flatpak', filename: 'loadout-linux.sh' },
};

export function DownloadDialog({
  open,
  activeOs,
  selectedApps,
  kitTitle,
  shareSlug,
  downloadUrl,
  serverBacked = true,
  onClose,
  onShareCreated,
}: DownloadDialogProps) {
  const [serverScriptData, setServerScriptData] = useState<GeneratedScriptResult | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedOneLiner, setCopiedOneLiner] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const oneLiner = useMemo(
    () => buildInstallOneLiner(selectedApps, activeOs),
    [selectedApps, activeOs],
  );

  const localScriptData = useMemo(() => {
    const shareUrl =
      shareSlug && typeof window !== 'undefined'
        ? `${window.location.origin}/c/${shareSlug}`
        : undefined;
    return generateInstallScript(selectedApps, activeOs, shareUrl);
  }, [selectedApps, activeOs, shareSlug]);

  useEffect(() => {
    setServerScriptData(null);
    if (!open || selectedApps.length === 0) {
      setShowCode(false);
      setStatusMsg('');
      return;
    }

    if (!serverBacked) return;

    let cancelled = false;
    const shareUrl = shareSlug ? `${window.location.origin}/c/${shareSlug}` : undefined;

    fetch('/api/scripts/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        os: activeOs,
        appIds: selectedApps.map((a) => a.id),
        shareUrl,
      }),
    })
      .then((res) => (isJsonResponse(res) ? res.json() : null))
      .then((data: GeneratedScriptResult | null) => {
        if (!cancelled && data) setServerScriptData(data);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [open, activeOs, selectedApps, shareSlug, serverBacked]);

  if (!open) return null;

  const scriptData = serverScriptData ?? localScriptData;
  const meta = OS_LABEL[activeOs];
  const filename = scriptData.filename ?? meta.filename;
  const includedCount = scriptData.includedApps.length;
  const skippedApps = scriptData.skippedApps;

  const handleCopyOneLiner = async () => {
    if (!oneLiner) return;
    try {
      await navigator.clipboard.writeText(oneLiner);
      setCopiedOneLiner(true);
      setStatusMsg('Install command copied to clipboard.');
      setTimeout(() => setCopiedOneLiner(false), 1800);
    } catch {
      setStatusMsg('Clipboard blocked — copy the command shown above.');
    }
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(scriptData.script);
      setCopiedScript(true);
      setStatusMsg('Full script copied to clipboard.');
      setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      setStatusMsg('Clipboard blocked — open "Inspect code" below to copy manually.');
    }
  };

  const handleDownloadFile = () => {
    if (!serverBacked || !downloadUrl) {
      triggerScriptBlobDownload(scriptData);
      setStatusMsg(`Downloaded ${filename}.`);
      return;
    }
  };

  const handleShare = async () => {
    if (shareSlug) {
      const url = `${window.location.origin}/c/${shareSlug}`;
      await navigator.clipboard?.writeText(url).catch(() => {});
      setStatusMsg(`Share link copied: ${url}`);
      return;
    }

    const fallbackStaticShare = async () => {
      const token = encodeStaticKitToken({
        os: activeOs,
        title: kitTitle.trim() || 'Shared Loadout',
        appIds: selectedApps.map((a) => a.id),
      });
      const url = `${window.location.origin}/?kit=${token}`;
      await navigator.clipboard?.writeText(url).catch(() => {});
      setStatusMsg('Share link copied to clipboard.');
    };

    if (!serverBacked) {
      await fallbackStaticShare();
      return;
    }

    setShareLoading(true);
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
      const data = (await res.json()) as { collection?: { slug: string } };
      if (data.collection) {
        onShareCreated(data.collection.slug);
        const url = `${window.location.origin}/c/${data.collection.slug}`;
        await navigator.clipboard?.writeText(url).catch(() => {});
        setStatusMsg(`Share link copied: ${url}`);
      } else {
        await fallbackStaticShare();
      }
    } catch {
      await fallbackStaticShare();
    } finally {
      setShareLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dl-dialog-title"
    >
      <div
        className="w-full max-w-[680px] bg-[var(--card)] text-[var(--ink)] border-2 border-[var(--ink)] rounded-[8px] p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
        style={{ boxShadow: '6px 6px 0 var(--ink)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="dl-dialog-title" className="text-2xl font-extrabold tracking-tight leading-tight">
              Your loadout is ready (<span className="mono text-[var(--pop)]">{filename}</span>)
            </h2>
            <p className="text-sm text-[var(--mut)] mt-1 tabular-nums">
              {includedCount} app{includedCount === 1 ? '' : 's'} ready for {meta.name} ({meta.manager}).
              Nothing has been installed yet.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close download dialog"
            className="w-9 h-9 rounded-[6px] border-2 border-[var(--ink)] bg-[var(--bg)] grid place-items-center hover:opacity-80 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {skippedApps.length > 0 && (
          <div className="mt-4 p-3 rounded-[6px] border-2 border-[var(--ink)] bg-[color-mix(in_srgb,var(--sun)_28%,transparent)] text-xs">
            <strong>Omitted from {meta.name}:</strong>{' '}
            {skippedApps.map((s) => s.name).join(', ')} (no verified {meta.manager} package ID).
          </div>
        )}

        {/* Option 1: Copy terminal command directly */}
        {oneLiner && (
          <div className="mt-4 p-4 rounded-[8px] border-2 border-[var(--ink)] bg-[var(--bg)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-sm m-0 inline-flex items-center gap-1.5">
                <Terminal className="w-4 h-4" />
                Direct terminal command
              </p>
              <button
                type="button"
                onClick={handleCopyOneLiner}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] cursor-pointer shrink-0"
              >
                {copiedOneLiner ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                    Copied command
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy command
                  </>
                )}
              </button>
            </div>
            <code className="mono block text-xs px-3 py-2 rounded-[6px] border border-[var(--ink)] bg-[var(--card)] overflow-x-auto whitespace-nowrap">
              {oneLiner}
            </code>
          </div>
        )}

        {/* Option 2: Run the downloaded script file */}
        <div className="mt-3 p-4 rounded-[8px] border-2 border-[var(--ink)] bg-[var(--bg)] space-y-2 text-sm">
          <p className="font-bold m-0">Or run the downloaded script file ({filename}):</p>
          {activeOs === 'windows' ? (
            <ol className="list-decimal pl-5 space-y-1 text-[var(--mut)] m-0">
              <li>
                Open your <strong className="text-[var(--ink)]">Downloads</strong> folder and find{' '}
                <code className="mono text-[var(--ink)] font-semibold">{filename}</code>.
              </li>
              <li>
                <strong className="text-[var(--ink)]">Right-click {filename}</strong> and choose{' '}
                <strong className="text-[var(--ink)]">&ldquo;Run with PowerShell&rdquo;</strong>{' '}
                (double-clicking opens Notepad in Windows).
              </li>
              <li>
                Press <code className="mono text-[var(--ink)] font-semibold">Y</code> and Enter to
                confirm installation.
              </li>
            </ol>
          ) : (
            <ol className="list-decimal pl-5 space-y-1 text-[var(--mut)] m-0">
              <li>Open Terminal in your Downloads folder.</li>
              <li>
                Run <code className="mono text-[var(--ink)]">chmod +x {filename} && ./{filename}</code>{' '}
                and confirm with Y when prompted.
              </li>
            </ol>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {serverBacked && downloadUrl ? (
            <a
              href={downloadUrl}
              download={filename}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-extrabold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--sun)] text-[#1d1a16] no-underline cursor-pointer loadout-shadow-sm"
            >
              <Download className="w-4 h-4" />
              Download {filename}
            </a>
          ) : (
            <button
              type="button"
              onClick={handleDownloadFile}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-extrabold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--sun)] text-[#1d1a16] cursor-pointer loadout-shadow-sm"
            >
              <Download className="w-4 h-4" />
              Download {filename}
            </button>
          )}

          <button
            type="button"
            onClick={handleCopyOneLiner}
            disabled={!oneLiner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] cursor-pointer disabled:opacity-50"
          >
            {copiedOneLiner ? <Check className="w-4 h-4 text-[var(--ok)]" /> : <Copy className="w-4 h-4" />}
            {copiedOneLiner ? 'Command copied' : 'Copy command'}
          </button>

          <button
            type="button"
            onClick={handleCopyScript}
            disabled={!scriptData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] cursor-pointer disabled:opacity-50"
          >
            {copiedScript ? <Check className="w-4 h-4 text-[var(--ok)]" /> : <Copy className="w-4 h-4" />}
            {copiedScript ? 'Script copied' : 'Copy script'}
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={shareLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-bold border-2 border-[var(--ink)] rounded-[6px] bg-[var(--card)] cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            {shareLoading ? 'Saving link...' : 'Share link'}
          </button>

          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold border-2 border-[var(--ink)] rounded-[6px] bg-transparent cursor-pointer ml-auto"
          >
            {showCode ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            {showCode ? 'Hide code' : 'Inspect code'}
          </button>
        </div>

        {statusMsg && (
          <p className="mt-3 text-xs text-[var(--ok)] font-semibold" role="status">
            {statusMsg}
          </p>
        )}

        {showCode && (
          <pre className="mono mt-4 bg-[#14110d] text-[#f4ead8] p-3.5 rounded-[6px] overflow-auto max-h-[38vh] text-xs leading-relaxed border-2 border-[var(--ink)]">
            {scriptData.script}
          </pre>
        )}
      </div>
    </div>
  );
}
