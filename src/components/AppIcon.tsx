import { useState } from 'react';

interface AppIconProps {
  name: string;
  idSeed?: string;
  iconUrl: string | null;
  size?: 'sm' | 'md' | 'lg';
}

function hueFromSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) % 360;
  }
  return h;
}

export function AppIcon({ name, idSeed, iconUrl, size = 'md' }: AppIconProps) {
  const [failed, setFailed] = useState(false);

  const boxSize =
    size === 'sm'
      ? 'w-9 h-9 rounded-[8px] text-sm'
      : size === 'lg'
        ? 'w-16 h-16 rounded-[12px] text-2xl'
        : 'w-11 h-11 rounded-[10px] text-[19px]';

  if (iconUrl && !failed) {
    return (
      <div
        className={`${boxSize} shrink-0 border-2 border-[#1d1a16] bg-white grid place-items-center p-1.5 overflow-hidden`}
      >
        <img
          src={iconUrl}
          alt={`${name} logo`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const hue = hueFromSeed(idSeed || name);

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: `hsl(${hue} 70% 80%)`, color: '#1d1a16' }}
      className={`${boxSize} shrink-0 border-2 border-[#1d1a16] grid place-items-center font-extrabold select-none leading-none`}
    >
      {name.trim().slice(0, 1).toUpperCase() || 'L'}
    </div>
  );
}
