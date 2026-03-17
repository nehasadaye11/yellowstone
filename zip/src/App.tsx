/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Network, X } from 'lucide-react';
import { useSimulation } from './hooks/useSimulation';
import { SimulationCanvas } from './components/SimulationCanvas';
import { ControlPanel } from './components/ControlPanel';
import { MetricsPanel } from './components/MetricsPanel';
import { ElementsGallery } from './components/ElementsGallery';
import { SystemDiagram } from './components/SystemDiagram';
import { NarrationToasts, type NarrationToast } from './components/NarrationToasts';

export default function App() {
  const simulation = useSimulation();
  const [isMetricsOpen, setIsMetricsOpen] = useState(false);
  const [isDiagramOpen, setIsDiagramOpen] = useState(false);
  const [toasts, setToasts] = useState<NarrationToast[]>([]);
  const prevRef = useRef(simulation.state);
  const firedRef = useRef<Record<string, boolean>>({});

  const pushToast = useCallback((title: string, message: string, key?: string) => {
    if (key) {
      if (firedRef.current[key]) return;
      firedRef.current[key] = true;
    }
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setToasts(prev => [...prev.slice(-2), { id, title, message }]); // keep last 3
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Narration based on ecosystem milestones + wolf changes
  useEffect(() => {
    const prev = prevRef.current;
    const cur = simulation.state;

    if (prev.wolves !== cur.wolves) {
      if (prev.wolves === 0 && cur.wolves > 0) {
        pushToast(
          'Wolves reintroduced',
          'Elk start avoiding the riverbanks and moving more. This reduces grazing pressure near the water.',
          'wolves_on',
        );
      } else if (prev.wolves > 0 && cur.wolves === 0) {
        // reset milestone flags so reintroduction narrates again next time
        firedRef.current = {};
        pushToast(
          'Wolves removed',
          'Elk concentrate near the riverbanks. Overgrazing increases and riverbanks begin to destabilize.',
          'wolves_off',
        );
      } else {
        pushToast(
          'Wolf population changed',
          `Wolves: ${prev.wolves} → ${cur.wolves}. More wolves increase hunting pressure and elk movement.`,
        );
      }
    }

    // Vegetation milestones
    if (prev.vegetation < 35 && cur.vegetation >= 35) {
      pushToast(
        'Vegetation recovering',
        'With elk moving away from the riverbanks, grasses and plants begin to regrow along the water.',
        'veg_35',
      );
    }
    if (prev.vegetation < 60 && cur.vegetation >= 60) {
      pushToast(
        'Riverbank turns green',
        'Riverbank vegetation is now strong enough to stabilize soil and reduce erosion.',
        'veg_60',
      );
    }

    // River stability milestones
    if (prev.riverStability < 55 && cur.riverStability >= 55) {
      pushToast(
        'River stabilizing',
        'As banks stabilize, the river narrows and becomes more defined (up to a capped point).',
        'river_55',
      );
    }

    // Beavers / dams / wetlands milestones
    if (prev.beavers === 0 && cur.beavers > 0) {
      pushToast(
        'Beavers return',
        'More riverbank plants support beavers. They appear near the river and begin dam building.',
        'beavers_on',
      );
    }
    if (prev.wetlands < 25 && cur.wetlands >= 25) {
      pushToast(
        'Wetlands forming',
        'Beaver dams slow the river and spread water out, forming wetlands around the dam.',
        'wet_25',
      );
    }
    if (prev.birds < 8 && cur.birds >= 8) {
      pushToast(
        'Other species return',
        'Wetlands and healthier riverbanks provide habitat—birds increase and the ecosystem becomes richer.',
        'birds_8',
      );
    }

    prevRef.current = cur;
  }, [simulation.state, pushToast]);

  return (
    <div className="w-screen h-screen bg-sky-100 overflow-hidden relative" style={{ fontFamily: '"Poppins", sans-serif' }}>
      {/* Full screen canvas */}
      <div className="absolute inset-0 z-0">
        <SimulationCanvas state={simulation.state} animals={simulation.animals} />
      </div>

      {/* Elements Gallery */}
      <ElementsGallery />

      {/* System diagram button */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none">
        <button
          onClick={() => setIsDiagramOpen(true)}
          className="pointer-events-auto bg-black/60 backdrop-blur-md border border-white/20 text-white px-5 py-2 rounded-full shadow-lg hover:bg-black/80 transition-all text-sm font-semibold tracking-wide flex items-center gap-2"
        >
          <Network size={16} className="opacity-90" />
          System diagram
        </button>
      </div>

      {/* Metrics panel on the left */}
      <div className="absolute top-1/2 left-4 -translate-y-1/2 z-10 pointer-events-none">
        {!isMetricsOpen && (
          <button
            onClick={() => setIsMetricsOpen(true)}
            className="pointer-events-auto bg-black/70 backdrop-blur-xl border border-white/20 text-white px-5 py-2 rounded-full shadow-xl hover:bg-black/90 transition-all text-sm font-semibold tracking-wide flex items-center gap-2"
          >
            <Activity size={16} className="opacity-90" />
            Ecosystem metric
          </button>
        )}
        {isMetricsOpen && (
          <div className="pointer-events-auto w-[340px] max-h-[80vh] bg-black/75 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
              <h2 className="text-sm font-semibold text-cyan-300 tracking-wide">
                Ecosystem Metrics
              </h2>
              <button
                onClick={() => setIsMetricsOpen(false)}
                className="text-white/70 hover:text-white text-xs font-medium bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition-all flex items-center gap-2"
              >
                <X size={14} className="opacity-90" />
                Close
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <MetricsPanel history={simulation.history} />
            </div>
          </div>
        )}
      </div>

      {/* Floating UI on the right */}
      <div className="absolute top-4 right-4 bottom-4 w-[350px] z-10 flex flex-col gap-4 pointer-events-none">
        {/* Title */}
        <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl p-4 shadow-2xl pointer-events-auto">
          <h1 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300 drop-shadow-lg tracking-wide text-center">
            Yellowstone 3D
          </h1>
        </div>

        <div className="shrink-0 pointer-events-auto">
          <ControlPanel 
            state={simulation.state}
            setWolves={simulation.setWolves}
            start={simulation.start}
            pause={simulation.pause}
            reset={simulation.reset}
            isRunning={simulation.isRunning}
          />
        </div>
      </div>

      <SystemDiagram open={isDiagramOpen} onClose={() => setIsDiagramOpen(false)} />
      <NarrationToasts toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
