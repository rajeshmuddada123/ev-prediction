import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, Cell, AreaChart, Area,
} from 'recharts';
import {
  BatteryCharging, Save, CheckCircle, Car, Sliders, Zap, Info, TrendingUp, BarChart2, Activity,
  Gauge, Shield, ArrowDownRight, ArrowUpRight,
} from 'lucide-react';

function socColor(pct) {
  if (pct <= 20) return '#EF4444';   // Red - Critical
  if (pct <= 40) return '#F97316';   // Orange - Low
  if (pct <= 70) return '#EAB308';   // Yellow - Moderate
  return '#10B981';                  // Green - Healthy
}

function socLabel(pct) {
  if (pct <= 20) return 'Critical (0–20%)';
  if (pct <= 40) return 'Low (21–40%)';
  if (pct <= 70) return 'Moderate (41–70%)';
  return 'Healthy (71–100%)';
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#091122]/95 border border-cyan-500/30 rounded-2xl p-3 text-xs shadow-2xl backdrop-blur-xl">
        <div className="font-bold text-white font-mono mb-1.5 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>{label}</span>
        </div>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full" style={{ background: p.fill || p.color }} />
            <span className="text-slate-400 font-medium">{p.name}:</span>
            <span className="font-mono font-bold text-cyan-300">{p.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function BatteryView({ vehicle, onSaveVehicle }) {
  const [formData, setFormData] = useState({
    brand: vehicle?.brand || 'Tata Motors',
    model: vehicle?.model || 'Nexon EV Max',
    batteryCapacityKwh: vehicle?.batteryCapacityKwh || 40.5,
    currentSocPercentage: vehicle?.currentSocPercentage || 75.0,
    efficiencyKmPerKwh: vehicle?.efficiencyKmPerKwh || 7.2,
    connectorType: vehicle?.connectorType || 'CCS2',
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [predictionData, setPredictionData] = useState([]);
  const [historyData, setHistoryData] = useState([]);

  const presets = [
    { brand: 'Tata Motors', model: 'Nexon EV Max',        capacity: 40.5, efficiency: 7.2, connector: 'CCS2' },
    { brand: 'Tata Motors', model: 'Curvv EV 55',          capacity: 55.0, efficiency: 7.5, connector: 'CCS2' },
    { brand: 'MG',          model: 'ZS EV Long Range',     capacity: 50.3, efficiency: 6.8, connector: 'CCS2' },
    { brand: 'Hyundai',     model: 'Ioniq 5 AWD',          capacity: 72.6, efficiency: 6.5, connector: 'CCS2' },
    { brand: 'Kia',         model: 'EV6 GT-Line',          capacity: 77.4, efficiency: 6.7, connector: 'CCS2' },
    { brand: 'BYD',         model: 'Atto 3',               capacity: 60.5, efficiency: 7.0, connector: 'CCS2' },
    { brand: 'Tesla',       model: 'Model 3 Long Range',   capacity: 78.0, efficiency: 7.8, connector: 'CCS2' },
  ];

  const soc = formData.currentSocPercentage;
  const cap = formData.batteryCapacityKwh;
  const eff = formData.efficiencyKmPerKwh;
  const remainingKwh = Math.round(((cap * soc) / 100) * 10) / 10;
  const estimatedRange = Math.round(remainingKwh * eff);
  const color = socColor(soc);

  // Compute prediction discharge intervals
  useEffect(() => {
    const intervals = [];
    let curSoc = soc;
    for (let i = 0; i <= 5; i++) {
      const label = i === 0 ? 'Current (Now)' : `+${i * 30} min`;
      const consumedKwh = Math.round((soc - curSoc) * (cap / 100) * 10) / 10;
      intervals.push({
        interval: label,
        currentSoc: i === 0 ? Math.round(soc * 10) / 10 : null,
        predictedSoc: Math.max(0, Math.round(curSoc * 10) / 10),
        consumptionKwh: Math.max(0, consumedKwh),
      });
      curSoc = Math.max(0, curSoc - (9.5 * (7.2 / eff)));
    }
    setPredictionData(intervals);

    // Realistic battery telemetry history (last 8 readings)
    const history = [];
    for (let h = 7; h >= 0; h--) {
      const hLabel = h === 0 ? 'Now' : `-${h}h`;
      const baseDischarge = soc + (h * 5.5);
      const simulatedHistoricalSoc = Math.min(100, Math.max(10, baseDischarge));
      history.push({
        time: hLabel,
        soc: Math.round(simulatedHistoricalSoc),
        energyKwh: Math.round(((cap * simulatedHistoricalSoc) / 100) * 10) / 10,
      });
    }
    setHistoryData(history);
  }, [formData.currentSocPercentage, formData.batteryCapacityKwh, formData.efficiencyKmPerKwh]);

  const handleApplyPreset = (p) => {
    setFormData((prev) => ({
      ...prev,
      brand: p.brand,
      model: p.model,
      batteryCapacityKwh: p.capacity,
      efficiencyKmPerKwh: p.efficiency,
      connectorType: p.connector,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await onSaveVehicle(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const consumptionData = predictionData.slice(1).map(d => ({
    name: d.interval,
    'Cumulative Energy Consumed (kWh)': d.consumptionKwh,
  }));

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 font-mono">
            <BatteryCharging className="w-6 h-6 text-cyan-400" />
            <span>BATTERY ANALYTICS &amp; DISCHARGE PREDICTION</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time state of charge (SOC) calibration, dynamic energy consumption analysis, and multi-interval discharge modeling.
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300 font-mono font-bold flex items-center gap-2 shadow-md">
          <Info className="w-3.5 h-3.5 text-cyan-400" />
          <span>Direct Access Mode (Zero Mandatory Login)</span>
        </div>
      </div>

      {/* 2. Top Telemetry KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">State of Charge (SOC)</span>
          <div className="text-4xl font-black font-mono tracking-tight" style={{ color }}>
            {formData.currentSocPercentage}%
          </div>
          <span className="text-[10px] font-mono font-bold block mt-1" style={{ color }}>
            ● {socLabel(formData.currentSocPercentage)}
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Usable Energy</span>
          <div className="text-4xl font-black font-mono tracking-tight text-cyan-300">
            {remainingKwh} <span className="text-xs font-normal text-slate-400">kWh</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            of {formData.batteryCapacityKwh} kWh total capacity
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Estimated Driving Range</span>
          <div className="text-4xl font-black font-mono tracking-tight text-emerald-400">
            {estimatedRange} <span className="text-xs font-normal text-slate-400">km</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            @ rated {formData.efficiencyKmPerKwh} km/kWh
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Energy Consumption Rate</span>
          <div className="text-4xl font-black font-mono tracking-tight text-amber-300">
            {Math.round(1000 / (formData.efficiencyKmPerKwh || 7))} <span className="text-xs font-normal text-slate-400">Wh/km</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            Automotive WLTP test standard
          </span>
        </div>
      </div>

      {/* 3. Main Configuration & Vehicle Preset Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Battery Visualizer & Presets */}
        <div className="lg:col-span-5 space-y-6">
          {/* Futuristic Battery Cell Visualization */}
          <div className="glass-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-black text-white font-mono">{formData.brand} {formData.model}</h3>
                <span className="text-xs text-slate-400 font-mono">{formData.connectorType} Fast DC · {formData.batteryCapacityKwh} kWh</span>
              </div>
              <div className="p-2 rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                <BatteryCharging className="w-5 h-5" />
              </div>
            </div>

            {/* Futuristic Battery Cell Block */}
            <div className="relative w-full h-16 rounded-2xl bg-[#060A14] border-2 border-cyan-500/30 overflow-hidden mb-4 p-1 shadow-inner">
              <div
                className="h-full rounded-xl transition-all duration-700 relative"
                style={{
                  width: `${Math.max(6, formData.currentSocPercentage)}%`,
                  background: `linear-gradient(90deg, ${color}66, ${color})`,
                  boxShadow: `0 0 20px ${color}88`,
                }}
              >
                <div className="absolute inset-0 bg-white/25 opacity-40 animate-pulse rounded-xl" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center font-black text-2xl font-mono text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] pointer-events-none">
                {formData.currentSocPercentage}%
              </div>
            </div>

            {/* Slider */}
            <label className="text-xs font-bold font-mono text-slate-300 block mb-2">
              Adjust Battery SOC: <span className="font-bold" style={{ color }}>{formData.currentSocPercentage}%</span>
            </label>
            <input
              type="range"
              min="1"
              max="100"
              value={formData.currentSocPercentage}
              onChange={(e) => setFormData({ ...formData, currentSocPercentage: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: color }}
            />

            {/* Color-Coded Benchmark Legend */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 mt-4 border-t border-cyan-500/15">
              {[
                { label: '0–20% Critical', color: '#EF4444' },
                { label: '21–40% Low', color: '#F97316' },
                { label: '41–70% Moderate', color: '#EAB308' },
                { label: '71–100% Healthy', color: '#10B981' },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: b.color }} />
                  <span className="text-[10px] font-mono text-slate-400">{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* EV Vehicle Presets */}
          <div className="glass-card rounded-3xl p-5 space-y-3">
            <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Car className="w-4 h-4 text-cyan-400" />
              <span>Select Commercial EV Model Preset</span>
            </h4>
            <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto pr-1">
              {presets.map((p) => {
                const isSelected = formData.model === p.model;
                return (
                  <button
                    key={p.model}
                    onClick={() => handleApplyPreset(p)}
                    className={`text-left p-3 rounded-2xl border text-xs flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/15'
                        : 'bg-[#080E1C] border-cyan-500/15 text-slate-300 hover:border-cyan-500/40 hover:bg-[#0D162C]'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{p.brand} {p.model}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {p.capacity} kWh · {p.efficiency} km/kWh · {p.connector}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 font-mono font-bold text-cyan-300 border border-slate-700">
                      {p.connector}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Vehicle Calibration Form */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-black text-white font-mono uppercase tracking-wider">
                  Vehicle Calibration Parameters
                </h3>
              </div>
              {savedSuccess && (
                <span className="text-xs text-emerald-400 flex items-center gap-1 font-mono font-bold animate-pulse">
                  <CheckCircle className="w-4 h-4" />
                  <span>Saved to Local State</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1.5">Vehicle Brand</label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                  className="dark-input w-full"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1.5">Model Name</label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                  className="dark-input w-full"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1.5">Pack Capacity (kWh)</label>
                <input
                  type="number"
                  step="0.1"
                  min="10"
                  max="150"
                  value={formData.batteryCapacityKwh}
                  onChange={(e) => setFormData({ ...formData, batteryCapacityKwh: parseFloat(e.target.value) || 0 })}
                  className="dark-input w-full font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1.5">Efficiency (km / kWh)</label>
                <input
                  type="number"
                  step="0.1"
                  min="3.0"
                  max="12.0"
                  value={formData.efficiencyKmPerKwh}
                  onChange={(e) => setFormData({ ...formData, efficiencyKmPerKwh: parseFloat(e.target.value) || 0 })}
                  className="dark-input w-full font-mono"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1.5">Charging Connector Standard</label>
                <select
                  value={formData.connectorType}
                  onChange={(e) => setFormData({ ...formData, connectorType: e.target.value })}
                  className="dark-input w-full"
                >
                  <option value="CCS2">CCS2 (Combined Charging System Type 2 - DC Fast)</option>
                  <option value="Type 2">Type 2 (Mennekes - AC Charging)</option>
                  <option value="CHAdeMO">CHAdeMO (Japan DC Fast)</option>
                  <option value="GB/T">GB/T (China Standard DC)</option>
                </select>
              </div>
            </div>

            {/* Calculated Verification Box */}
            <div className="p-4 rounded-2xl bg-[#080E1C] border border-cyan-500/20 grid grid-cols-3 gap-3">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block">Usable Energy</span>
                <span className="text-base font-black text-cyan-300 font-mono">{remainingKwh} kWh</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block">Calculated Range</span>
                <span className="text-base font-black text-emerald-400 font-mono">{estimatedRange} km</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block">Energy Consumption</span>
                <span className="text-base font-black text-amber-300 font-mono">{Math.round(1000 / (formData.efficiencyKmPerKwh || 7))} Wh/km</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.01]"
            >
              <Save className="w-4 h-4" />
              <span>Save Vehicle Configuration &amp; Sync State</span>
            </button>
          </form>
        </div>
      </div>

      {/* 4. Four Interactive Bar & Line Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Color-Coded Battery Percentage Bar Graph (Current vs Predicted) */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-cyan-400" />
              <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Current vs. Predicted SOC Bar Graph
              </h4>
            </div>
            <span className="text-[10px] text-cyan-300 font-mono bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
              30-min Intervals
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Color-coded SOC bars: Red (&le;20%), Orange (21–40%), Yellow (41–70%), Green (71–100%).
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={predictionData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="interval" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<CustomBarTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
              <Bar dataKey="predictedSoc" name="Battery SOC %" radius={[6, 6, 0, 0]} maxBarSize={36}>
                {predictionData.map((entry, index) => (
                  <Cell key={index} fill={socColor(entry.predictedSoc)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Graph 2: Cumulative Energy Consumption Trend */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Cumulative Energy Consumption Trend
              </h4>
            </div>
            <span className="text-[10px] text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              kWh Drawn
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Cumulative energy consumed across driving intervals based on {formData.efficiencyKmPerKwh} km/kWh efficiency.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={consumptionData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `${v} kWh`} />
              <Tooltip
                contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }}
                itemStyle={{ color: '#F1F5F9' }}
              />
              <Bar dataKey="Cumulative Energy Consumed (kWh)" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Graph 3: Historical Battery Trend (Past 8 Hours) */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Historical Battery Telemetry &amp; Level History (Last 8 Hours)
              </h4>
            </div>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
              Stored Readings
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Historical battery state of charge (SOC %) and energy trajectory recorded during previous operating sessions.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="batteryHistoryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }}
                itemStyle={{ color: '#F1F5F9' }}
              />
              <Area type="monotone" dataKey="soc" name="Battery SOC %" stroke="#10B981" strokeWidth={2.5} fill="url(#batteryHistoryGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
