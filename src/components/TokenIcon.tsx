import { TokenId } from '../game/types';

interface TokenIconProps {
  token: TokenId;
  color: string;
  size?: number;
  className?: string;
}

/**
 * Classic Monopoly-inspired sculpted metallic pewter tokens themed for the Black Sea region.
 * Uses a brushed silver/pewter body with specular highlights and bevel shading, seated on a
 * player-colored enamel rim so players remain immediately distinguishable on the board.
 */
export function TokenIcon({ token, color, size = 24, className = '' }: TokenIconProps) {
  const gradId = `mp-metal-${token}`;
  const darkId = `mp-dark-${token}`;
  const svgSize = Math.round(size * 0.78);

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 24%, #ffffff55 0%, ${color} 62%, #00000066 100%)`,
        boxShadow:
          '0 2px 5px rgba(0,0,0,0.48), inset 0 1px 1.5px rgba(255,255,255,0.55), inset 0 -1.5px 2px rgba(0,0,0,0.35)',
        border: '1.5px solid rgba(250,247,238,0.92)',
      }}
    >
      <svg
        viewBox="0 0 32 32"
        width={svgSize}
        height={svgSize}
        aria-hidden="true"
        className="drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.55)]"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="32%" stopColor="#e5e8eb" />
            <stop offset="68%" stopColor="#9fa8b0" />
            <stop offset="100%" stopColor="#656f78" />
          </linearGradient>
          <linearGradient id={darkId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b8c0c7" />
            <stop offset="100%" stopColor="#4c555e" />
          </linearGradient>
        </defs>

        {token === 'cay' && (
          <g stroke="#2a3137" strokeWidth="1" strokeLinejoin="round">
            {/* Classic saucer */}
            <ellipse cx="16" cy="25.5" rx="10.5" ry="2.8" fill={`url(#${darkId})`} />
            <ellipse cx="16" cy="24.6" rx="8.2" ry="1.6" fill="#eef1f3" strokeWidth="0.6" />
            {/* Tulip glass (ince belli) sculpted pewter silhouette */}
            <path
              d="M10.2 6.8 H21.8 C21.2 10.6 18.8 12.2 19.2 14.8 C19.8 17.8 21.6 20.4 19.6 23.6 C18.5 24.4 13.5 24.4 12.4 23.6 C10.4 20.4 12.2 17.8 12.8 14.8 C13.2 12.2 10.8 10.6 10.2 6.8 Z"
              fill={`url(#${gradId})`}
            />
            {/* Rim & specular glass shine */}
            <ellipse cx="16" cy="6.8" rx="5.8" ry="1.5" fill="#d9dfe4" />
            <path d="M13 10.5 C14.5 14 13.8 18 13.2 21" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <ellipse cx="16" cy="18.6" rx="3.4" ry="0.9" fill="#59626b" opacity="0.4" stroke="none" />
          </g>
        )}

        {token === 'taka' && (
          <g stroke="#242b31" strokeWidth="1" strokeLinejoin="round">
            {/* Sculpted keel hull like Monopoly Battleship */}
            <path
              d="M3.5 18.5 L28.5 17 L25.2 23.5 H6.5 L3.5 18.5 Z"
              fill={`url(#${gradId})`}
            />
            <path d="M5.2 20.6 H26.2" fill="none" stroke="#3c454d" strokeWidth="0.9" />
            {/* Cabin deck */}
            <path d="M9.5 18 L11 13.8 H18.5 L19.8 17.5 Z" fill={`url(#${darkId})`} />
            {/* Mast & angled Karadeniz lateen sail */}
            <line x1="15.5" y1="14" x2="15.5" y2="4.5" stroke="#2f373e" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M16.2 5.4 L25.6 14.8 L16.2 14.2 Z" fill={`url(#${gradId})`} />
            <path d="M15 7.2 L9.2 13.2 L15 13 Z" fill="#cfd6dc" />
            {/* Wave rim highlight */}
            <path d="M5.2 25.4 C7.8 24.1 10.4 26.5 13 25.3 C15.6 24.1 18.2 26.5 20.8 25.3 C23.4 24.1 25.5 25.8 27 25.2" fill="none" stroke="#e8edf2" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
          </g>
        )}

        {token === 'kemence' && (
          <g stroke="#242b31" strokeWidth="1" strokeLinejoin="round" transform="rotate(-38 16 16)">
            {/* Headstock / pegbox */}
            <rect x="13.2" y="3" width="5.6" height="4.8" rx="1.2" fill={`url(#${darkId})`} />
            <circle cx="11.8" cy="4.6" r="1.1" fill="#e6eaee" />
            <circle cx="20.2" cy="4.6" r="1.1" fill="#e6eaee" />
            <circle cx="11.8" cy="7.2" r="1.1" fill="#e6eaee" />
            {/* Neck */}
            <rect x="14.2" y="7.5" width="3.6" height="6.2" fill={`url(#${gradId})`} />
            {/* Classic tapered Karadeniz kemence soundbox */}
            <path
              d="M12.2 13.4 H19.8 C20.8 18 20.4 24 18.6 27.6 H13.4 C11.6 24 11.2 18 12.2 13.4 Z"
              fill={`url(#${gradId})`}
            />
            {/* Soundholes */}
            <path d="M13.6 18.5 C13.2 20 13.2 21.5 13.6 22.8" fill="none" stroke="#2c333a" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M18.4 18.5 C18.8 20 18.8 21.5 18.4 22.8" fill="none" stroke="#2c333a" strokeWidth="1.1" strokeLinecap="round" />
            {/* Strings */}
            <line x1="15.1" y1="7" x2="15.1" y2="26.2" stroke="#303840" strokeWidth="0.65" />
            <line x1="16" y1="7" x2="16" y2="26.2" stroke="#303840" strokeWidth="0.65" />
            <line x1="16.9" y1="7" x2="16.9" y2="26.2" stroke="#303840" strokeWidth="0.65" />
            {/* Tailpiece & button */}
            <rect x="14.7" y="25.6" width="2.6" height="2.4" rx="0.5" fill="#465058" />
          </g>
        )}

        {token === 'kasket' && (
          <g stroke="#242b31" strokeWidth="1" strokeLinejoin="round">
            {/* Classic flat cap crown — Monopoly Top Hat cousin */}
            <path
              d="M4.5 19.2 C5 12.4 11.5 8.8 19.2 9.4 C24.6 9.8 27.8 13.2 26.8 18.2 C25.6 19.4 20.5 20.6 12.5 20.8 Z"
              fill={`url(#${gradId})`}
            />
            {/* Front visor brim */}
            <path
              d="M3.2 19.4 C5.5 17.6 11.8 17.6 16.5 19.2 C19.8 20.4 17.6 23.2 11.2 23 C6 22.8 3.2 21.2 3.2 19.4 Z"
              fill={`url(#${darkId})`}
            />
            {/* Top button */}
            <circle cx="17.5" cy="9.4" r="1.4" fill="#e9edf0" />
            {/* Classic stitched seam sheen */}
            <path d="M8.5 15.8 C12.5 11.6 19.5 11.4 24.2 13.8" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
            <ellipse cx="16.5" cy="24.5" rx="10.5" ry="1.8" fill="#182026" opacity="0.28" stroke="none" />
          </g>
        )}

        {token === 'findik' && (
          <g stroke="#242b31" strokeWidth="1" strokeLinejoin="round">
            {/* Plump sculpted pewter hazelnut */}
            <path
              d="M16 5.2 C17.8 8.4 25.4 11 25.4 18.4 C25.4 23.6 21.4 27 16 27 C10.6 27 6.6 23.6 6.6 18.4 C6.6 11 14.2 8.4 16 5.2 Z"
              fill={`url(#${gradId})`}
            />
            {/* Textured base cap */}
            <path
              d="M7.6 21.5 C10.4 20.2 13 20.8 16 20.8 C19 20.8 21.6 20.2 24.4 21.5 C23.2 25.2 20 27 16 27 C12 27 8.8 25.2 7.6 21.5 Z"
              fill={`url(#${darkId})`}
            />
            {/* Vertical sheen highlight */}
            <path d="M12.2 12.2 C10.2 15 10.2 18.2 11.2 20" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <path d="M15.8 5.2 L16.2 3.4" stroke="#363f47" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}

        {token === 'jip' && (
          <g stroke="#242b31" strokeWidth="1" strokeLinejoin="round">
            {/* Classic Monopoly Roadster / Karadeniz Highland 4x4 silhouette */}
            <path
              d="M4.2 16.5 L6.8 11.2 H18.8 L22.2 15.2 L27.6 16.2 C28.2 16.3 28.6 17 28.6 17.8 V21.2 H4.2 V16.5 Z"
              fill={`url(#${gradId})`}
            />
            {/* Roof rack bar */}
            <line x1="7.5" y1="9.8" x2="17.8" y2="9.8" stroke="#2f373e" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="9.2" y1="9.8" x2="9.2" y2="11.2" stroke="#2f373e" strokeWidth="1" />
            <line x1="16" y1="9.8" x2="16" y2="11.2" stroke="#2f373e" strokeWidth="1" />
            {/* Windows */}
            <path d="M8.2 12.6 H12.4 V15.4 H7 Z" fill="#46515b" strokeWidth="0.7" />
            <path d="M13.6 12.6 H17.8 L20.2 15.4 H13.6 Z" fill="#46515b" strokeWidth="0.7" />
            {/* Rear spare tire */}
            <rect x="2.2" y="15.2" width="2.2" height="5" rx="0.8" fill={`url(#${darkId})`} />
            {/* Sculpted wheels */}
            <circle cx="9.6" cy="21.8" r="3.4" fill="#3a434b" />
            <circle cx="9.6" cy="21.8" r="1.5" fill="#e9edf1" strokeWidth="0.6" />
            <circle cx="22.8" cy="21.8" r="3.4" fill="#3a434b" />
            <circle cx="22.8" cy="21.8" r="1.5" fill="#e9edf1" strokeWidth="0.6" />
          </g>
        )}
      </svg>
    </span>
  );
}
