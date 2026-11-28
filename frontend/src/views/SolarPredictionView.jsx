import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Legend, Cell,
} from 'recharts';
import { api } from '../api/client';
import {
  Sparkles,
  Sun,
  Zap,
  TrendingUp,
  DollarSign,
  Leaf,
  Clock,
  BatteryMedium,
  CheckCircle,
  AlertTriangle,
  Info,
  Sliders,
  Shield,
  Activity,
} from 'lucide-react';

export default function SolarPredictionView({
  vehicle,
  solarData,
  weatherData,
  onNavigateTab,
}) {
  const [params, setParams] = useState({
    batteryPercentage: vehicle?.currentSocPercentage || 75.0,
    batteryCapacityKwh: vehicle?.batteryCapacityKwh || 40.5,
    vehicleEfficiencyKmPerKwh: vehicle?.efficiencyKmPerKwh || 7.2,
    journeyDistanceKm: 75.0,
    ambientTemperatureC: weatherData?.temperature || 26.0,
    trafficCondition: 'NORMAL',
    roadTerrain: 'FLAT',
    acOn: true,
  });

  const [rangePrediction, setRangePrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchPrediction = async () => {
      setLoading(true);
      try {
        const res = await api.predictRange(params);
        setRangePrediction(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPrediction();
  }, [params.batteryPercentage, params.journeyDistanceKm, params.ambientTemperatureC, params.acOn, params.trafficCondition]);

  const rec = solarData?.recommendation;
  const solarShare = rec?.solarSharePercentage || 78.5;
  const gridShare = rec?.gridSharePercentage || 21.5;

  const comparisonData = [
    { name: '100% Grid Charging', cost: 340, co2: 24.5, fill: '#8B5CF6' },
    { name: 'Solar-Aware Charging', cost: Math.round(340 - (rec?.estimatedSavings || 165)), co2: Math.max(2, Math.round(24.5 - (rec?.estimatedCo2SavedKg || 12.4))), fill: '#00F2FE' },
  ];

  const chargingSplitData = [
    { source: 'Renewable Solar Energy', kwh: rec?.availableSolarKwh || 14.2, color: '#00F2FE' },
    { source: 'Fossil Grid Electricity', kwh: Math.round(((rec?.availableSolarKwh || 14.2) * (gridShare / solarShare)) * 10) / 10, color: '#8B5CF6' },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 font-mono">
            <Sparkles className="w-6 h-6 text-emerald-400" />
            <span>SOLAR-AWARE EV CHARGING PREDICTION &amp; SCHEDULING</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            AI-driven charging window alignment optimizing renewable photovoltaic generation, minimizing grid tariffs and carbon emissions.
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-mono font-bold flex items-center gap-2 shadow-md">
          <Leaf className="w-3.5 h-3.5 text-emerald-400" />
          <span>Clean Energy Optimizer Active</span>
        </div>
      </div>

      {/* 2. Top Solar Recommendation Hero Card */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#061824] via-[#081525] to-[#040812] border border-cyan-500/30 shadow-2xl overflow-hidden">
        <div className="absolute right-0 top-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sun className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 block">
                Recommended EV Charging Window
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white font-mono">
                {rec?.optimalWindowStart || '11:00 AM'} &ndash; {rec?.optimalWindowEnd || '03:30 PM'}
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
            {rec?.advice ||
              'Charge your vehicle between 11:00 AM and 03:30 PM for peak solar irradiance window. Over 78% of your battery recharge will be powered directly by zero-emission photovoltaic generation, saving maximum electricity cost.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#060D1A]/90 border border-cyan-500/20 shadow-md">
              <span className="text-[10px] font-mono text-slate-400 block">Solar Power Share</span>
              <span className="text-2xl font-black text-cyan-300 font-mono">
                {solarShare}%
              </span>
              <span className="text-[10px] text-emerald-400 block mt-0.5">Green Energy</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#060D1A]/90 border border-purple-500/20 shadow-md">
              <span className="text-[10px] font-mono text-slate-400 block">Grid Electricity Share</span>
              <span className="text-2xl font-black text-purple-300 font-mono">
                {gridShare}%
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Off-peak Grid</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#060D1A]/90 border border-emerald-500/20 shadow-md">
              <span className="text-[10px] font-mono text-slate-400 block">Estimated Cost Saved</span>
              <span className="text-2xl font-black text-emerald-400 font-mono flex items-center gap-0.5">
                <DollarSign className="w-5 h-5 text-emerald-400" />
                ₹{rec?.estimatedSavings || 165}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">vs Peak Grid Tariff</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#060D1A]/90 border border-teal-500/20 shadow-md">
              <span className="text-[10px] font-mono text-slate-400 block">CO₂ Abated</span>
              <span className="text-2xl font-black text-teal-300 font-mono flex items-center gap-1">
                <Leaf className="w-4 h-4 text-emerald-400" />
                {rec?.estimatedCo2SavedKg || 12.4} <span className="text-xs text-slate-400 font-normal">kg</span>
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Emissions prevented</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Prediction Charts & Energy Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Tariff & Environmental Cost Comparison */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Charging Cost Comparison (₹)
            </h4>
            <span className="text-[10px] text-cyan-300 font-mono bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20">
              Tariff Model
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Comparing full-pack charging expense on standard peak grid electricity versus solar-aware scheduled session.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `₹${v}`} />
              <Tooltip contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }} />
              <Bar dataKey="cost" name="Estimated Cost (₹)" radius={[6, 6, 0, 0]} maxBarSize={45}>
                {comparisonData.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2: Energy Contribution Split (kWh) */}
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Predicted Energy Contribution (kWh)
            </h4>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              Clean Energy Split
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Expected kWh energy delivered from rooftop solar generation versus supplemental grid electricity.
          </p>

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chargingSplitData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
              <XAxis dataKey="source" tick={{ fontSize: 10, fill: '#94A3B8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `${v} kWh`} />
              <Tooltip contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }} />
              <Bar dataKey="kwh" name="Energy Delivered (kWh)" radius={[6, 6, 0, 0]} maxBarSize={45}>
                {chargingSplitData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Journey & Battery Prediction Simulator */}
      <div className="glass-card rounded-3xl p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Journey Distance &amp; Battery Arrival Prediction
            </h4>
          </div>
          <span className="text-[11px] font-mono text-cyan-300">
            Confidence: {rangePrediction?.confidenceScore ? `${(rangePrediction.confidenceScore * 100).toFixed(0)}%` : '95%'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <div className="flex justify-between text-xs font-mono font-semibold mb-1">
              <span className="text-slate-300">Journey Distance:</span>
              <span className="text-cyan-400 font-bold">{params.journeyDistanceKm} km</span>
            </div>
            <input
              type="range"
              min="10"
              max="300"
              value={params.journeyDistanceKm}
              onChange={(e) => setParams({ ...params, journeyDistanceKm: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#00F2FE' }}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono font-semibold mb-1">
              <span className="text-slate-300">Current Battery SOC:</span>
              <span className="text-emerald-400 font-bold">{params.batteryPercentage}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={params.batteryPercentage}
              onChange={(e) => setParams({ ...params, batteryPercentage: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#10B981' }}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono font-semibold mb-1">
              <span className="text-slate-300">Ambient Temperature:</span>
              <span className="text-amber-400 font-bold">{params.ambientTemperatureC}°C</span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              value={params.ambientTemperatureC}
              onChange={(e) => setParams({ ...params, ambientTemperatureC: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#F59E0B' }}
            />
          </div>
        </div>

        {/* Prediction Results Banner */}
        {rangePrediction && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#060D1A] border border-cyan-500/20">
              <span className="text-[10px] font-mono text-slate-400 block">Predicted Remaining Range</span>
              <span className="text-xl font-black text-emerald-400 font-mono">
                {rangePrediction.predictedRangeKm} km
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#060D1A] border border-cyan-500/20">
              <span className="text-[10px] font-mono text-slate-400 block">Trip Consumption</span>
              <span className="text-xl font-black text-cyan-300 font-mono">
                {rangePrediction.predictedEnergyConsumptionKwh} kWh
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#060D1A] border border-cyan-500/20">
              <span className="text-[10px] font-mono text-slate-400 block">Projected Arrival SOC</span>
              <span className="text-xl font-black text-amber-400 font-mono">
                {rangePrediction.projectedArrivalSoc}%
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#060D1A] border border-cyan-500/20">
              <span className="text-[10px] font-mono text-slate-400 block">Destination Reachable</span>
              <span className={`text-base font-black font-mono flex items-center gap-1 mt-0.5 ${rangePrediction.destinationReachable ? 'text-emerald-400' : 'text-rose-400'}`}>
                {rangePrediction.destinationReachable ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {rangePrediction.destinationReachable ? 'Safe Reach' : 'Need Charge'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
