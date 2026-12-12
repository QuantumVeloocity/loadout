import type { ApplicationRecord, OperatingSystem } from './types.ts';

export function buildInstallOneLiner(apps: ApplicationRecord[], os: OperatingSystem): string {
  const manager = os === 'windows' ? 'winget' : os === 'macos' ? 'homebrew' : 'flatpak';
  const ids = apps
    .map((app) => app.mappings.find((m) => m.os === os && m.manager === manager)?.packageId.trim())
    .filter((id): id is string => Boolean(id));

  if (ids.length === 0) return '';

  if (os === 'windows') {
    return ids
      .map(
        (id) =>
          `winget install --id ${id} --exact --source winget --accept-package-agreements --accept-source-agreements`,
      )
      .join('; ');
  }

  if (os === 'macos') {
    const formulas = ids
      .filter((id) => id.startsWith('formula:'))
      .map((id) => id.slice('formula:'.length));
    const casks = ids.filter((id) => !id.startsWith('formula:'));
    const parts: string[] = [];
    if (casks.length > 0) parts.push(`brew install --cask ${casks.join(' ')}`);
    if (formulas.length > 0) parts.push(`brew install ${formulas.join(' ')}`);
    return parts.join(' && ');
  }

  return `flatpak install -y flathub ${ids.join(' ')}`;
}
