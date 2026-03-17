import { Hand, RefreshCcw, X } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SystemDiagram({ open, onClose }: Props) {
  if (!open) return null;

  const containerRef = useRef<HTMLDivElement>(null);
  const isPanningRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    const { clientX, clientY } = e;

    const delta = -e.deltaY;
    const factor = delta > 0 ? 1.08 : 1 / 1.08;

    setView(v => {
      const nextScale = clamp(v.scale * factor, 0.65, 2.4);

      if (!rect) return { ...v, scale: nextScale };

      // Zoom towards cursor position
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const dx = cx - v.x;
      const dy = cy - v.y;
      const ratio = nextScale / v.scale;

      return {
        x: cx - dx * ratio,
        y: cy - dy * ratio,
        scale: nextScale,
      };
    });
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    isPanningRef.current = true;
    lastRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isPanningRef.current || !lastRef.current) return;
    const dx = e.clientX - lastRef.current.x;
    const dy = e.clientY - lastRef.current.y;
    lastRef.current = { x: e.clientX, y: e.clientY };
    setView(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    isPanningRef.current = false;
    lastRef.current = null;
    try {
      (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }, []);

  const resetView = useCallback(() => setView({ x: 0, y: 0, scale: 1 }), []);

  const transformStyle = useMemo(
    () => ({
      transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
      transformOrigin: '0 0',
    }),
    [view.x, view.y, view.scale],
  );

  return (
    <div className="absolute inset-0 z-30 pointer-events-none">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
        onClick={onClose}
        role="button"
        tabIndex={-1}
        aria-label="Close system diagram"
      />

      <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
        <div className="w-full max-w-[95vw] max-h-[92vh] bg-black/80 border border-white/20 rounded-3xl shadow-2xl overflow-hidden pointer-events-auto flex flex-col">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <div>
              <h2 className="text-white font-bold text-lg tracking-wide">System diagram</h2>
              <p className="text-white/70 text-sm">
                How wolves trigger the Yellowstone trophic cascade in this simulation.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetView}
                className="text-white/70 hover:text-white text-xs font-medium bg-white/10 hover:bg-white/20 px-3 py-2 rounded-full transition-colors flex items-center gap-2"
              >
                <RefreshCcw size={14} className="opacity-90" />
                Reset view
              </button>
              <button
                onClick={onClose}
                className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
                aria-label="Close system diagram"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="p-5 flex-1 min-h-0">
            <div
              ref={containerRef}
              className="bg-black/30 border border-white/10 rounded-2xl overflow-hidden h-full select-none touch-none"
              onWheel={onWheel}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              role="application"
              aria-label="System diagram canvas (pan and zoom)"
              style={{ cursor: 'grab' }}
            >
              <div className="w-full h-full" style={{ overflow: 'hidden' }}>
                <div className="absolute right-8 top-[86px] z-10 pointer-events-none hidden md:flex items-center gap-2 text-white/60 text-xs bg-black/40 border border-white/10 px-3 py-2 rounded-full">
                  <Hand size={14} className="opacity-90" />
                  Drag to pan, scroll to zoom
                </div>
                <div style={transformStyle}>
                  <svg viewBox="0 0 1600 960" width={1600} height={960}>
                <defs>
                  <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="rgba(2,6,23,0.85)" />
                    <stop offset="50%" stopColor="rgba(15,23,42,0.82)" />
                    <stop offset="100%" stopColor="rgba(2,6,23,0.85)" />
                  </linearGradient>

                  <linearGradient id="strokeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(52,211,153,0.9)" />
                    <stop offset="50%" stopColor="rgba(34,211,238,0.9)" />
                    <stop offset="100%" stopColor="rgba(16,185,129,0.9)" />
                  </linearGradient>

                  <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="rgba(34,211,238,0.25)" />
                    <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="rgba(16,185,129,0.18)" />
                  </filter>

                  <marker id="arrowThin" markerWidth="10" markerHeight="10" refX="8.5" refY="5" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" fill="rgba(226,232,240,0.9)" />
                  </marker>
                </defs>

                {/* Outer boundary (everything except ecosystem panel) */}
                <rect
                  x="40"
                  y="40"
                  width="1520"
                  height="880"
                  rx="28"
                  fill="rgba(0,0,0,0)"
                  stroke="rgba(255,255,255,0.10)"
                  strokeWidth="2"
                />

                {/* Ecosystem panel (keep this as the ecosystem area) */}
                <rect x="60" y="190" width="1280" height="560" rx="22" fill="url(#panelGrad)" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
                <rect x="80" y="210" width="1240" height="520" rx="18" fill="none" stroke="rgba(34,211,238,0.12)" strokeWidth="2" />

                {/* Nodes: simple circles */}
                <g fontFamily="Poppins, ui-sans-serif, system-ui" fill="none" stroke="url(#strokeGrad)" strokeWidth="2.6" filter="url(#glow)">
                  {/* Humans */}
                  <circle cx="190" cy="110" r="60" fill="rgba(2,6,23,0.65)" stroke="rgba(255,255,255,0.22)" />
                  {/* Wolves */}
                  <circle cx="190" cy="320" r="74" fill="rgba(2,6,23,0.55)" stroke="url(#strokeGrad)" />
                  {/* Elks */}
                  <circle cx="540" cy="320" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(245,158,11,0.7)" />
                  {/* Vegetation */}
                  <circle cx="890" cy="320" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(16,185,129,0.75)" />
                  {/* Riverbank */}
                  <circle cx="890" cy="510" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(34,211,238,0.75)" />
                  {/* River */}
                  <circle cx="890" cy="760" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(14,165,233,0.8)" />
                  {/* Beaver */}
                  <circle cx="1280" cy="510" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(180,83,9,0.78)" />
                  {/* Dams */}
                  <circle cx="1140" cy="660" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(148,163,184,0.8)" />
                  {/* Wetland */}
                  <circle cx="1420" cy="800" r="74" fill="rgba(2,6,23,0.55)" stroke="rgba(56,189,248,0.85)" />
                  {/* Other species */}
                  <circle cx="1500" cy="620" r="64" fill="rgba(2,6,23,0.55)" stroke="rgba(99,102,241,0.85)" />
                </g>

                {/* Labels inside nodes */}
                <g fontFamily="Poppins, ui-sans-serif, system-ui" fill="rgba(255,255,255,0.95)" textAnchor="middle">
                  <text x="190" y="117" fontSize="16" fontWeight="700">Humans</text>

                  <text x="190" y="312" fontSize="16" fontWeight="800">Wolves +</text>
                  <text x="190" y="336" fontSize="11" fill="rgba(226,232,240,0.75)">predation, fear</text>

                  <text x="540" y="312" fontSize="16" fontWeight="800">Elks -</text>
                  <text x="540" y="336" fontSize="11" fill="rgba(226,232,240,0.75)">avoid riverbanks</text>

                  <text x="890" y="306" fontSize="14" fontWeight="800">Vegetation +</text>
                  <text x="890" y="330" fontSize="11" fill="rgba(226,232,240,0.75)">grass + plants</text>
                  <text x="890" y="350" fontSize="10" fill="rgba(226,232,240,0.55)">grow on banks</text>

                  <text x="890" y="502" fontSize="14" fontWeight="800">Riverbank</text>
                  <text x="890" y="526" fontSize="10" fill="rgba(226,232,240,0.6)">stabilizes</text>

                  <text x="890" y="752" fontSize="16" fontWeight="800">River</text>

                  <text x="1280" y="502" fontSize="14" fontWeight="800">Beaver+</text>
                  <text x="1280" y="526" fontSize="10" fill="rgba(226,232,240,0.6)">return to</text>
                  <text x="1280" y="544" fontSize="10" fill="rgba(226,232,240,0.6)">make dam</text>

                  <text x="1140" y="652" fontSize="16" fontWeight="800">Dams</text>

                  <text x="1420" y="792" fontSize="16" fontWeight="800">Wetland</text>

                  <text x="1500" y="612" fontSize="12" fontWeight="800">Other</text>
                  <text x="1500" y="630" fontSize="12" fontWeight="800">species +</text>
                </g>

                {/* Arrows */}
                <g stroke="rgba(226,232,240,0.6)" strokeWidth="2.4" fill="none" markerEnd="url(#arrowThin)">
                  {/* Humans -> Wolves */}
                  <path d="M190 170 L190 235" />

                  {/* Wolves -> Elks */}
                  <path d="M270 320 L460 320" />

                  {/* Elks -> Vegetation */}
                  <path d="M620 320 L810 320" />

                  {/* Vegetation -> Riverbank */}
                  <path d="M890 398 L890 422" />

                  {/* Riverbank -> River */}
                  <path d="M890 584 L890 675" />

                  {/* Beaver -> Riverbank (return to) */}
                  <path d="M1205 510 L965 510" />

                  {/* Beaver -> Vegetation (eat) */}
                  <path d="M1210 470 C1130 390 1040 345 970 330" />

                  {/* Beaver -> Dams */}
                  <path d="M1245 560 L1185 612" />

                  {/* Dams -> River */}
                  <path d="M1045 700 C990 725 940 750 930 760" />

                  {/* Dams -> Wetland */}
                  <path d="M1205 710 L1325 760" />

                  {/* Wetland -> Other species */}
                  <path d="M1455 740 L1485 675" />

                  {/* Elks are hunted by wolves (loop) */}
                  <path d="M540 398 C540 485 375 500 270 462 C210 440 195 392 195 382" />
                </g>

                {/* Link labels (pills so they never blur/overlap lines) */}
                <g fontFamily="Poppins, ui-sans-serif, system-ui" fontSize="12" fontWeight="700">
                  {[
                    { x: 225, y: 210, t: 'reintroduced' },
                    { x: 370, y: 300, t: 'consume' },
                    { x: 715, y: 300, t: 'eat' },
                    { x: 950, y: 420, t: 'stabilizes' },
                    { x: 975, y: 640, t: 'slows down and cleans' },
                    { x: 1100, y: 490, t: 'return to' },
                    { x: 1060, y: 380, t: 'eat' },
                    { x: 1260, y: 600, t: 'build' },
                    { x: 1080, y: 820, t: 'are built on' },
                    { x: 1290, y: 720, t: 'lead to formation' },
                    { x: 1510, y: 735, t: 'support habitats for' },
                    { x: 395, y: 520, t: 'are hunted by' },
                  ].map((l, i) => (
                    <g key={i} transform={`translate(${l.x} ${l.y})`}>
                      <rect x={-6} y={-16} rx={10} ry={10} width={Math.max(80, l.t.length * 7 + 18)} height={22} fill="rgba(2,6,23,0.75)" stroke="rgba(255,255,255,0.12)" />
                      <text x="8" y="0" fill="rgba(248,250,252,0.95)">{l.t}</text>
                    </g>
                  ))}
                </g>

                {/* Big title text */}
                <g fontFamily="Poppins, ui-sans-serif, system-ui" textAnchor="start" filter="url(#glow)">
                  <text x="140" y="690" fontSize="46" fontWeight="900" fill="rgba(110,231,183,0.95)">YELLOWSTONE</text>
                  <text x="140" y="744" fontSize="46" fontWeight="900" fill="rgba(34,211,238,0.90)">ECOSYSTEM &amp;</text>
                  <text x="140" y="798" fontSize="46" fontWeight="900" fill="rgba(110,231,183,0.95)">BIODIVERSITY</text>
                </g>
              </svg>
                </div>
              </div>
            </div>

            <div className="mt-4 text-white/70 text-sm leading-relaxed">
              Use <span className="text-white/90 font-semibold">Exterminate</span> and <span className="text-white/90 font-semibold">Reintroduce</span> to see the cascade:
              wolves → elk behavior → riverbank vegetation → beavers/dams → wetlands → birds.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

