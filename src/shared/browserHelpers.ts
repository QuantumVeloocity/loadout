import type { GeneratedScriptResult, OperatingSystem } from './types.ts';

export function isJsonResponse(res: Response): boolean {
  if (!res.ok) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  return ct.includes('application/json');
}

export function triggerScriptBlobDownload(result: GeneratedScriptResult): void {
  const isPs = result.language === 'powershell';
  const payload = isPs ? `\uFEFF${result.script}` : result.script;
  const mime = isPs ? 'text/plain;charset=utf-8' : 'text/x-shellscript;charset=utf-8';
  const blob = new Blob([payload], { type: mime });
  const objectUrl = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = result.filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

export interface StaticKitPayload {
  os: OperatingSystem;
  title: string;
  appIds: number[];
}

export function encodeStaticKitToken(payload: StaticKitPayload): string {
  const json = JSON.stringify({
    o: payload.os,
    t: payload.title.slice(0, 80),
    i: payload.appIds,
  });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeStaticKitToken(token: string): StaticKitPayload | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as {
      o?: unknown;
      t?: unknown;
      i?: unknown;
    };
    const os = parsed.o === 'windows' || parsed.o === 'macos' || parsed.o === 'linux' ? parsed.o : 'windows';
    const title = typeof parsed.t === 'string' && parsed.t.trim() ? parsed.t.trim() : 'Shared Loadout';
    const appIds = Array.isArray(parsed.i)
      ? parsed.i.map(Number).filter((n) => Number.isInteger(n) && n > 0)
      : [];
    if (appIds.length === 0) return null;
    return { os, title, appIds };
  } catch {
    return null;
  }
}
