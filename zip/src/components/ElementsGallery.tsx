import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Wolf, Elk, Beaver, Coyote, Bird, TreePreview, RiverPreview } from './SimulationCanvas';

const elements = [
  { name: 'Wolf', component: <Wolf isPreview />, color: 'text-gray-400', desc: 'Apex predator. Controls elk population and alters their behavior.' },
  { name: 'Elk', component: <Elk isPreview />, color: 'text-amber-600', desc: 'Primary herbivore. Overgrazes vegetation if left unchecked by wolves.' },
  { name: 'Beaver', component: <Beaver isPreview />, color: 'text-amber-800', desc: 'Ecosystem engineer. Builds dams that create wetlands and stabilize rivers.' },
  { name: 'Coyote', component: <Coyote isPreview />, color: 'text-orange-400', desc: 'Mesopredator. Population is kept in check by wolves.' },
  { name: 'Bird', component: <Bird isPreview />, color: 'text-blue-400', desc: 'Returns when vegetation and trees recover along the riverbanks.' },
  { name: 'Vegetation', component: <TreePreview />, color: 'text-emerald-400', desc: 'Grasses and trees. Thrives when elk are kept moving by predators.' },
  { name: 'River', component: <RiverPreview />, color: 'text-sky-400', desc: 'Narrows and deepens when stabilized by vegetation and beaver dams.' },
];

function ModelPreview({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-24 bg-black/40 rounded-xl overflow-hidden mb-3 border border-white/5 relative">
      <Canvas camera={{ position: [2, 2, 2], fov: 40 }}>
        <ambientLight intensity={1} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <group position={[0, -0.2, 0]}>
          {children}
        </group>
      </Canvas>
    </div>
  );
}

export function ElementsGallery() {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-black/60 backdrop-blur-md border border-white/20 text-white px-6 py-2 rounded-full flex items-center gap-2 hover:bg-black/80 transition-all shadow-lg"
      >
        <span className="font-semibold tracking-wide">Ecosystem elements</span>
        <ChevronDown size={18} className="opacity-90" />
      </button>
    );
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-11/12 max-w-5xl bg-black/80 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col transition-all">
      <div className="flex justify-between items-center p-4 border-b border-white/10">
        <h2 className="text-white font-bold text-lg tracking-wide pl-2">Ecosystem Elements</h2>
        <button 
          onClick={() => setIsOpen(false)}
          className="text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
          aria-label="Close ecosystem elements"
        >
          <ChevronUp size={20} />
        </button>
      </div>
      <div className="flex overflow-x-auto p-6 gap-4 snap-x hide-scrollbar">
        {elements.map((el, i) => {
          return (
            <div key={i} className="snap-center shrink-0 w-64 bg-white/5 border border-white/10 rounded-2xl p-5 flex flex-col hover:bg-white/10 transition-colors">
              {el.component ? (
                <ModelPreview>{el.component}</ModelPreview>
              ) : (
                <div className="w-full h-24 bg-black/40 rounded-xl overflow-hidden mb-3 border border-white/5 flex items-center justify-center">
                  {el.icon && <el.icon size={48} className={el.color} />}
                </div>
              )}
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-white font-semibold text-lg">{el.name}</h3>
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                {el.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
