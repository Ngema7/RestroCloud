import { LogoMark } from '@/components/common/Logo';

// Decorative QR-like pattern (not a scannable code).
const SIZE = 21;
const FINDERS = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]];
const cell = (x, y) => {
  for (const [ox, oy] of FINDERS) {
    const ex = x - ox; const ey = y - oy;
    if (ex >= 0 && ex < 7 && ey >= 0 && ey < 7) {
      const ring = ex === 0 || ex === 6 || ey === 0 || ey === 6;
      const core = ex >= 2 && ex <= 4 && ey >= 2 && ey <= 4;
      return ring || core;
    }
  }
  return ((x * 7 + y * 13 + x * y) % 5) < 2;
};

export default function QrStand({ className = '' }) {
  const cells = [];
  for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) if (cell(x, y)) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  return (
    <div className={`flex flex-col items-center ${className}`} aria-hidden="true">
      <div className="w-full rounded-xl border border-white/70 bg-white/85 p-3 text-center shadow-lift backdrop-blur-sm sm:p-4">
        <div className="flex items-center justify-center gap-1.5 text-sm font-extrabold sm:text-base">
          <LogoMark className="h-5 w-5 sm:h-6 sm:w-6" />Restro<span className="-ml-1.5 text-teal">Cloud</span>
        </div>
        <p className="mt-2 text-[10px] font-bold leading-tight sm:text-xs">Scan to View Menu<br />&amp; Order</p>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto mt-2 w-3/4 fill-navy" shapeRendering="crispEdges">{cells}</svg>
        <p className="mt-2 text-[10px] font-semibold sm:text-xs">Table No. 12</p>
      </div>
      <div className="h-3 w-[110%] rounded-sm bg-gradient-to-b from-amber-900 to-amber-950" />
    </div>
  );
}
