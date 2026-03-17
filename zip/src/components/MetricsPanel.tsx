import { EcosystemState } from '../hooks/useSimulation';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  history: EcosystemState[];
}

export function MetricsPanel({ history }: Props) {
  const latest = history[history.length - 1] || {} as EcosystemState;

  return (
    <div className="flex flex-col gap-4 p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl text-white h-full overflow-y-auto">
      <h2 className="text-xl font-bold text-center text-cyan-300 tracking-wide mb-2">Ecosystem Metrics</h2>
      
      <div className="h-32 w-full mb-2 bg-black/20 rounded-xl p-2 border border-white/10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={[0, 500]} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
            <Line type="monotone" dataKey="elk" stroke="#f59e0b" strokeWidth={3} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="wolves" stroke="#9ca3af" strokeWidth={3} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex justify-between text-xs font-semibold mt-2 px-2">
          <span className="text-amber-400">Elk: {latest.elk}</span>
          <span className="text-gray-300">Wolves: {latest.wolves}</span>
        </div>
      </div>

      <div className="h-32 w-full mb-2 bg-black/20 rounded-xl p-2 border border-white/10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <XAxis dataKey="time" hide />
            <YAxis hide domain={[0, 100]} />
            <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', fontSize: '12px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
            <Line type="monotone" dataKey="vegetation" stroke="#10b981" strokeWidth={3} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex justify-between text-xs font-semibold mt-2 px-2">
          <span className="text-emerald-400">Vegetation: {latest.vegetation}%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-2">
        <div className="flex flex-col items-center justify-center border border-white/10 p-4 bg-black/20 rounded-2xl">
          <span className="text-white/60 text-xs font-semibold mb-1 uppercase tracking-wider">Beavers</span>
          <span className="text-amber-600 font-bold text-2xl">{latest.beavers}</span>
        </div>
        <div className="flex flex-col items-center justify-center border border-white/10 p-4 bg-black/20 rounded-2xl">
          <span className="text-white/60 text-xs font-semibold mb-1 uppercase tracking-wider">Coyotes / Birds</span>
          <span className="text-orange-300 font-bold text-2xl">{latest.coyotes} / {latest.birds}</span>
        </div>
        <div className="flex flex-col border border-white/10 p-4 col-span-2 bg-black/20 rounded-2xl">
          <span className="text-white/60 text-xs font-semibold mb-3 uppercase tracking-wider text-center">River Stability</span>
          <div className="w-full bg-black/40 h-4 rounded-full overflow-hidden border border-white/5">
            <div className="bg-gradient-to-r from-sky-500 to-blue-500 h-full transition-all duration-500 rounded-full" style={{ width: `${latest.riverStability}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
