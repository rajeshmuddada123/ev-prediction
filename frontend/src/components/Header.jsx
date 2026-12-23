import React, { useState } from 'react';
import {
  Menu,
  MapPin,
  BatteryMedium,
  Bell,
  ChevronDown,
  Navigation,
  Locate,
  AlertCircle,
  Loader2,
  Zap,
  ShieldCheck,
  Sun,
  Activity,
} from 'lucide-react';

export default function Header({
  activeTab = 'home',
  onOpenMobileMenu,
  userLocation,
  locationName,
  onChangeLocation,
  onRecenterGps,
  gpsStatus = 'ACTIVE',
  vehicle,
  onOpenNotifications,
  unreadCount = 0,
  activeChargingSession,
  activeTracking,
  solarSummary,
  onNavigateTab,
}) {
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const presetCities = [
    { name: 'New Delhi NCR',    lat: 28.6139, lon: 77.2090 },
    { name: 'Bengaluru IT Hub', lat: 12.9716, lon: 77.5946 },
    { name: 'Mumbai BKC',       lat: 19.0760, lon: 72.8777 },
    { name: 'Hyderabad HITEC',  lat: 17.3850, lon: 78.4867 },
    { name: 'Chennai Central',  lat: 13.0827, lon: 80.2707 },
    { name: 'Pune Hinjawadi',   lat: 18.5204, lon: 73.8567 },
  ];

  const pageTitles = {
    home: { title: 'Energy & Fleet Overview', subtitle: 'Real-time telemetry, solar generation & predictive charging' },
    map: { title: 'EV Charging Station Locator', subtitle: 'Live OpenStreetMap charging infrastructure & battery reachability' },
    battery: { title: 'Battery Analytics & Telemetry', subtitle: 'State of charge (SOC) modeling, consumption & discharge curves' },
    solar: { title: 'Solar Energy Monitoring', subtitle: 'Photovoltaic generation telemetry, diurnal curves & grid offset' },
    weather: { title: 'Atmospheric Weather Telemetry', subtitle: 'Microclimate data, solar irradiance & temperature efficiency impact' },
    'solar-prediction': { title: 'Solar-Aware EV Charging Prediction', subtitle: 'Intelligent green charging windows, energy cost & grid savings' },
    security: { title: 'Cybersecurity & Threat Defense', subtitle: 'Multi-layer API inspection, rate limiting & anomalous telemetry firewall' },
  };

  const currentMeta = pageTitles[activeTab] || pageTitles.home;

  const socPct = vehicle?.currentSocPercentage ?? 75;
  const rangeKm = vehicle
    ? Math.round(((vehicle.batteryCapacityKwh * socPct) / 100) * vehicle.efficiencyKmPerKwh)
    : 0;

  const getSocBadge = (pct) => {
    if (pct <= 20) return { color: 'text-rose-400', border: 'border-rose-500/40', bg: 'bg-rose-500/15' };
    if (pct <= 40) return { color: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/15' };
    if (pct <= 70) return { color: 'text-yellow-400', border: 'border-yellow-500/40', bg: 'bg-yellow-500/15' };
    return { color: 'text-emerald-400', border: 'border-emerald-500/40', bg: 'bg-emerald-500/15' };
  };

  const socTheme = getSocBadge(socPct);

  return (
    <header className="sticky top-0 z-30 h-20 bg-[#070C18]/90 backdrop-blur-2xl border-b border-cyan-500/15 px-4 sm:px-8 flex items-center justify-between shadow-xl shadow-cyan-950/20">
      {/* Left: Mobile hamburger & Page Header */}
      <div className="flex items-center gap-4 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-slate-400 hover:text-cyan-300 rounded-xl bg-slate-900/80 border border-cyan-500/20 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0 hidden sm:block">
          <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
            <span>{currentMeta.title}</span>
          </h2>
          <p className="text-[11px] text-slate-400 truncate max-w-md">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      {/* Right: Cockpit Status & Telemetry HUD */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Location Selector Pill */}
        <div className="relative">
          <button
            onClick={() => setShowLocationDropdown(!showLocationDropdown)}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#0B1325] border border-cyan-500/20 hover:border-cyan-400/50 text-xs font-semibold text-slate-200 transition-all shadow-md"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="max-w-[110px] sm:max-w-[150px] truncate">{locationName || 'Location'}</span>
            <ChevronDown className="w-3 h-3 text-slate-500 shrink-0" />
          </button>

          {showLocationDropdown && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#091122] border border-cyan-500/30 shadow-2xl py-2 z-50 backdrop-blur-xl">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                Geospatial Coordinates
              </div>

              <button
                onClick={() => {
                  if (onRecenterGps) onRecenterGps();
                  setShowLocationDropdown(false);
                }}
                className="w-full text-left px-3 py-2.5 text-xs font-bold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 flex items-center gap-2 border-y border-cyan-500/20 transition-colors"
              >
                <Locate className="w-4 h-4 text-cyan-400" />
                <span>Acquire Browser GPS (Live)</span>
              </button>

              <div className="max-h-48 overflow-y-auto pt-1">
                {presetCities.map((city) => (
                  <button
                    key={city.name}
                    onClick={() => {
                      onChangeLocation(city.lat, city.lon, city.name);
                      setShowLocationDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-cyan-500/10 hover:text-cyan-300 flex items-center justify-between transition-colors"
                  >
                    <span className="font-medium">{city.name}</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {city.lat.toFixed(1)}, {city.lon.toFixed(1)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* GPS Live Status Pill */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-2xl text-[11px] font-semibold bg-[#0B1325] border border-cyan-500/20 text-slate-300">
          {gpsStatus === 'ACTIVE' ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-neon-pulse" />
              <span className="text-emerald-300 font-mono font-bold">GPS ONLINE</span>
            </>
          ) : gpsStatus === 'SEEKING' ? (
            <>
              <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
              <span className="text-cyan-300 font-mono">SEEKING SATELLITES...</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-3 h-3 text-amber-400" />
              <span className="text-amber-300 font-mono">REGIONAL</span>
            </>
          )}
        </div>

        {/* Vehicle Battery HUD */}
        {vehicle && (
          <div className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border ${socTheme.bg} ${socTheme.border} text-xs shadow-md shadow-cyan-950/20`}>
            <BatteryMedium className={`w-4 h-4 ${socTheme.color}`} />
            <div className="flex items-baseline gap-1.5">
              <span className={`font-black font-mono text-sm ${socTheme.color}`}>{socPct}%</span>
              <span className="text-[11px] text-slate-400 font-mono hidden xl:inline">
                ({rangeKm} km)
              </span>
            </div>
          </div>
        )}

        {/* Cybersecurity Shield Status Button */}
        <button
          onClick={() => onNavigateTab && onNavigateTab('security')}
          className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400/60 text-cyan-300 text-xs font-mono font-bold transition-all cursor-pointer"
          title="Open Cybersecurity & WAF Dashboard"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
          <span>WAF SECURE</span>
        </button>

        {/* Notification Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2.5 text-slate-300 hover:text-white rounded-2xl bg-[#0B1325] border border-cyan-500/20 hover:border-cyan-400/50 transition-all shadow-md shadow-cyan-950/20"
          title="Notifications & Security Alerts"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
