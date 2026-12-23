import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { api } from '../api/client';
import {
  Sun, Zap, TrendingUp, Sliders, CheckCircle, CloudSun, Info, Leaf, RefreshCw,
  Compass, BatteryCharging, DollarSign, Activity,
} from 'lucide-react';

const SOLAR_COLOR = '#00F2FE';
const GRID_COLOR  = '#8B5CF6';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#091122]/95 border border-cyan-500/30 rounded-2xl p-3 text-xs shadow-2xl backdrop-blur-xl">
        <div className="font-bold text-white font-mono mb-1">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
            <span className="text-slate-400 font-medium">{p.name}:</span>
            <span className="font-mono font-bold text-cyan-300">
              {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function SolarView({ userLocation, vehicle, solarData, onRefreshSolar }) {
  const [mode, setMode] = useState('MODE_A_POTENTIAL');
  const [capacityKw, setCapacityKw] = useState(5.0);
  const [efficiencyPct, setEfficiencyPct] = useState(19.5);
  const [localData, setLocalData] = useState(solarData);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState(null);

  const fetchSolarData = async (m, cap, eff) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getSolar({
        lat: userLocation.lat,
        lon: userLocation.lon,
        mode: m,
        capacity: cap,
        efficiency: eff,
      });
      if (res) {
        setLocalData(res);
        if (onRefreshSolar) onRefreshSolar(res);
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        setError('Solar telemetry API offline. Using fallback analytical model.');
      }
    } catch (e) {
      setError('Solar API request failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSolarData(mode, capacityKw, efficiencyPct);
  }, [mode, userLocation.lat, userLocation.lon]);

  const data = localData || solarData;
  const hourly = data?.hourlyForecast || [];

  const solarShare = data?.recommendation?.solarSharePercentage ?? 0;
  const gridShare = data?.recommendation?.gridSharePercentage ?? 0;
  const pieData = [
    { name: 'Solar Renewable Energy', value: solarShare },
    { name: 'Grid Energy Contribution', value: gridShare },
  ];

  const hourlyChartData = hourly.map(h => ({
    time: h.time?.includes(':') ? h.time : `${h.time}:00`,
    'Solar Irradiance (W/m²)': h.irradianceWm2 ?? 0,
    'Estimated PV Output (kW)': h.estimatedPowerKw ?? 0,
  }));

  const chargerLoadKw = 3.7; // Standard 3.7 kW AC smart EV charger load
  const solarVsGridData = hourly
    .filter((_, i) => i % 2 === 0)
    .map(h => {
      const pv = h.estimatedPowerKw ?? 0;
      const solarUsed = Math.min(chargerLoadKw, pv);
      const gridNeeded = Math.max(0, chargerLoadKw - solarUsed);
      return {
        time: h.time?.includes(':') ? h.time : `${h.time}:00`,
        'Solar Contribution (kW)': +solarUsed.toFixed(2),
        'Grid Contribution (kW)': +gridNeeded.toFixed(2),
      };
    });

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 font-mono">
            <Sun className="w-6 h-6 text-amber-400" />
            <span>SOLAR ENERGY TELEMETRY &amp; PHOTOVOLTAIC GENERATION</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time solar irradiance tracking, photovoltaic power generation modeling, and renewable grid integration.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && (
            <span className="text-[11px] text-slate-400 font-mono hidden md:inline">
              Updated: {lastUpdated}
            </span>
          )}
          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#091122] border border-cyan-500/25">
            <button
              onClick={() => setMode('MODE_A_POTENTIAL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                mode === 'MODE_A_POTENTIAL'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Regional Potential
            </button>
            <button
              onClick={() => setMode('MODE_B_INSTALLED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                mode === 'MODE_B_INSTALLED'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Installed System
            </button>
          </div>

          <button
            onClick={() => fetchSolarData(mode, capacityKw, efficiencyPct)}
            disabled={loading}
            className="p-2.5 rounded-2xl bg-[#0B1426] border border-cyan-500/20 hover:border-cyan-400 text-cyan-300 transition-colors"
            title="Refresh Solar Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => fetchSolarData(mode, capacityKw, efficiencyPct)}
            className="px-3 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-mono font-bold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 2. Top Energy Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Current Solar Power
          </span>
          <div className="text-4xl font-black font-mono tracking-tight text-amber-300">
            {data?.currentPowerKw ?? '—'} <span className="text-xs font-normal text-slate-400">kW</span>
          </div>
          <span className="text-[10px] text-amber-400 font-mono block mt-1">
            {data?.currentIrradianceWm2 != null ? `${data.currentIrradianceWm2} W/m² GHI` : '— W/m² GHI'}
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Total Solar Energy Generated
          </span>
          <div className="text-4xl font-black font-mono tracking-tight text-emerald-400">
            {data?.energyGeneratedTodayKwh ?? '—'} <span className="text-xs font-normal text-slate-400">kWh</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            Peak output: {data?.peakPowerTodayKw ?? '—'} kW
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Solar Available for EV
          </span>
          <div className="text-4xl font-black font-mono tracking-tight text-cyan-300">
            {data?.recommendation?.availableSolarKwh ?? '—'} <span className="text-xs font-normal text-slate-400">kWh</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            Window: {data?.recommendation?.optimalWindowStart ?? '—'}–{data?.recommendation?.optimalWindowEnd ?? '—'}
          </span>
        </div>

        <div className="glass-card rounded-3xl p-5 relative overflow-hidden">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">
            Solar Utilization Share
          </span>
          <div className="text-4xl font-black font-mono tracking-tight text-teal-300">
            {solarShare}%
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">
            vs. {gridShare}% grid electricity
          </span>
        </div>
      </div>

      {/* 3. Solar Panel Graphic Illustration & Installed Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Solar Photovoltaic Visual Diagram Component */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15 mb-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Photovoltaic Panel Array Diagram</span>
            </h4>
            <span className="text-[10px] text-cyan-300 font-mono bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
              {data?.sunlightIntensity?.split(' ')[0] || 'PV'} Active
            </span>
          </div>

          {/* Graphical Solar Panel Grid */}
          <div className="p-4 rounded-2xl bg-[#060B16] border border-cyan-500/20 relative overflow-hidden">
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="h-12 rounded-xl bg-gradient-to-br from-cyan-600/40 via-blue-900/60 to-[#0B1528] border border-cyan-400/30 shadow-inner flex items-center justify-center relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-cyan-400/10 opacity-30 animate-pulse" />
                  <span className="text-[9px] font-mono text-cyan-300/80">Cell {i + 1}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-cyan-500/15 text-slate-300">
              <span>Sunrise / Sunset: <strong className="text-emerald-400 font-bold">{data?.sunriseTime ?? '—'} / {data?.sunsetTime ?? '—'}</strong></span>
              <span>Ambient: <strong className="text-amber-400 font-bold">{data?.temperatureC != null ? `${data.temperatureC}°C` : '—'}</strong></span>
            </div>
          </div>
        </div>

        {/* Mode B: Parameter Tuner */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <form
            onSubmit={(e) => { e.preventDefault(); fetchSolarData('MODE_B_INSTALLED', capacityKw, efficiencyPct); }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                  Installed Solar Array Specifications
                </h4>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">Customize Capacity</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1">Panel Capacity (kW)</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="100"
                  value={capacityKw}
                  onChange={(e) => setCapacityKw(parseFloat(e.target.value) || 0)}
                  className="dark-input w-full font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-mono font-bold text-slate-300 block mb-1">Efficiency (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="12"
                  max="25"
                  value={efficiencyPct}
                  onChange={(e) => setEfficiencyPct(parseFloat(e.target.value) || 0)}
                  className="dark-input w-full font-mono"
                  required
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-black text-xs shadow-lg shadow-cyan-500/25 transition-all"
                >
                  Recalculate PV Output
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* 4. Four Green & Cyan Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Diurnal 24-Hour Solar Irradiance Curve */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              24-Hour Solar Irradiance Curve (GHI W/m²)
            </h4>
            <span className="text-[10px] text-amber-400 font-mono bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              Solar Telemetry
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Global horizontal irradiance throughout daylight hours from Open-Meteo satellite sensors.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="irradianceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94A3B8' }} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Solar Irradiance (W/m²)" stroke="#F59E0B" strokeWidth={2} fill="url(#irradianceGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: PV Power Generation (kW) */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              PV Power Generation Output (kW)
            </h4>
            <span className="text-[10px] text-cyan-300 font-mono bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
              Electric Output
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Estimated hourly photovoltaic generation taking panel efficiency and temperature derating into account.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <defs>
                <linearGradient id="pvPowerGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#00F2FE" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94A3B8' }} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Estimated PV Output (kW)" stroke="#00F2FE" strokeWidth={2.5} fill="url(#pvPowerGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3: Solar vs Grid Energy Contribution Bar */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Solar vs. Grid Energy Contribution
            </h4>
            <span className="text-[10px] text-purple-400 font-mono bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
              Grid Comparison
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Comparison of green photovoltaic power versus fossil grid electricity required across hours.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={solarVsGridData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', color: '#94A3B8' }} />
              <Bar dataKey="Solar Contribution (kW)" fill={SOLAR_COLOR} radius={[4, 4, 0, 0]} maxBarSize={24} />
              <Bar dataKey="Grid Contribution (kW)" fill={GRID_COLOR} radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 4: Solar Energy Utilization Breakdown Donut Chart */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Solar Energy Utilization Analysis
            </h4>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Share Breakdown
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Percentage share of clean green solar vs. grid power during optimal daytime charging window.
          </p>

          <div className="flex items-center justify-center gap-8 pt-2">
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" stroke="none">
                  <Cell fill={SOLAR_COLOR} />
                  <Cell fill={GRID_COLOR} />
                </Pie>
                <Tooltip contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-4 font-mono">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-3 h-3 rounded-full" style={{ background: SOLAR_COLOR }} />
                  <span className="text-xs font-bold text-cyan-300">Solar Energy</span>
                </div>
                <div className="text-3xl font-black text-cyan-300">{solarShare}%</div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-3 h-3 rounded-full" style={{ background: GRID_COLOR }} />
                  <span className="text-xs font-bold text-purple-300">Grid Energy</span>
                </div>
                <div className="text-3xl font-black text-purple-300">{gridShare}%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Measurement Distinction Note */}
      <div className="p-4 rounded-2xl bg-[#081020] border border-cyan-500/20 text-xs text-slate-400 flex items-start gap-3">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-200">Measurement Distinction:</strong>{' '}
          {data?.measurementDistinction ||
            'Solar irradiance and PV generation figures are modeled from satellite radiation telemetry via Open-Meteo. Physical inverter production may vary slightly depending on panel tilt, azimuth orientation, inverter clipping, and atmospheric dust.'}
        </p>
      </div>
    </div>
  );
}
