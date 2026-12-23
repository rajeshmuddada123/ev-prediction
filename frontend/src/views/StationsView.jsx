import React, { useState } from 'react';
import LeafletMapView from '../components/LeafletMapView';
import {
  MapPin,
  Search,
  Filter,
  Zap,
  Navigation,
  Clock,
  BatteryMedium,
  CheckCircle,
  XCircle,
  Locate,
  AlertTriangle,
  Compass,
  ArrowRight,
} from 'lucide-react';

export default function StationsView({
  stations = [],
  userLocation,
  gpsAccuracy,
  gpsStatus,
  selectedStation,
  onSelectStation,
  onTrackToStation,
  onRecenterGps,
  routeCoordinates,
  loadingStations,
  vehicle,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConnector, setSelectedConnector] = useState('ALL');
  const [minPower, setMinPower] = useState(0);
  const [maxDistance, setMaxDistance] = useState(50);

  // Filter stations based on user inputs
  const filteredStations = stations.filter((st) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = st.name.toLowerCase().includes(q);
      const matchCity = (st.city || '').toLowerCase().includes(q);
      const matchAddress = (st.address || '').toLowerCase().includes(q);
      const matchOp = (st.operatorName || '').toLowerCase().includes(q);
      if (!matchName && !matchCity && !matchAddress && !matchOp) return false;
    }

    if (st.distanceKm != null && st.distanceKm > maxDistance) {
      return false;
    }

    if (minPower > 0 && st.maxPowerKw < minPower) {
      return false;
    }

    if (selectedConnector !== 'ALL') {
      const hasConnector = st.connectors && st.connectors.some(
        (c) => c.connectorType.toLowerCase() === selectedConnector.toLowerCase()
      );
      if (!hasConnector) return false;
    }

    return true;
  });

  const currentEnergyKwh = vehicle ? (vehicle.batteryCapacityKwh * vehicle.currentSocPercentage) / 100 : 30;

  return (
    <div className="space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="glass-card rounded-3xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cyan-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search charging stations by city, area, network or operator..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-[#080D1A] border border-cyan-500/25 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Connector Dropdown */}
            <select
              value={selectedConnector}
              onChange={(e) => setSelectedConnector(e.target.value)}
              className="px-3.5 py-2.5 rounded-2xl bg-[#080D1A] border border-cyan-500/25 text-xs font-mono font-bold text-slate-300 focus:outline-none focus:border-cyan-400"
            >
              <option value="ALL">All Connectors</option>
              <option value="CCS2">CCS2 (DC Fast)</option>
              <option value="Type 2">Type 2 (AC)</option>
              <option value="CHAdeMO">CHAdeMO (DC)</option>
              <option value="GB/T">GB/T (DC)</option>
            </select>

            {/* Min Speed */}
            <select
              value={minPower}
              onChange={(e) => setMinPower(Number(e.target.value))}
              className="px-3.5 py-2.5 rounded-2xl bg-[#080D1A] border border-cyan-500/25 text-xs font-mono font-bold text-slate-300 focus:outline-none focus:border-cyan-400"
            >
              <option value="0">All Speeds</option>
              <option value="50">Fast (≥ 50 kW)</option>
              <option value="120">Superfast (≥ 120 kW)</option>
              <option value="180">Hypercharger (≥ 180 kW)</option>
            </select>
          </div>
        </div>

        {/* Distance Range Slider */}
        <div className="flex items-center gap-4 text-xs text-slate-400 pt-2 border-t border-cyan-500/15">
          <span className="whitespace-nowrap font-mono font-semibold text-slate-300">
            Search Radius: <span className="text-cyan-400 font-bold">{maxDistance} km</span>
          </span>
          <input
            type="range"
            min="5"
            max="100"
            step="5"
            value={maxDistance}
            onChange={(e) => setMaxDistance(Number(e.target.value))}
            className="w-full max-w-xs h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            style={{ accentColor: '#00F2FE' }}
          />
          <span className="text-slate-400 font-mono text-[11px] ml-auto">
            Showing {filteredStations.length} of {stations.length} hubs
          </span>
        </div>
      </div>

      {/* Main Grid: Leaflet Map (Left) + Stations Directory (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Leaflet Map Preview */}
        <div className="lg:col-span-7 sticky top-24">
          <LeafletMapView
            userLocation={userLocation}
            gpsAccuracy={gpsAccuracy}
            gpsStatus={gpsStatus}
            stations={filteredStations}
            selectedStation={selectedStation}
            routeCoordinates={routeCoordinates}
            onSelectStation={onSelectStation}
            onRecenter={onRecenterGps}
            loading={loadingStations}
            vehicle={vehicle}
            height="580px"
          />
        </div>

        {/* Stations Directory List */}
        <div className="lg:col-span-5 space-y-3.5 max-h-[580px] overflow-y-auto pr-1">
          {filteredStations.length === 0 ? (
            <div className="glass-card rounded-3xl p-8 text-center text-slate-400 text-xs font-mono">
              No charging stations match your search and filter criteria. Try expanding the radius slider or resetting filters.
            </div>
          ) : (
            filteredStations.map((st) => {
              const isSelected = selectedStation && (selectedStation.id === st.id || selectedStation.stationCode === st.stationCode);
              const hasAvailable = (st.availableChargers || 0) > 0;
              const isOsm = st.stationCode && st.stationCode.startsWith('OSM-');

              // Battery required estimate
              const requiredKwh = st.distanceKm != null && vehicle
                ? Math.round((st.distanceKm / (vehicle.efficiencyKmPerKwh || 7.0)) * 10) / 10
                : null;
              const isReachable = requiredKwh != null ? currentEnergyKwh >= requiredKwh * 1.15 : true;

              return (
                <div
                  key={st.id || st.stationCode}
                  onClick={() => onSelectStation(st)}
                  className={`p-4 rounded-3xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B172E] border-cyan-400 ring-2 ring-cyan-500/30 shadow-xl shadow-cyan-950/40'
                      : 'glass-card hover:border-cyan-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/25">
                        {st.operatorName || 'EV Hub'}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-2 leading-snug">{st.name}</h4>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-cyan-400 font-mono block">
                        {st.distanceKm != null ? `${st.distanceKm} km` : ''}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">₹{st.costPerKwh || 12}/kWh</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mb-2.5 line-clamp-1">{st.address}</p>

                  {/* Battery Sufficiency Check */}
                  {requiredKwh != null && (
                    <div className="flex items-center gap-1.5 text-[11px] mb-2.5 font-mono">
                      {isReachable ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Requires ~{requiredKwh} kWh (Reachable with Safe Margin)</span>
                        </span>
                      ) : (
                        <span className="text-rose-400 flex items-center gap-1 font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                          <span>Needs ~{requiredKwh} kWh (Low Battery Warning!)</span>
                        </span>
                      )}
                    </div>
                  )}

                  {/* Charger Availability & Connectors */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3 pt-2.5 border-t border-cyan-500/15">
                    <div className="flex items-center gap-1.5 font-bold font-mono">
                      {isOsm ? (
                        <span className="text-slate-400 font-semibold text-[11px]">
                          OpenStreetMap Public Listing
                        </span>
                      ) : hasAvailable ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">
                            {st.availableChargers} of {st.totalChargers} Available
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                          <span className="text-rose-400">All Occupied ({st.totalChargers}/{st.totalChargers})</span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
                      <span>⚡ {st.maxPowerKw} kW DC</span>
                      <span className="text-slate-600">•</span>
                      <span>{st.operatingHours || '24/7'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStation(st);
                      }}
                      className="w-full py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20 transition-all"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      <span>Plot Route on Map</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
