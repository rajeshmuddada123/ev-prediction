import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Locate,
  AlertCircle,
  Loader2,
  Navigation,
  Compass,
} from 'lucide-react';

export default function LeafletMapView({
  userLocation = { lat: 28.6139, lon: 77.2090 },
  gpsAccuracy = null,
  gpsStatus = 'ACTIVE',
  stations = [],
  selectedStation = null,
  routeCoordinates = null,
  onSelectStation,
  onRecenter,
  height = '500px',
  interactive = true,
  trackingPosition = null,
  loading = false,
  vehicle = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const trackingMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [userLocation.lat, userLocation.lon],
      zoom: 13,
      zoomControl: false,
      attributionControl: true,
    });

    // Standard OpenStreetMap raster tiles
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" style="color:#00f2fe;">OpenStreetMap</a> contributors',
    }).addTo(map);

    L.control.zoom({ position: 'topright' }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update user GPS location marker & accuracy circle
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const lat = userLocation.lat;
    const lon = userLocation.lon;

    const userIcon = L.divIcon({
      className: 'user-gps-marker',
      html: `
        <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background: rgba(0, 242, 254, 0.35); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 18px; height: 18px; border-radius: 50%; background: #00F2FE; border: 3px solid #070C18; box-shadow: 0 0 16px rgba(0,242,254,0.9);"></div>
        </div>
      `,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([lat, lon]);
    } else {
      userMarkerRef.current = L.marker([lat, lon], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
      userMarkerRef.current.bindTooltip('<b style="color:#00F2FE; font-family:monospace;">Your Current GPS Location</b>', { direction: 'top', offset: [0, -12] });
    }

    if (gpsAccuracy && gpsAccuracy < 1000) {
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.setLatLng([lat, lon]);
        accuracyCircleRef.current.setRadius(gpsAccuracy);
      } else {
        accuracyCircleRef.current = L.circle([lat, lon], {
          radius: gpsAccuracy,
          color: '#00F2FE',
          weight: 1.5,
          opacity: 0.5,
          fillColor: '#00F2FE',
          fillOpacity: 0.08,
        }).addTo(map);
      }
    } else if (accuracyCircleRef.current) {
      accuracyCircleRef.current.remove();
      accuracyCircleRef.current = null;
    }
  }, [userLocation, gpsAccuracy]);

  // Update Tracking Vehicle Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (trackingPosition) {
      const carIcon = L.divIcon({
        className: 'vehicle-nav-marker',
        html: `
          <div style="background: #10B981; border: 2.5px solid #FFFFFF; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 16px rgba(16,185,129,0.9);">
            <span style="font-size: 16px;">⚡</span>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      if (trackingMarkerRef.current) {
        trackingMarkerRef.current.setLatLng([trackingPosition.lat, trackingPosition.lon]);
      } else {
        trackingMarkerRef.current = L.marker([trackingPosition.lat, trackingPosition.lon], { icon: carIcon, zIndexOffset: 2000 }).addTo(map);
      }
    } else if (trackingMarkerRef.current) {
      trackingMarkerRef.current.remove();
      trackingMarkerRef.current = null;
    }
  }, [trackingPosition]);

  // Render Charging Stations Markers with Dark Tech Popups
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    stations.forEach((st) => {
      if (!st.latitude || !st.longitude) return;

      const isSelected = selectedStation && (selectedStation.id === st.id || selectedStation.stationCode === st.stationCode);
      const isAvailable = (st.availableChargers || 0) > 0;
      const isOsm = st.stationCode && st.stationCode.startsWith('OSM-');

      const pinColor = isSelected ? '#00F2FE' : (isAvailable ? '#10B981' : '#F59E0B');
      const textColor = isSelected ? '#060A13' : '#FFFFFF';
      const pinScale = isSelected ? 'scale(1.15)' : 'scale(1.0)';
      const glow = isSelected ? 'box-shadow: 0 0 16px rgba(0,242,254,0.85);' : 'box-shadow: 0 4px 12px rgba(0,0,0,0.6);';

      const pinHtml = `
        <div style="display: flex; align-items: center; transform: ${pinScale}; transition: transform 0.2s; cursor: pointer;">
          <div style="background: ${pinColor}; color: ${textColor}; border: 2px solid #070C18; padding: 3px 8px; border-radius: 12px; font-weight: 800; font-size: 11px; font-family: monospace; ${glow} display: flex; align-items: center; gap: 4px; white-space: nowrap;">
            <span>⚡</span>
            <span>${st.maxPowerKw || 50}kW</span>
          </div>
        </div>
      `;

      const stationIcon = L.divIcon({
        className: 'custom-station-pin',
        html: pinHtml,
        iconSize: [70, 26],
        iconAnchor: [35, 13],
      });

      const marker = L.marker([st.latitude, st.longitude], { icon: stationIcon });

      const connectorLabels = st.connectors && st.connectors.length > 0
        ? st.connectors.map(c => `${c.connectorType} (${c.powerKw}kW ${c.currentType})`).join(', ')
        : 'CCS2, Type 2 AC';

      // Battery sufficiency check
      let batteryEstHtml = '';
      if (vehicle && st.distanceKm != null) {
        const requiredEnergyKwh = Math.round((st.distanceKm / (vehicle.efficiencyKmPerKwh || 7.0)) * 10) / 10;
        const currentEnergyKwh = Math.round(((vehicle.batteryCapacityKwh * vehicle.currentSocPercentage) / 100) * 10) / 10;
        const isReachable = currentEnergyKwh >= requiredEnergyKwh * 1.15;

        batteryEstHtml = `
          <div style="margin-top: 8px; padding: 8px 10px; border-radius: 10px; background: ${isReachable ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.15)'}; border: 1px solid ${isReachable ? 'rgba(16,185,129,0.35)' : 'rgba(239,68,68,0.4)'}; font-size: 11px;">
            <div style="font-weight: 700; color: ${isReachable ? '#34D399' : '#F87171'}; display:flex; align-items:center; gap:4px;">
              <span>${isReachable ? '✓ Battery Sufficient' : '⚠️ Low Battery Warning'}</span>
            </div>
            <div style="color: #94A3B8; font-size: 10px; margin-top: 3px;">
              Requires ~${requiredEnergyKwh} kWh • You have ${currentEnergyKwh} kWh
            </div>
          </div>
        `;
      }

      const popupContent = document.createElement('div');
      popupContent.style.minWidth = '240px';
      popupContent.innerHTML = `
        <div style="padding: 2px; color: #F1F5F9; font-family: sans-serif;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; color: #00F2FE; background: rgba(0,242,254,0.12); padding: 3px 7px; border-radius: 6px; border: 1px solid rgba(0,242,254,0.3); font-family: monospace;">
              ${st.operatorName || 'EV Station'}
            </span>
            <span style="font-size: 12px; font-weight: 800; color: #38BDF8; font-family: monospace;">
              ${st.distanceKm != null ? st.distanceKm + ' km' : ''}
            </span>
          </div>

          <h4 style="font-size: 14px; font-weight: 800; color: #FFFFFF; margin: 4px 0 2px 0;">${st.name}</h4>
          <p style="font-size: 11px; color: #94A3B8; margin: 0 0 6px 0;">${st.address}</p>

          <div style="font-size: 11px; color: #CBD5E1; line-height: 1.5; border-top: 1px solid rgba(56,189,248,0.2); padding-top: 6px;">
            <div>⚡ <b>Speed:</b> ${st.maxPowerKw} kW DC Fast</div>
            <div>🔌 <b>Ports:</b> ${connectorLabels}</div>
            <div>⏱️ <b>Hours:</b> ${st.operatingHours || '24/7'}</div>
            <div style="color: ${st.availableChargers > 0 ? '#34D399' : '#FB923C'}; font-weight: 700; margin-top: 3px;">
              ● ${isOsm ? 'OpenStreetMap Public Station' : `${st.availableChargers} of ${st.totalChargers} Available`}
            </div>
          </div>

          ${batteryEstHtml}

          <div style="margin-top: 10px;">
            <button id="btn-select-${st.id || st.stationCode}" style="width: 100%; padding: 8px; border-radius: 10px; background: linear-gradient(135deg, #00F2FE, #0891B2); border: none; color: #070C18; font-size: 11px; font-weight: 800; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 10px rgba(0,242,254,0.3);">
              Select & View Route
            </button>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);
      marker.on('popupopen', () => {
        const btnSelect = document.getElementById(`btn-select-${st.id || st.stationCode}`);
        if (btnSelect) {
          btnSelect.onclick = () => {
            if (onSelectStation) onSelectStation(st);
            marker.closePopup();
          };
        }
      });

      marker.on('click', () => {
        if (onSelectStation) onSelectStation(st);
      });

      markersLayer.addLayer(marker);
    });
  }, [stations, selectedStation, vehicle]);

  // Update Route Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
      routePolylineRef.current = null;
    }

    if (routeCoordinates && routeCoordinates.length > 0) {
      const leafletCoords = routeCoordinates.map((c) => [c[1], c[0]]);

      routePolylineRef.current = L.polyline(leafletCoords, {
        color: '#00F2FE',
        weight: 5,
        opacity: 0.9,
        lineJoin: 'round',
      }).addTo(map);

      map.fitBounds(routePolylineRef.current.getBounds(), { padding: [50, 50], maxZoom: 15 });
    }
  }, [routeCoordinates]);

  // Center on user position
  const handleRecenterClick = () => {
    const map = mapInstanceRef.current;
    if (map && userLocation) {
      map.flyTo([userLocation.lat, userLocation.lon], 14, { duration: 1.2 });
    }
    if (onRecenter) onRecenter();
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-cyan-500/25 shadow-2xl" style={{ height }}>
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating GPS Recenter Button */}
      <button
        onClick={handleRecenterClick}
        title="Recenter Map to My GPS Location"
        className="absolute bottom-5 right-5 z-[500] px-4 py-2.5 rounded-2xl bg-[#091122]/90 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 hover:text-white shadow-2xl backdrop-blur-xl transition-all hover:scale-105 flex items-center gap-2 text-xs font-bold font-mono"
      >
        <Locate className="w-4 h-4 text-cyan-400" />
        <span className="hidden sm:inline">Recenter GPS</span>
      </button>

      {/* Floating GPS Status Pill */}
      <div className="absolute top-4 left-4 z-[500] flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#091122]/90 border border-cyan-500/30 text-xs font-semibold backdrop-blur-xl shadow-xl text-slate-200">
        {gpsStatus === 'ACTIVE' ? (
          <>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-neon-pulse" />
            <span className="text-emerald-300 font-mono font-bold">GPS ACTIVE</span>
            {gpsAccuracy && <span className="text-[10px] text-cyan-300 font-mono">±{Math.round(gpsAccuracy)}m</span>}
          </>
        ) : gpsStatus === 'SEEKING' ? (
          <>
            <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
            <span className="text-cyan-300 font-mono">CONNECTING SATELLITES...</span>
          </>
        ) : (
          <>
            <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-amber-300 font-mono">REGIONAL MODE</span>
          </>
        )}
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 z-[600] bg-[#070C18]/70 backdrop-blur-sm flex items-center justify-center">
          <div className="px-5 py-3 rounded-2xl bg-[#0B1426] border border-cyan-500/30 shadow-2xl flex items-center gap-3 text-xs font-bold text-cyan-300 font-mono">
            <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
            <span>Scanning OpenStreetMap Charging Grid...</span>
          </div>
        </div>
      )}
    </div>
  );
}
