interface DiceViewProps {
  values: [number, number];
  rolling?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const PIP_MAP: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function SingleDie({
  value,
  rolling,
  px,
  angle,
}: {
  value: number;
  rolling?: boolean;
  px: number;
  angle: number;
}) {
  const safeVal = Math.max(1, Math.min(6, Math.round(value)));
  const pips = PIP_MAP[safeVal] ?? PIP_MAP[1];
  const pipSize = Math.max(5, Math.round(px * (safeVal === 1 ? 0.24 : 0.19)));

  return (
    <div
      className={`grid grid-cols-3 grid-rows-3 place-items-center rounded-[22%] p-[13%] relative select-none ${
        rolling ? 'animate-dice-tumble' : 'transition-transform duration-200 ease-out'
      }`}
      style={{
        width: px,
        height: px,
        transform: rolling ? undefined : `rotate(${angle}deg)`,
        background:
          'linear-gradient(145deg, #ffffff 0%, #faf5e8 52%, #e2d5b8 100%)',
        border: '1.5px solid #9f8a5b',
        boxShadow:
          '0 4px 0 #b8a374, 0 7px 14px rgba(0,0,0,0.34), inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -1.5px 2px rgba(130,104,54,0.22)',
      }}
      aria-label={`Zar ${safeVal}`}
    >
      {Array.from({ length: 9 }).map((_, idx) => (
        <span key={idx} className="flex items-center justify-center w-full h-full">
          {pips.includes(idx) && (
            <span
              className="rounded-full"
              style={{
                width: pipSize,
                height: pipSize,
                background:
                  safeVal === 1
                    ? 'radial-gradient(circle at 38% 35%, #e34b45 0%, #b81d18 65%, #7a0f0c 100%)'
                    : 'radial-gradient(circle at 38% 35%, #3a463f 0%, #151e19 65%, #060907 100%)',
                boxShadow:
                  'inset 0 1.5px 2px rgba(0,0,0,0.55), 0 0.5px 0 rgba(255,255,255,0.7)',
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}

export function DiceView({ values, rolling = false, size = 'md' }: DiceViewProps) {
  const px = size === 'sm' ? 32 : size === 'lg' ? 50 : 42;
  return (
    <div className="inline-flex items-center gap-3 py-0.5" aria-live="polite">
      <SingleDie value={values[0]} rolling={rolling} px={px} angle={-5} />
      <SingleDie value={values[1]} rolling={rolling} px={px} angle={6} />
    </div>
  );
}
