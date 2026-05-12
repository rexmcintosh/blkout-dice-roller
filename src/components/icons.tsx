interface IconProps {
  size?: number;
  color?: string;
}

// Skill — 4-pointed compass-rose / crosshair, matching the BLKOUT card stat icon
export function SkillIcon({ size = 16, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8 1 L9.2 6.8 L15 8 L9.2 9.2 L8 15 L6.8 9.2 L1 8 L6.8 6.8 Z" fill={color} />
      <circle cx="8" cy="8" r="1.2" fill="#0b0b0d" />
    </svg>
  );
}

// Movement — upward arrow with triangle head
export function MovementIcon({ size = 16, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8 1 L13 7 L9.5 7 L9.5 14 L6.5 14 L6.5 7 L3 7 Z" fill={color} />
    </svg>
  );
}

// Armor — shield / chevron silhouette
export function ArmorIcon({ size = 16, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M8 1 L14 3 L14 8 C14 11.3 11.3 13.8 8 15 C4.7 13.8 2 11.3 2 8 L2 3 Z" fill={color} />
      <path d="M8 4 L11 5 L11 8 C11 9.8 9.6 11.2 8 12 C6.4 11.2 5 9.8 5 8 L5 5 Z" fill="#0b0b0d" />
    </svg>
  );
}

// Combat load triangle (filled)
export function CombatLoadIcon({ size = 12, color = 'currentColor' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden>
      <path d="M6 1 L11 10 L1 10 Z" fill={color} />
    </svg>
  );
}

// --------------- Force insignia ---------------

interface InsigniaProps {
  size?: number;
  color?: string;
}

export function HarlowInsignia({ size = 24, color = '#F5C518' }: InsigniaProps) {
  // Stylized angular bird — bracket-fronted insignia per Harlow card
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M2 16 L8 8 L8 12 L16 4 L24 12 L24 8 L30 16 L24 24 L24 20 L16 28 L8 20 L8 24 Z"
            fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2.5" fill={color} />
    </svg>
  );
}

export function ManticorInsignia({ size = 24, color = '#D03028' }: InsigniaProps) {
  // M with bracket peaks — like the M-in-circle from Manticor cards
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" rx="6" fill="none" stroke={color} strokeWidth="2" />
      <path d="M8 24 L8 8 L13 8 L16 14 L19 8 L24 8 L24 24 L20 24 L20 14 L16 22 L12 14 L12 24 Z"
            fill={color} />
    </svg>
  );
}

export function UnInsignia({ size = 24, color = '#2DAFE0' }: InsigniaProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="13" fill="none" stroke={color} strokeWidth="2" />
      <text x="16" y="20" textAnchor="middle" fontSize="11" fontWeight="800" fill={color} fontFamily="system-ui">UN</text>
    </svg>
  );
}

export function UnAlphaInsignia({ size = 24, color = '#38B8E0' }: InsigniaProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="13" fill={color} opacity="0.15" />
      <circle cx="16" cy="16" r="13" fill="none" stroke={color} strokeWidth="2" />
      <text x="16" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill={color} fontFamily="system-ui">UN</text>
    </svg>
  );
}

export function BooneInsignia({ size = 24, color = '#6FA340' }: InsigniaProps) {
  // Crossed axes
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M6 6 L10 6 L24 24 L20 26 Z" fill={color} />
      <path d="M26 6 L22 6 L8 24 L12 26 Z" fill={color} />
      <circle cx="16" cy="16" r="3" fill="#0b0b0d" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

export function DusterInsignia({ size = 24, color = '#E87A30' }: InsigniaProps) {
  // Triangular vehicle pip — matches the orange Duster card chevron
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <path d="M16 3 L29 27 L3 27 Z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 11 L23 25 L9 25 Z" fill={color} />
    </svg>
  );
}

export function BlklistInsignia({ size = 24, color = '#E87A30' }: InsigniaProps) {
  // Chevron stripe / blacklist mark
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect x="2" y="2" width="28" height="28" rx="4" fill="none" stroke={color} strokeWidth="2" />
      <path d="M5 22 L11 10 L15 22 L19 10 L23 22 L27 10" fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function ForceInsignia({
  insignia,
  size = 24,
  color,
}: {
  insignia: string;
  size?: number;
  color?: string;
}) {
  switch (insignia) {
    case 'harlow': return <HarlowInsignia size={size} color={color} />;
    case 'manticor': return <ManticorInsignia size={size} color={color} />;
    case 'un': return <UnInsignia size={size} color={color} />;
    case 'unAlpha': return <UnAlphaInsignia size={size} color={color} />;
    case 'boone': return <BooneInsignia size={size} color={color} />;
    case 'blklist': return <BlklistInsignia size={size} color={color} />;
    case 'duster': return <DusterInsignia size={size} color={color} />;
    default: return null;
  }
}
