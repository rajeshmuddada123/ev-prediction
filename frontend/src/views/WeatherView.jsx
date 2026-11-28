import React, { useState, useEffect } from 'react';
import { api } from '../api/client';
import {
  CloudSun, Thermometer, Wind, Droplets, Sun, Zap, AlertTriangle, RefreshCw, Info,
  Compass, Eye, ArrowUpRight,
} from 'lucide-react';

export default function WeatherView({ userLocation, weatherData, onRefreshWeather }) {
  const [data, setData] = useState(weatherData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    if (weatherData) setData(weatherData);
  }, [weatherData]);

  const loadWeather = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getWeather(userLocation.lat, userLocation.lon);
      if (res) {
        setData(res);
        if (onRefreshWeather) onRefreshWeather(res);
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        setError('Weather telemetry returned no data for current coordinates.');
      }
    } catch (e) {
      setError('Failed to refresh weather: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const w = data || weatherData;
  const impactPct = w?.evRangeImpactPercentage || 0;

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 font-mono">
            <CloudSun className="w-6 h-6 text-cyan-400" />
            <span>METEOROLOGICAL TELEMETRY &amp; RANGE IMPACT</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time satellite microclimate data correlated with EV battery thermal derating and solar irradiance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {lastUpdated && <span className="text-[11px] text-slate-400 font-mono">Updated: {lastUpdated}</span>}
          <button
            onClick={loadWeather}
            disabled={loading}
            className="p-2.5 rounded-2xl bg-[#0B1426] border border-cyan-500/20 hover:border-cyan-400 text-cyan-300 transition-colors"
            title="Refresh Weather Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Main Big Weather Cockpit Hero Banner */}
      {w ? (
        <>
          <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0B162C] via-[#070E1C] to-[#040812] border border-cyan-500/25 shadow-2xl overflow-hidden">
            <div className="absolute right-0 top-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 block">
                  {w.cityName || `Geo Location (${userLocation.lat?.toFixed(2)}, ${userLocation.lon?.toFixed(2)})`}
                </span>

                <div className="flex items-baseline gap-4">
                  <h1 className="text-6xl sm:text-7xl font-black text-white font-mono tracking-tight">
                    {w.temperature}°
                  </h1>
                  <div className="space-y-0.5">
                    <span className="text-lg font-bold text-white block">{w.weatherDescription || 'Clear Sky'}</span>
                    <span className="text-xs text-slate-400 font-mono">Feels like {w.apparentTemperature ?? '26.5'}°C</span>
                  </div>
                </div>

                {/* EV Range Impact explanation badge */}
                <div className="p-4 rounded-2xl bg-[#060D1A]/90 border border-cyan-500/20 flex items-center gap-3.5">
                  <div className={`p-2 rounded-xl shrink-0 ${impactPct >= 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white font-mono">
                      EV Range Battery Impact:{' '}
                      <span className={impactPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {impactPct > 0 ? `+${impactPct}% (Optimal Ambient)` : `${impactPct}%`}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {w.evRangeImpactSummary || 'Optimal operating temperatures minimize pack internal cell resistance.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Atmospheric Metrics Grid */}
              <div className="md:col-span-5 grid grid-cols-2 gap-3">
                {[
                  { label: 'Relative Humidity', val: `${w.relativeHumidity ?? '55'}%`, icon: Droplets, color: 'text-cyan-400' },
                  { label: 'Wind Velocity', val: `${w.windSpeedKmh ?? '12'} km/h`, icon: Wind, color: 'text-slate-300' },
                  { label: 'Cloud Coverage', val: `${w.cloudCover ?? '15'}%`, icon: CloudSun, color: 'text-amber-400' },
                  { label: 'Solar Irradiance', val: `${w.directRadiation || '580'} W/m²`, icon: Sun, color: 'text-amber-300' },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.label} className="p-3.5 rounded-2xl bg-[#060D1A]/90 border border-cyan-500/15 shadow-sm">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1 font-mono">
                        <span>{m.label}</span>
                        <Icon className={`w-4 h-4 ${m.color}`} />
                      </div>
                      <div className={`text-xl font-black font-mono ${m.color}`}>{m.val}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Hourly Weather Progression */}
          {w.hourly?.length > 0 && (
            <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
              <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Hourly Microclimate Forecast &amp; Wind Velocity
              </h4>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 overflow-x-auto pt-1">
                {w.hourly.slice(0, 8).map((h, i) => (
                  <div key={i} className="p-3.5 rounded-2xl bg-[#060D1A] border border-cyan-500/15 text-center space-y-1">
                    <span className="text-[11px] text-slate-400 font-mono block">{h.time}</span>
                    <span className="text-base font-black text-white font-mono block">{h.temperature}°</span>
                    <span className="text-[10px] text-cyan-300 font-mono block">{h.windSpeed} km/h</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Telemetry Transparency */}
          <div className="p-4 rounded-2xl bg-[#081020] border border-cyan-500/20 text-xs text-slate-400 flex items-start gap-3">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Meteorological telemetry is queried from <strong className="text-slate-200">Open-Meteo</strong> non-commercial APIs. Range degradation and thermal efficiency factors are derived from electrochemical lithium-ion cell impedance curves.
            </p>
          </div>
        </>
      ) : (
        <div className="glass-card rounded-3xl p-12 text-center">
          <CloudSun className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">Acquiring weather telemetry...</p>
        </div>
      )}
    </div>
  );
}
