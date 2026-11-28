import React from 'react';
import { Zap, BatteryCharging, BatteryMedium, ShieldAlert, Cpu } from 'lucide-react';

export default function BatteryVisualizer({
  soc = 75,
  capacity = 40,
  efficiency = 7.0,
  brand = 'Tata Motors',
  model = 'Nexon EV Max',
  onSocChange,
  interactive = false,
  isCharging = false,
}) {
  const remainingEnergy = Math.round(((capacity * soc) / 100) * 10) / 10;
  const estimatedRange = Math.round(remainingEnergy * efficiency);

  // Dynamic color depending on SOC: 0-20 red, 21-40 orange, 41-70 yellow, 71-100 green
  const getColor = () => {
    if (soc <= 20) return { stroke: '#EF4444', fill: 'from-rose-500 to-red-600', text: 'text-rose-400', badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30' };
    if (soc <= 40) return { stroke: '#F97316', fill: 'from-orange-500 to-amber-600', text: 'text-orange-400', badge: 'bg-orange-500/10 text-orange-300 border-orange-500/30' };
    if (soc <= 70) return { stroke: '#EAB308', fill: 'from-yellow-400 to-amber-500', text: 'text-yellow-400', badge: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30' };
    return { stroke: '#10B981', fill: 'from-teal-400 to-emerald-500', text: 'text-emerald-400', badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' };
  };

  const theme = getColor();

  return (
    <div className="bg-[#0F1B2D] border border-[#1E3A5F] rounded-2xl p-6 relative overflow-hidden shadow-sm">
      {/* Background subtle tint */}
      <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-teal-500/5 blur-3xl pointer-events-none" />

      {/* Vehicle details & status badge */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">{brand}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30 font-medium">Configured EV</span>
          </div>
          <h3 className="text-lg font-bold text-white tracking-tight">{model}</h3>
        </div>

        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${theme.badge}`}>
          {isCharging ? (
            <>
              <BatteryCharging className="w-3.5 h-3.5 animate-pulse text-teal-400" />
              <span>Charging Active</span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5" />
              <span>{soc <= 20 ? 'Critical Battery' : soc <= 40 ? 'Low Battery' : 'Drive Ready'}</span>
            </>
          )}
        </div>
      </div>

      {/* Main visualization grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Animated Battery Graphic */}
        <div className="md:col-span-5 flex flex-col items-center justify-center">
          <div className="relative w-44 h-24 bg-[#060D1A] rounded-2xl border-2 border-[#1E3A5F] p-2 shadow-inner flex items-center">
            {/* Battery Positive Terminal */}
            <div className="absolute -right-3 w-2.5 h-10 bg-[#1E3A5F] rounded-r-md top-1/2 -translate-y-1/2" />

            {/* Inner cell container */}
            <div className="w-full h-full rounded-xl bg-[#0B1121] relative overflow-hidden p-1 flex items-center border border-[#1E3A5F]">
              {/* Fill bar */}
              <div
                className={`h-full rounded-lg bg-gradient-to-r ${theme.fill} transition-all duration-700 relative`}
                style={{ width: `${Math.max(6, soc)}%` }}
              >
                <div className="absolute inset-0 bg-white/20 opacity-30 animate-pulse rounded-lg" />
              </div>

              {/* Centered Big Percentage */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-mono">
                  {Math.round(soc)}%
                </span>
              </div>
            </div>
          </div>

          <span className="text-[11px] text-slate-400 mt-2 font-mono">
            Pack State of Charge (SOC)
          </span>
        </div>

        {/* Telemetry Numbers */}
        <div className="md:col-span-7 grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Usable Energy</span>
            <div className="text-xl font-black text-slate-100 font-mono mt-0.5">
              {remainingEnergy} <span className="text-xs font-normal text-slate-500">kWh</span>
            </div>
            <span className="text-[10px] text-slate-500 block">of {capacity} kWh pack</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Estimated Range</span>
            <div className="text-xl font-black text-teal-400 font-mono mt-0.5">
              {estimatedRange} <span className="text-xs font-normal text-slate-500">km</span>
            </div>
            <span className="text-[10px] text-slate-500 block">@ {efficiency} km/kWh</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Consumption</span>
            <div className="text-xl font-black text-slate-100 font-mono mt-0.5">
              {Math.round(1000 / (efficiency || 7))} <span className="text-xs font-normal text-slate-500">Wh/km</span>
            </div>
            <span className="text-[10px] text-slate-500 block">WLTP rated cycle</span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Health Status</span>
            <div className="text-sm font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Optimal Cell SOH</span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">98.2% pack health</span>
          </div>
        </div>
      </div>

      {/* Optional Interactive Slider */}
      {interactive && onSocChange && (
        <div className="mt-5 pt-4 border-t border-[#1E3A5F]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">Adjust SOC for Range Simulation:</span>
            <span className="font-mono font-bold text-teal-400">{soc}%</span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value={soc}
            onChange={(e) => onSocChange(parseFloat(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none cursor-pointer"
            style={{ accentColor: '#0D9488' }}
          />
        </div>
      )}
    </div>
  );
}
