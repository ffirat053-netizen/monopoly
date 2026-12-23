/**
 * Classic tactile Monopoly vector illustrations:
 * - Molded 3D green houses & red hotels
 * - Oversized sculpted Chance '?' mark
 * - Vintage Community Chest treasure box
 * - Vintage steamship / propeller plane for Ports & Airports
 * - Classic Utility emblems (Tea / Hazelnut)
 * - Classic Tax emblems (Diamond ring / Treasury)
 * - Classic Corner artworks (GO arrow, Jail bars, Free Parking tea emblem, Go-To-Jail badge)
 */

export function MonopolyHouseIcon({
  size = 12,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 22"
      width={size}
      height={Math.round(size * 0.92)}
      className={`shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] ${className}`}
      aria-hidden="true"
    >
      {/* Side wall (depth) */}
      <polygon points="15,9 21.5,12 21.5,20 15,20" fill="#0d5c2f" stroke="#08381c" strokeWidth="1" strokeLinejoin="round" />
      {/* Front wall */}
      <polygon points="2.5,12 9,6 15,12 15,20 2.5,20" fill="#1fa153" stroke="#08381c" strokeWidth="1" strokeLinejoin="round" />
      {/* Roof slope top */}
      <polygon points="9,3.5 16.5,4.2 22.8,10.8 15,11.6" fill="#2cc76a" stroke="#08381c" strokeWidth="1" strokeLinejoin="round" />
      {/* Roof front ridge */}
      <polyline points="1.4,12.2 9,3.5 15.6,11.8" fill="none" stroke="#13783d" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Door & window glints */}
      <rect x="7.5" y="14.5" width="3" height="5.2" rx="0.4" fill="#d9ffe7" opacity="0.88" />
    </svg>
  );
}

export function MonopolyHotelIcon({
  size = 18,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 22"
      width={size}
      height={Math.round(size * 0.69)}
      className={`shrink-0 drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.5)] ${className}`}
      aria-hidden="true"
    >
      {/* Side wing depth */}
      <polygon points="22,8.5 29.5,11 29.5,20 22,20" fill="#8b1412" stroke="#4f0a09" strokeWidth="1" strokeLinejoin="round" />
      {/* Main hotel facade */}
      <rect x="2.5" y="9" width="19.5" height="11" fill="#d92b24" stroke="#4f0a09" strokeWidth="1" strokeLinejoin="round" />
      {/* Pitched molded red roof */}
      <polygon points="1.8,9.5 6.8,3 24.8,3 30.5,10.4 22,9.2" fill="#f04b43" stroke="#4f0a09" strokeWidth="1" strokeLinejoin="round" />
      {/* Classic ridge line */}
      <line x1="6.8" y1="3" x2="24.8" y2="3" stroke="#ff9690" strokeWidth="1.1" strokeLinecap="round" />
      {/* Windows row */}
      <rect x="5" y="11.2" width="2.6" height="2.6" rx="0.3" fill="#fff2cf" opacity="0.92" />
      <rect x="9.6" y="11.2" width="2.6" height="2.6" rx="0.3" fill="#fff2cf" opacity="0.92" />
      <rect x="14.2" y="11.2" width="2.6" height="2.6" rx="0.3" fill="#fff2cf" opacity="0.92" />
      <rect x="18.2" y="11.2" width="2" height="2.6" rx="0.3" fill="#fff2cf" opacity="0.92" />
      {/* Grand gold entrance */}
      <rect x="10.2" y="15.4" width="4" height="4.4" rx="0.5" fill="#f7d27c" stroke="#7d4a08" strokeWidth="0.6" />
    </svg>
  );
}

export function ChanceQuestionGlyph({
  color = '#f7941d',
  shadowColor = '#111111',
  className = 'w-5 h-5',
}: {
  color?: string;
  shadowColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 36 46" className={className} aria-hidden="true">
      <path
        d="M9.5 14.5 C9.5 6.8 14.5 2.5 20.8 2.5 C27.2 2.5 31.8 6.8 31.8 12.8 C31.8 18.2 28 21.4 24.4 23.6 C22.2 25 21.5 26.2 21.5 29 H15.2 C15.2 23.8 17.2 21.4 19.9 19.4 C22.5 17.6 24 16 24 13.1 C24 10.6 22.4 8.9 20 8.9 C17.4 8.9 15.9 10.7 15.9 14.5 Z"
        fill={color}
        stroke={shadowColor}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="18.3" cy="38.2" r="4.2" fill={color} stroke={shadowColor} strokeWidth="2.1" />
    </svg>
  );
}

export function CommunityChestGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 34" className={className} aria-hidden="true">
      {/* Golden coin overflow peek */}
      <circle cx="15" cy="9" r="3" fill="#f3c64f" stroke="#7a5108" strokeWidth="1" />
      <circle cx="21" cy="7.5" r="3" fill="#ffdf7d" stroke="#7a5108" strokeWidth="1" />
      <circle cx="25.5" cy="9.5" r="2.7" fill="#eab538" stroke="#7a5108" strokeWidth="1" />
      {/* Chest open lid */}
      <path
        d="M4 13.5 C4 9.5 6.8 7.5 11 7.5 H29 C33.2 7.5 36 9.5 36 13.5 H4 Z"
        fill="#1e6da6"
        stroke="#0e3759"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Chest body */}
      <rect
        x="4"
        y="13.5"
        width="32"
        height="17"
        rx="2.5"
        fill="#2882c2"
        stroke="#0e3759"
        strokeWidth="1.6"
      />
      {/* Brass vertical straps */}
      <rect x="9.5" y="7.8" width="3.2" height="22.4" fill="#e9bc4d" stroke="#7a5108" strokeWidth="0.9" />
      <rect x="27.3" y="7.8" width="3.2" height="22.4" fill="#e9bc4d" stroke="#7a5108" strokeWidth="0.9" />
      {/* Center lock clasp */}
      <rect x="16.5" y="13" width="7" height="7" rx="1.2" fill="#f7cf63" stroke="#6d4706" strokeWidth="1.1" />
      <circle cx="20" cy="16.5" r="1.2" fill="#3a2603" />
    </svg>
  );
}

export function ClassicShipStationGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 30" className={className} aria-hidden="true">
      {/* Bold classic solid-black silhouette matching reference Monopoly railroads */}
      <rect x="11" y="7" width="4.5" height="7" fill="#0d0d0d" />
      <rect x="18" y="4" width="5" height="10" fill="#0d0d0d" />
      <rect x="25.5" y="10" width="4.5" height="4" fill="#0d0d0d" />
      <rect x="8" y="13.5" width="24" height="6" fill="#0d0d0d" />
      <rect x="11" y="15" width="2.8" height="2.4" fill="#cde6d0" />
      <rect x="15.8" y="15" width="2.8" height="2.4" fill="#cde6d0" />
      <rect x="20.6" y="15" width="2.8" height="2.4" fill="#cde6d0" />
      <rect x="25.4" y="15" width="2.8" height="2.4" fill="#cde6d0" />
      <path d="M2 19.5 H38 L32.5 26.5 H7.5 Z" fill="#0d0d0d" />
    </svg>
  );
}

export function ClassicPlaneStationGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 32" className={className} aria-hidden="true">
      <g transform="rotate(-8 20 16)">
        <path
          d="M5 16.5 L30.5 13.8 C34 13.5 36.5 14.8 36.5 16 C36.5 17.2 34 18.5 30.5 18.2 L5 18.5 Z"
          fill="#0d0d0d"
        />
        <polygon points="15,15 21,4 25.5,4.6 22,15" fill="#0d0d0d" />
        <polygon points="15,18.2 21,28.5 25.5,28 22,18.2" fill="#0d0d0d" />
        <polygon points="4.5,16.5 9.2,9.5 12,9.8 9.8,16.5" fill="#0d0d0d" />
        <polygon points="4.5,18 8.6,23 11,22.6 9.2,18" fill="#0d0d0d" />
      </g>
    </svg>
  );
}

export function ClassicUtilityTeaGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      {/* Classic Monopoly glowing yellow lightbulb */}
      <g stroke="#111111" strokeWidth="1.4" strokeLinecap="round">
        <line x1="18" y1="2" x2="18" y2="5.5" />
        <line x1="7.5" y1="6.5" x2="10" y2="9" />
        <line x1="28.5" y1="6.5" x2="26" y2="9" />
        <line x1="3.5" y1="16.5" x2="7" y2="16.5" />
        <line x1="32.5" y1="16.5" x2="29" y2="16.5" />
      </g>
      <path
        d="M11 16 C11 11.4 14.1 8 18 8 C21.9 8 25 11.4 25 16 C25 18.8 23.4 20.8 22.1 22.5 C21.3 23.6 21 24.4 21 25.5 H15 C15 24.4 14.7 23.6 13.9 22.5 C12.6 20.8 11 18.8 11 16 Z"
        fill="#fef200"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="14.5" y="25.5" width="7" height="5.2" rx="1" fill="#8b9499" stroke="#111111" strokeWidth="1.4" />
      <line x1="14.5" y1="28" x2="21.5" y2="28" stroke="#111111" strokeWidth="1.1" />
      <path d="M16 18 L18 14 L20 18" fill="none" stroke="#111111" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ClassicUtilityHazelnutGlyph({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      {/* Classic Monopoly Water Works faucet in crisp black-and-white */}
      <rect x="4" y="16" width="12" height="5.5" rx="1" fill="#ffffff" stroke="#111111" strokeWidth="1.6" />
      <path d="M16 16 H23 C27 16 29 18.5 29 22 V26 H23 V22.5 C23 21.8 22.3 21.5 21 21.5 H16 Z" fill="#ffffff" stroke="#111111" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="16" y="11" width="5" height="5" fill="#ffffff" stroke="#111111" strokeWidth="1.5" />
      <rect x="12" y="8" width="13" height="3" rx="1.2" fill="#111111" />
      <path d="M26 28 C26 28 28.5 31 28.5 32.5 C28.5 33.9 27.4 34.8 26 34.8 C24.6 34.8 23.5 33.9 23.5 32.5 C23.5 31 26 28 26 28 Z" fill="#3aa5f4" stroke="#111111" strokeWidth="1.2" />
    </svg>
  );
}

export function ClassicTaxGlyph({ isLuxury, className = 'w-4 h-4' }: { isLuxury: boolean; className?: string }) {
  if (isLuxury) {
    // Classic Monopoly yellow gold diamond ring matching reference image
    return (
      <svg viewBox="0 0 34 34" className={className} aria-hidden="true">
        <polygon points="17,3 24,9.5 17,15.5 10,9.5" fill="#9cd8f5" stroke="#111111" strokeWidth="1.6" strokeLinejoin="round" />
        <polyline points="12.5,9.5 17,6.5 21.5,9.5" fill="none" stroke="#ffffff" strokeWidth="1.1" />
        <circle cx="17" cy="22" r="8.2" fill="none" stroke="#fef200" strokeWidth="3.8" />
        <circle cx="17" cy="22" r="10.1" fill="none" stroke="#111111" strokeWidth="1.3" />
        <circle cx="17" cy="22" r="6.3" fill="none" stroke="#111111" strokeWidth="1.3" />
      </svg>
    );
  }
  // Classic minimal black diamond pip from reference Income Tax square
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon points="12,3 20,12 12,21 4,12" fill="#111111" />
      <polygon points="12,6.5 16.5,12 12,17.5 7.5,12" fill="#cde6d0" />
    </svg>
  );
}

export function GoCornerArrow({ className = 'w-full h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 76 22" className={className} aria-hidden="true">
      <polygon
        points="2,11 20,2 20,7 72,7 66,11 72,15 20,15 20,20"
        fill="#ed1b24"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoToJailBadge({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" className={className} aria-hidden="true">
      {/* Classic blue officer cap & pointing hand toward diagonal Jail corner */}
      <path d="M9 17 C11 9.5 31 9.5 33 17 L30 20.5 H12 Z" fill="#1b4f8a" stroke="#111111" strokeWidth="1.6" />
      <rect x="10" y="19.5" width="22" height="3.2" rx="1" fill="#111111" />
      <circle cx="21" cy="14.5" r="2.2" fill="#fef200" stroke="#111111" strokeWidth="0.9" />
      <polygon
        points="9,33 20,24 20,28.5 34,28.5 34,33.5 20,33.5 20,38"
        fill="#f7941d"
        stroke="#111111"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FreeParkingTeaBadge({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 40" className={className} aria-hidden="true">
      {/* Classic bright red sedan icon from the Monopoly Free Parking corner */}
      <g transform="rotate(-35 22 20)">
        <rect x="8" y="18" width="28" height="10" rx="2.5" fill="#ed1b24" stroke="#111111" strokeWidth="1.7" />
        <path d="M13 18 L16.5 11.5 H27.5 L31 18 Z" fill="#ed1b24" stroke="#111111" strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M15.2 17 L17.6 12.8 H26.4 L28.8 17 Z" fill="#cde6d0" stroke="#111111" strokeWidth="1.1" />
        <circle cx="14" cy="28" r="3.4" fill="#111111" />
        <circle cx="14" cy="28" r="1.4" fill="#ffffff" />
        <circle cx="30" cy="28" r="3.4" fill="#111111" />
        <circle cx="30" cy="28" r="1.4" fill="#ffffff" />
        <rect x="9.5" y="21" width="3" height="2.2" rx="0.5" fill="#fef200" stroke="#111111" strokeWidth="0.6" />
        <rect x="31.5" y="21" width="3" height="2.2" rx="0.5" fill="#fef200" stroke="#111111" strokeWidth="0.6" />
      </g>
    </svg>
  );
}
