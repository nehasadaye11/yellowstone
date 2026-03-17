import { EcosystemState } from '../hooks/useSimulation';
import { Play, Pause, RotateCcw, Skull, TreePine } from 'lucide-react';

interface Props {
  state: EcosystemState;
  setWolves: (count: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  isRunning: boolean;
}

export function ControlPanel({ state, setWolves, start, pause, reset, isRunning }: Props) {
  return (
    <div className="flex flex-col gap-6 p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl text-white">
      <h2 className="text-xl font-bold text-center text-emerald-300 tracking-wide">System Controls</h2>
      
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-semibold text-emerald-100">Wolf Population</span>
            <span className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-sm font-bold border border-emerald-500/30">
              {state.wolves}
            </span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="50" 
            value={state.wolves} 
            onChange={(e) => setWolves(parseInt(e.target.value))}
            className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
          />
        </label>
        <div className="flex justify-between text-xs text-emerald-200/60 font-medium px-1">
          <span>0</span>
          <span>50</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-2">
        <button 
          onClick={isRunning ? pause : start}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all active:scale-95 shadow-lg ${isRunning ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white' : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white'}`}
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button 
          onClick={reset}
          className="flex items-center justify-center gap-2 py-3 px-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-bold transition-all active:scale-95 text-white shadow-lg"
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </div>

      <div className="mt-2 flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-emerald-200/80 uppercase tracking-wider mb-1">Scenarios</h3>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => setWolves(0)}
            className="flex flex-col items-center justify-center gap-2 py-3 px-2 bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/50 rounded-xl transition-all active:scale-95 text-xs font-semibold text-white group"
          >
            <Skull size={20} className="text-rose-400 group-hover:text-rose-300" />
            Exterminate
          </button>
          <button 
            onClick={() => setWolves(14)}
            className="flex flex-col items-center justify-center gap-2 py-3 px-2 bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-500/50 rounded-xl transition-all active:scale-95 text-xs font-semibold text-white group"
          >
            <TreePine size={20} className="text-emerald-400 group-hover:text-emerald-300" />
            Reintroduce
          </button>
        </div>
      </div>
    </div>
  );
}
