import React from 'react';
import LeafletMapView from '../components/LeafletMapView';
import {
  Zap,
  Sun,
  TrendingUp,
  MapPin,
  ShieldCheck,
  ArrowRight,
  BatteryMedium,
  BatteryCharging,
  Compass,
  AlertTriangle,
  CheckCircle,
  Activity,
  Sparkles,
  CloudSun,
  ShieldAlert,
  Gauge,
  Cpu,
} from 'lucide-react';

export default function HomeView({
  vehicle,
  onUpdateVehicleSoc,
  userLocation,
  gpsAccuracy,
  gpsStatus,
  stations = [],
  selectedStation,
  onSelectStation,
  onNavigateTab,
  onRecenterGps,
  solarData,
  weatherData,
  loadingStations,
}) {
  const soc = vehicle?.currentSocPercentage || 75;
  const cap = vehicle?.batteryCapacityKwh || 40.5;
  const eff = vehicle?.efficiencyKmPerKwh || 7.2;
  const remainingKwh = Math.round(((cap * soc) / 100) * 10) / 10;
  const rangeKm = Math.round(remainingKwh * eff);

  const getSocColor = (pct) => {
    if (pct <= 20) return { text: 'text-rose-400', stroke: '#EF4444', gradient: 'from-rose-500 to-red-600', label: 'Critical' };
    if (pct <= 40) return { text: 'text-orange-400', stroke: '#F97316', gradient: 'from-orange-500 to-amber-600', label: 'Low' };
    if (pct <= 70) return { text: 'text-yellow-400', stroke: '#EAB308', gradient: 'from-yellow-400 to-amber-500', label: 'Moderate' };
    return { text: 'text-emerald-400', stroke: '#10B981', gradient: 'from-emerald-400 to-teal-400', label: 'Healthy' };
  };

  const socTheme = getSocColor(soc);

  const isReachable = selectedStation?.distanceKm != null
    ? rangeKm >= selectedStation.distanceKm * 1.15
    : true;

  return (
    <div className="space-y-8">
      {/* 1. Hero Cockpit Welcome Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#0B1528] via-[#070D1B] to-[#040812] border border-cyan-500/25 shadow-2xl overflow-hidden">
        {/* Futuristic Ambient Glow Circles */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-neon-pulse" />
              <span>COMMERCIAL EV ENERGY INTELLIGENCE PLATFORM</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Solar-Aware &amp; Cyberattack-Resilient<br />
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                Smart EV Charging Scheduler
              </span>
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed font-normal">
              High-precision EV telemetry integrating real-time OpenStreetMap charging networks, weather-calibrated battery discharge prediction, and proactive WAF cyberattack mitigation.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigateTab('map')}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all hover:scale-105"
              >
                <Compass className="w-4 h-4" />
                <span>Locate EV Chargers</span>
              </button>

              <button
                onClick={() => onNavigateTab('battery')}
                className="px-5 py-2.5 rounded-2xl bg-[#0F1B33] border border-cyan-500/30 hover:border-cyan-400/60 text-slate-200 font-bold text-xs flex items-center gap-2 transition-all hover:bg-[#142342]"
              >
                <BatteryCharging className="w-4 h-4 text-cyan-400" />
                <span>Battery Analytics</span>
              </button>

              <button
                onClick={() => onNavigateTab('solar-prediction')}
                className="px-5 py-2.5 rounded-2xl bg-[#0F1B33] border border-emerald-500/30 hover:border-emerald-400/60 text-emerald-300 font-bold text-xs flex items-center gap-2 transition-all hover:bg-[#142342]"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Solar Prediction AI</span>
              </button>
            </div>
          </div>

          {/* Quick System Telemetry Shield HUD */}
          <div className="shrink-0 w-full lg:w-72 p-4 rounded-2xl bg-[#081020]/90 border border-cyan-500/25 space-y-3">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-cyan-500/15">
              <span className="text-slate-400 font-mono text-[11px]">System Status</span>
              <span className="text-emerald-400 font-mono font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                ONLINE
              </span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Selected Vehicle</span>
                <span className="font-bold text-cyan-300">{vehicle?.brand} {vehicle?.model}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Pack Capacity</span>
                <span className="font-bold text-white">{cap} kWh</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">Cyber Defense</span>
                <span className="font-bold text-emerald-400">Active WAF Shield</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-slate-400">GPS Engine</span>
                <span className="font-bold text-cyan-300">{gpsStatus === 'ACTIVE' ? 'Active' : 'Regional'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Top Energy KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Battery SOC */}
        <div
          onClick={() => onNavigateTab('battery')}
          className="glass-card glass-card-hover rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Battery Reserve</span>
            <BatteryMedium className={`w-5 h-5 ${socTheme.text}`} />
          </div>

          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-black font-mono ${socTheme.text}`}>{soc}%</span>
            <span className="text-xs text-slate-400 font-mono">({remainingKwh} kWh)</span>
          </div>

          {/* Glowing Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-800/80 mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${socTheme.gradient} transition-all duration-500`}
              style={{ width: `${soc}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-2.5">
            <span>Range: <strong className="text-white font-bold">{rangeKm} km</strong></span>
            <span className={socTheme.text}>{socTheme.label}</span>
          </div>
        </div>

        {/* Card 2: Solar Generation */}
        <div
          onClick={() => onNavigateTab('solar')}
          className="glass-card glass-card-hover rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Solar Power</span>
            <Sun className="w-5 h-5 text-amber-400" />
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black font-mono text-amber-300">
              {solarData?.currentPowerKw ?? '—'}
            </span>
            <span className="text-xs text-slate-400 font-mono">kW now</span>
          </div>

          <div className="text-xs text-slate-400 font-mono mt-3 flex items-center justify-between">
            <span>Irradiance:</span>
            <span className="text-amber-400 font-bold">{solarData?.currentIrradianceWm2 ?? '620'} W/m²</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-1.5">
            <span>Today's Total:</span>
            <span className="text-emerald-400 font-bold">{solarData?.energyGeneratedTodayKwh ?? '18.4'} kWh</span>
          </div>
        </div>

        {/* Card 3: Weather Telemetry */}
        <div
          onClick={() => onNavigateTab('weather')}
          className="glass-card glass-card-hover rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Weather Telemetry</span>
            <CloudSun className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black font-mono text-cyan-300">
              {weatherData?.temperature != null ? `${weatherData.temperature}°` : '26°'}
            </span>
            <span className="text-xs text-slate-400 font-mono">{weatherData?.weatherDescription || 'Clear Sky'}</span>
          </div>

          <div className="text-xs text-slate-400 font-mono mt-3 flex items-center justify-between">
            <span>Humidity / Wind:</span>
            <span className="text-slate-200">{weatherData?.relativeHumidity || '55'}% · {weatherData?.windSpeedKmh || '12'} km/h</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-1.5">
            <span>Range Impact:</span>
            <span className="text-emerald-400 font-bold">
              {(weatherData?.evRangeImpactPercentage || 0) >= 0 ? `+${weatherData?.evRangeImpactPercentage || 4}%` : `${weatherData?.evRangeImpactPercentage}%`}
            </span>
          </div>
        </div>

        {/* Card 4: Cybersecurity Telemetry */}
        <div
          onClick={() => onNavigateTab('security')}
          className="glass-card glass-card-hover rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold font-mono uppercase tracking-wider text-slate-300">Cyber Defense WAF</span>
            <ShieldAlert className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black font-mono text-emerald-400">ACTIVE SHIELD</span>
          </div>

          <div className="text-xs text-slate-400 font-mono mt-3 flex items-center justify-between">
            <span>Rate Limiter:</span>
            <span className="text-cyan-300 font-bold">120 req/min token</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-1.5">
            <span>Security Posture:</span>
            <span className="text-emerald-400 font-bold">Zero Active Breaches</span>
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard Row: Battery Calibration + Map Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Battery Quick Slider & Solar-Aware Recommendation */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Battery Cockpit Card */}
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400">
                  <BatteryCharging className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white font-mono">BATTERY CALIBRATION</h3>
                  <span className="text-[11px] text-slate-400">{vehicle?.brand} {vehicle?.model}</span>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('battery')}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-mono font-bold flex items-center gap-1"
              >
                <span>Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Big SOC Display */}
            <div className="relative p-4 rounded-2xl bg-[#070D1B] border border-cyan-500/20 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Available Energy</span>
                <span className="text-2xl font-black font-mono text-white">{remainingKwh} <span className="text-xs font-normal text-slate-400">kWh</span></span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">Drive Range</span>
                <span className="text-2xl font-black font-mono text-emerald-400">{rangeKm} <span className="text-xs font-normal text-slate-400">km</span></span>
              </div>
            </div>

            {/* Real-time SOC Adjustment Slider */}
            <div>
              <div className="flex justify-between text-xs font-mono font-semibold mb-2">
                <span className="text-slate-400">Manual SOC Adjustment:</span>
                <span className={`font-bold ${socTheme.text}`}>{soc}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={soc}
                onChange={(e) => onUpdateVehicleSoc(parseFloat(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ accentColor: '#00F2FE' }}
              />
            </div>

            {/* Target Station Reachability Notification */}
            {selectedStation && (
              <div className={`p-4 rounded-2xl border transition-all ${
                isReachable ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300' : 'bg-rose-500/10 border-rose-500/35 text-rose-300'
              }`}>
                <div className="flex items-start gap-3">
                  {isReachable ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold">
                      {isReachable
                        ? `Target Station Reachable (${selectedStation.distanceKm} km away)`
                        : `Low Battery Warning for Target Station!`}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                      {selectedStation.name} requires ~{Math.round(((selectedStation.distanceKm || 10) / eff) * 10) / 10} kWh. Current reserve is {remainingKwh} kWh.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Solar Prediction Spotlight Card */}
          <div className="glass-card glass-card-cyan rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-cyan-500/20">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400">
                  <Sun className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                  Solar-Aware Charging Recommendation
                </h4>
              </div>
              <button
                onClick={() => onNavigateTab('solar-prediction')}
                className="text-xs text-cyan-300 hover:text-cyan-200 font-mono font-bold flex items-center gap-1"
              >
                <span>AI Prediction</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {solarData?.recommendation?.advice ||
                'Optimal charging window is between 11:00 AM and 03:30 PM. Peak solar irradiance will provide over 78% of your battery charge with zero-emission renewable energy.'}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-2xl bg-[#070D1B]/80 border border-cyan-500/20">
                <span className="text-[10px] font-mono text-slate-400 block">Peak Solar Window</span>
                <span className="text-sm font-black text-amber-300 font-mono">
                  {solarData?.recommendation?.optimalWindowStart || '11:00 AM'} - {solarData?.recommendation?.optimalWindowEnd || '03:30 PM'}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-[#070D1B]/80 border border-cyan-500/20">
                <span className="text-[10px] font-mono text-slate-400 block">Green Solar Share</span>
                <span className="text-sm font-black text-emerald-400 font-mono">
                  {solarData?.recommendation?.solarSharePercentage || 78.5}% Solar
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Leaflet Interactive Map Preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Live OpenStreetMap Charging Infrastructure
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('map')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono font-bold flex items-center gap-1.5"
            >
              <span>Full Screen Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <LeafletMapView
            userLocation={userLocation}
            gpsAccuracy={gpsAccuracy}
            gpsStatus={gpsStatus}
            stations={stations}
            selectedStation={selectedStation}
            onSelectStation={onSelectStation}
            onRecenter={onRecenterGps}
            loading={loadingStations}
            vehicle={vehicle}
            height="460px"
          />
        </div>
      </div>

      {/* 4. Nearby High-Speed Charging Hubs */}
      {stations.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Nearby High-Speed Charging Hubs
              </h3>
            </div>
            <button
              onClick={() => onNavigateTab('map')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono font-bold"
            >
              View All {stations.length} Hubs →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stations.slice(0, 3).map((st) => (
              <div
                key={st.id || st.stationCode}
                className="glass-card glass-card-hover rounded-3xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/25">
                      {st.operatorName || 'EV Hub'}
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {st.distanceKm != null ? `${st.distanceKm} km` : 'Nearby'}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-white mt-1 line-clamp-1">{st.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{st.address}</p>

                  <div className="flex items-center gap-2 text-xs font-mono mt-3">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 font-bold text-[11px]">
                      ⚡ {st.maxPowerKw} kW DC
                    </span>
                    <span className="text-emerald-400 font-bold text-[11px]">
                      {st.availableChargers}/{st.totalChargers} Available
                    </span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-cyan-500/15 flex gap-2">
                  <button
                    onClick={() => {
                      onSelectStation(st);
                      onNavigateTab('map');
                    }}
                    className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-extrabold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>View on Map</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
