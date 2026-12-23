import React, { useState, useEffect } from 'react';
import LeafletMapView from '../components/LeafletMapView';
import { api } from '../api/client';
import {
  Navigation,
  Play,
  Square,
  Compass,
  Clock,
  Gauge,
  BatteryMedium,
  CheckCircle,
  AlertCircle,
  MapPin,
  Locate,
  Radio,
} from 'lucide-react';

export default function TrackingView({
  stations = [],
  selectedStation,
  onSelectStation,
  userLocation,
  gpsAccuracy,
  gpsStatus,
  onRecenterGps,
  vehicle,
}) {
  const [targetStationId, setTargetStationId] = useState(selectedStation ? selectedStation.id : (stations[0]?.id || 1));
  const [isTracking, setIsTracking] = useState(false);
  const [trackingPos, setTrackingPos] = useState(userLocation);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [heading, setHeading] = useState(45);
  const [remainingKm, setRemainingKm] = useState(0);
  const [etaMins, setEtaMins] = useState(0);
  const [routeCoords, setRouteCoords] = useState([]);
  const [batterySoc, setBatterySoc] = useState(vehicle?.currentSocPercentage || 75);

  const targetStation = stations.find((s) => s.id === Number(targetStationId)) || stations[0];

  // Fetch route when target changes or tracking starts
  useEffect(() => {
    if (!targetStation) return;
    const fetchRoute = async () => {
      const res = await api.fetchRoute(
        trackingPos.lat,
        trackingPos.lon,
        targetStation.latitude,
        targetStation.longitude
      );
      setRouteCoords(res.coordinates);
      setRemainingKm(res.distanceKm);
      setEtaMins(res.durationMinutes);
    };
    fetchRoute();
  }, [targetStationId]);

  // Live simulation / GPS tick loop when tracking is active
  useEffect(() => {
    let interval = null;
    if (isTracking && targetStation && routeCoords.length > 0) {
      let stepIndex = 0;
      setCurrentSpeed(42);

      interval = setInterval(() => {
        if (stepIndex < routeCoords.length) {
          const [lon, lat] = routeCoords[stepIndex];
          setTrackingPos({ lat, lon });
          stepIndex++;

          // Distance decay
          const fractionRemaining = 1.0 - (stepIndex / routeCoords.length);
          const rem = Math.max(0.1, Math.round(remainingKm * fractionRemaining * 10) / 10);
          setRemainingKm(rem);
          setEtaMins(Math.max(1, Math.round((rem / 40) * 60)));

          // Tiny battery consumption
          setBatterySoc((prev) => Math.max(5, Math.round((prev - 0.05) * 10) / 10));

          // Post update to backend
          api.updateTracking({
            targetStationId: targetStation.id,
            latitude: lat,
            longitude: lon,
            speedKmh: 42.0,
            heading: 65.0,
            batteryPercentage: batterySoc,
          }).catch(() => {});
        } else {
          // Arrived
          setIsTracking(false);
          setCurrentSpeed(0);
        }
      }, 2000);
    } else {
      setCurrentSpeed(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTracking, targetStation, routeCoords]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Navigation className="w-6 h-6 text-teal-400" />
            <span>Live GPS Navigation &amp; Fleet Telemetry</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Turn-by-turn routing via Open Source Routing Machine (OSRM) and continuous battery burn rate monitoring.
          </p>
        </div>

        {/* Live HUD Status Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0F1B2D] border border-[#1E3A5F] text-xs font-mono shadow-sm">
          <span className={`w-2.5 h-2.5 rounded-full ${isTracking ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
          <span className={isTracking ? 'text-emerald-300 font-bold' : 'text-slate-400'}>
            {isTracking ? 'LIVE NAVIGATION BROADCAST' : 'NAV STANDBY'}
          </span>
        </div>
      </div>

      {/* Target Selector & Real-Time Cockpit Bar */}
      <div className="bg-[#0F1B2D] border border-[#1E3A5F] rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Target Station Select */}
          <div className="flex-1 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-teal-400 shrink-0" />
            <div className="flex-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Active Destination Charging Station
              </label>
              <select
                value={targetStationId}
                onChange={(e) => {
                  setTargetStationId(e.target.value);
                  const st = stations.find((s) => s.id === Number(e.target.value));
                  if (st && onSelectStation) onSelectStation(st);
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#060D1A] border border-[#1E3A5F] text-sm text-slate-100 font-bold focus:outline-none focus:border-teal-500"
              >
                {stations.map((s) => (
                  <option key={s.id || s.stationCode} value={s.id}>
                    {s.name} ({s.distanceKm != null ? `${s.distanceKm} km` : 'Near'}) — {s.maxPowerKw}kW
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Start / Stop Navigation Button */}
          <div className="flex items-center gap-2">
            {!isTracking ? (
              <button
                onClick={() => setIsTracking(true)}
                className="px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-teal-600/25 transition-all hover:scale-105"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start Live Navigation</span>
              </button>
            ) : (
              <button
                onClick={() => setIsTracking(false)}
                className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-rose-600/25 transition-all"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>End Navigation</span>
              </button>
            )}
          </div>
        </div>

        {/* Real-time Cockpit Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#1E3A5F]">
          <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Remaining Distance</span>
            <span className="text-2xl font-black text-teal-400 font-mono">{remainingKm}</span>
            <span className="text-[10px] text-slate-500 block">kilometres to destination</span>
          </div>

          <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Estimated Arrival (ETA)</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">~{etaMins}</span>
            <span className="text-[10px] text-slate-500 block">minutes driving</span>
          </div>

          <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Current Speed</span>
            <span className="text-2xl font-black text-slate-100 font-mono">{currentSpeed}</span>
            <span className="text-[10px] text-slate-500 block">km/h GPS telemetry</span>
          </div>

          <div className="p-3 rounded-xl bg-[#060D1A] border border-[#1E3A5F]">
            <span className="text-[10px] text-slate-400 block font-medium">Live Battery SOC</span>
            <span className="text-2xl font-black text-amber-400 font-mono">{batterySoc}%</span>
            <span className="text-[10px] text-slate-500 block">vehicle battery reserve</span>
          </div>
        </div>
      </div>

      {/* Main Full-Scale Leaflet Map View */}
      <LeafletMapView
        userLocation={userLocation}
        gpsAccuracy={gpsAccuracy}
        gpsStatus={gpsStatus}
        stations={stations}
        selectedStation={targetStation}
        routeCoordinates={routeCoords}
        trackingPosition={isTracking ? trackingPos : null}
        onRecenter={onRecenterGps}
        height="560px"
      />
    </div>
  );
}
