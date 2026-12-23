import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { api } from '../api/client';
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Thermometer,
  Wind,
  Compass,
  Zap,
  ShieldAlert,
  Car,
  MapPin,
  Sliders,
} from 'lucide-react';

export default function RangePredictionView({ vehicle, weatherData, onSelectStation, onNavigateTab }) {
  const [params, setParams] = useState({
    batteryPercentage: vehicle?.currentSocPercentage || 75.0,
    batteryCapacityKwh: vehicle?.batteryCapacityKwh || 40.5,
    vehicleEfficiencyKmPerKwh: vehicle?.efficiencyKmPerKwh || 7.2,
    journeyDistanceKm: 75.0,
    ambientTemperatureC: weatherData?.temperature || 26.0,
    trafficCondition: 'NORMAL',
    roadTerrain: 'FLAT',
    acOn: true,
    windSpeedKmh: weatherData?.windSpeedKmh || 12.0,
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const runPrediction = async () => {
    setLoading(true);
    try {
      const res = await api.predictRange(params);
      setPrediction(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runPrediction();
  }, [
    params.batteryPercentage,
    params.journeyDistanceKm,
    params.trafficCondition,
    params.roadTerrain,
    params.acOn,
    params.ambientTemperatureC,
  ]);

  const p = prediction;

  // Comparison bar chart data
  const comparisonData = p ? [
    { name: 'Nominal Range', value: p.nominalRangeKm, color: '#38bdf8' },
    { name: 'Predicted Range', value: p.predictedRangeKm, color: '#10b981' },
    { name: 'Trip Distance', value: params.journeyDistanceKm, color: '#f59e0b' },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-400" />
          <span>AI-Powered EV Dynamic Range Prediction</span>
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Aerodynamic, thermal & topography simulation considering ambient temperature, HVAC loads, traffic, and road terrain.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Parameter Sliders & Driving Scenario */}
        <div className="lg:col-span-5 bg-[#0F1B2D] border border-[#1E3A5F] rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-[#1E3A5F]">
            <Sliders className="w-4 h-4 text-teal-400" />
            <h3 className="text-sm font-bold text-white">Journey & Environmental Factors</h3>
          </div>

          {/* Journey Distance */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-300">Planned Journey Distance</span>
              <span className="text-teal-400 font-mono text-sm font-bold">{params.journeyDistanceKm} km</span>
            </div>
            <input
              type="range"
              min="10"
              max="350"
              value={params.journeyDistanceKm}
              onChange={(e) => setParams({ ...params, journeyDistanceKm: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#0D9488' }}
            />
          </div>

          {/* Battery SOC */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-300">Initial Battery SOC</span>
              <span className="text-emerald-400 font-mono text-sm font-bold">{params.batteryPercentage}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              value={params.batteryPercentage}
              onChange={(e) => setParams({ ...params, batteryPercentage: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#10B981' }}
            />
          </div>

          {/* Ambient Temperature */}
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-300">Ambient Temperature</span>
              <span className="text-amber-400 font-mono text-sm font-bold">{params.ambientTemperatureC}°C</span>
            </div>
            <input
              type="range"
              min="-10"
              max="50"
              value={params.ambientTemperatureC}
              onChange={(e) => setParams({ ...params, ambientTemperatureC: parseFloat(e.target.value) })}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ accentColor: '#F59E0B' }}
            />
          </div>

          {/* Traffic Condition */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">Traffic Congestion</label>
            <div className="grid grid-cols-3 gap-2">
              {['LIGHT', 'NORMAL', 'HEAVY'].map((tc) => (
                <button
                  key={tc}
                  type="button"
                  onClick={() => setParams({ ...params, trafficCondition: tc })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    params.trafficCondition === tc
                      ? 'bg-teal-600 text-white shadow-md'
                      : 'bg-[#060D1A] border border-[#1E3A5F] text-slate-400 hover:text-white'
                  }`}
                >
                  {tc}
                </button>
              ))}
            </div>
          </div>

          {/* Road Terrain */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">Road Topography</label>
            <div className="grid grid-cols-3 gap-2">
              {['FLAT', 'ROLLING', 'HILLY'].map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setParams({ ...params, roadTerrain: rt })}
                  className={`py-2 rounded-xl text-xs font-bold transition-all ${
                    params.roadTerrain === rt
                      ? 'bg-teal-600 text-white shadow-md'
                      : 'bg-[#060D1A] border border-[#1E3A5F] text-slate-400 hover:text-white'
                  }`}
                >
                  {rt}
                </button>
              ))}
            </div>
          </div>

          {/* Climate Control AC */}
          <div className="flex items-center justify-between pt-2 border-t border-[#1E3A5F]">
            <div>
              <span className="text-xs font-bold text-slate-200 block">Climate Control (HVAC / AC)</span>
              <span className="text-[10px] text-slate-500">Draws ~1.5 - 2.5 kW auxiliary power</span>
            </div>
            <button
              type="button"
              onClick={() => setParams({ ...params, acOn: !params.acOn })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                params.acOn
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  : 'bg-[#060D1A] text-slate-500 border border-[#1E3A5F]'
              }`}
            >
              {params.acOn ? 'AC ON (Active)' : 'AC OFF'}
            </button>
          </div>
        </div>

        {/* Right Column: Prediction Outcomes & Recommendations */}
        <div className="lg:col-span-7 space-y-5">
          {/* Main Prediction Result Card */}
          <div className="bg-[#0F1B2D] border border-[#1E3A5F] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E3A5F]">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Physics-Informed Neural / Empirical Output
              </span>
              <span className="text-xs font-mono text-emerald-400 font-bold">
                Confidence: {p?.confidenceScore ? `${(p.confidenceScore * 100).toFixed(0)}%` : '95%'}
              </span>
            </div>

            {/* Reachability Status Banner */}
            {p && (
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  p.destinationReachable
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                {p.destinationReachable ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="text-sm font-bold">
                    {p.destinationReachable
                      ? `Destination is Reachable with Safety Reserve (${p.projectedArrivalSoc}% SOC remaining)`
                      : `Warning: Destination Unreachable without Mid-Journey Charging!`}
                  </h4>
                  <p className="text-xs opacity-90 mt-1 leading-relaxed">{p.reachabilityAdvice}</p>
                </div>
              </div>
            )}

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="text-[10px] text-slate-400 block font-medium">Predicted Range</span>
                <span className="text-xl font-black text-emerald-400 font-mono">
                  {p?.predictedRangeKm || 195} <span className="text-xs font-normal text-slate-500">km</span>
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  vs {p?.nominalRangeKm || 215} km ideal
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="text-[10px] text-slate-400 block font-medium">Energy Consumed</span>
                <span className="text-xl font-black text-teal-300 font-mono">
                  {p?.predictedEnergyConsumptionKwh || 11.2} <span className="text-xs font-normal text-slate-500">kWh</span>
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  ~{p?.dynamicEfficiencyKmPerKwh || 6.7} km/kWh
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="text-[10px] text-slate-400 block font-medium">Arrival SOC</span>
                <span className="text-xl font-black text-amber-400 font-mono">
                  {p?.projectedArrivalSoc || 47}%
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  -{p?.socDropPercentage || 28}% battery drop
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="text-[10px] text-slate-400 block font-medium">Environmental Penalty</span>
                <span className="text-xl font-black text-rose-400 font-mono">
                  {p?.totalDegradationPenaltyPct ? `-${p.totalDegradationPenaltyPct}%` : '-9.2%'}
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Weather + Terrain + AC</span>
              </div>
            </div>

            {/* Visual Bar Comparison Chart */}
            <div className="pt-2">
              <span className="text-xs font-bold text-slate-300 block mb-2">Distance & Range Breakdown</span>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={comparisonData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E3A5F" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} tickFormatter={(v) => `${v}km`} />
                  <Tooltip
                    contentStyle={{ background: '#0A1628', border: '1px solid #1E3A5F', borderRadius: 10, fontSize: 11 }}
                    itemStyle={{ color: '#E2E8F0' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
                    {comparisonData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model Assumptions & Breakdown */}
          <div className="bg-[#0F1B2D] border border-[#1E3A5F] rounded-2xl p-5 shadow-sm space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Calculation Assumptions & Factors
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400 pt-1">
              <div className="p-2.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="font-semibold text-slate-200">Thermal Factor:</span> {params.ambientTemperatureC}°C (Optimal: 22–25°C)
              </div>
              <div className="p-2.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="font-semibold text-slate-200">Auxiliary HVAC:</span> {params.acOn ? 'Active (~1.8 kW)' : 'Off (0 kW)'}
              </div>
              <div className="p-2.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="font-semibold text-slate-200">Traffic Derate:</span> {params.trafficCondition} (stop-and-go regen)
              </div>
              <div className="p-2.5 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
                <span className="font-semibold text-slate-200">Road Grade:</span> {params.roadTerrain} (elevation potential)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
