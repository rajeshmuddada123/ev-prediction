import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import NotificationDrawer from './components/NotificationDrawer';
import ActiveSessionBar from './components/ActiveSessionBar';

import HomeView from './views/HomeView';
import StationsView from './views/StationsView';
import BatteryView from './views/BatteryView';
import SolarView from './views/SolarView';
import WeatherView from './views/WeatherView';
import SolarPredictionView from './views/SolarPredictionView';
import SecurityView from './views/SecurityView';

import { api } from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || 'home';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationDrawerOpen, setNotificationDrawerOpen] = useState(false);

  // GPS state
  const [userLocation, setUserLocation] = useState({ lat: 28.6139, lon: 77.2090 });
  const [locationName, setLocationName] = useState('New Delhi NCR');
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('SEEKING');

  // Core vehicle state
  const [vehicle, setVehicle] = useState({
    brand: 'Tata Motors',
    model: 'Nexon EV Max',
    batteryCapacityKwh: 40.5,
    currentSocPercentage: 75.0,
    efficiencyKmPerKwh: 7.2,
    connectorType: 'CCS2',
  });

  const [stations, setStations] = useState([]);
  const [selectedStation, setSelectedStation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState(null);
  const [activeChargingSession, setActiveChargingSession] = useState(null);
  const [activeTracking, setActiveTracking] = useState(false);
  const [loadingStations, setLoadingStations] = useState(false);

  const [solarData, setSolarData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const lastFetchedLocationRef = useRef({ lat: 0, lon: 0 });

  // 1. Continuous Live GPS via navigator.geolocation.watchPosition()
  useEffect(() => {
    let watchId = null;
    if ('geolocation' in navigator) {
      setGpsStatus('SEEKING');
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const accuracy = pos.coords.accuracy;
          setUserLocation({ lat, lon });
          setGpsAccuracy(accuracy);
          setGpsStatus('ACTIVE');
          setLocationName(`GPS Live (±${Math.round(accuracy)}m)`);
        },
        (err) => {
          if (err.code === 1) {
            setGpsStatus('DENIED');
            setLocationName('GPS Permission Denied');
          } else {
            setGpsStatus('UNAVAILABLE');
            setLocationName('GPS Regional Mode');
          }
        },
        { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 }
      );
    } else {
      setGpsStatus('UNAVAILABLE');
    }
    return () => {
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  const handleRecenterGps = () => {
    if ('geolocation' in navigator) {
      setGpsStatus('SEEKING');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          setGpsAccuracy(pos.coords.accuracy);
          setGpsStatus('ACTIVE');
          setLocationName(`GPS Live (±${Math.round(pos.coords.accuracy)}m)`);
        },
        (err) => {
          setGpsStatus(err.code === 1 ? 'DENIED' : 'UNAVAILABLE');
        },
        { enableHighAccuracy: true, timeout: 12000 }
      );
    }
  };

  // 2. Fetch telemetry when coordinates move significantly (>1km)
  const fetchNearbyData = async (lat, lon) => {
    setLoadingStations(true);
    try {
      const [stRes, solRes, weatherRes] = await Promise.allSettled([
        api.getStations({ lat, lon, radius: 30 }),
        api.getSolar({ lat, lon }),
        api.getWeather(lat, lon),
      ]);

      if (stRes.status === 'fulfilled' && Array.isArray(stRes.value)) {
        setStations(stRes.value);
        if (stRes.value.length > 0 && !selectedStation) {
          setSelectedStation(stRes.value[0]);
        }
      }
      if (solRes.status === 'fulfilled' && solRes.value) {
        setSolarData(solRes.value);
      }
      if (weatherRes.status === 'fulfilled' && weatherRes.value) {
        setWeatherData(weatherRes.value);
      }

      lastFetchedLocationRef.current = { lat, lon };
    } catch (e) {
      console.error('fetchNearbyData error:', e);
    } finally {
      setLoadingStations(false);
    }
  };

  useEffect(() => {
    const prev = lastFetchedLocationRef.current;
    const dist = Math.sqrt(
      Math.pow((userLocation.lat - prev.lat) * 111, 2) +
      Math.pow((userLocation.lon - prev.lon) * 111, 2)
    );
    if (prev.lat === 0 || dist > 1.0) {
      fetchNearbyData(userLocation.lat, userLocation.lon);
    }
  }, [userLocation.lat, userLocation.lon]);

  // Initial load
  useEffect(() => {
    const initData = async () => {
      const v = await api.getVehicle();
      if (v) setVehicle(v);
      const notifs = await api.getNotifications();
      setNotifications(notifs);
      const chg = await api.getActiveCharging();
      setActiveChargingSession(chg);
    };
    initData();
  }, []);

  // Polling for active charging session
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const chg = await api.getActiveCharging();
        setActiveChargingSession(chg);
      } catch (e) {}
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleChangeLocation = (lat, lon, name) => {
    setUserLocation({ lat, lon });
    setLocationName(name);
    setGpsStatus('ACTIVE');
  };

  const handleSaveVehicle = async (data) => {
    const saved = await api.saveVehicle(data);
    if (saved) setVehicle(saved);
  };

  const handleUpdateVehicleSoc = (val) => {
    setVehicle((prev) => ({ ...prev, currentSocPercentage: val }));
  };

  const handleSelectStation = async (st) => {
    setSelectedStation(st);
    if (st) {
      const route = await api.fetchRoute(userLocation.lat, userLocation.lon, st.latitude, st.longitude);
      setRouteCoordinates(route.coordinates);
    }
  };

  const handleStopCharging = async (sessionId) => {
    try {
      await api.stopCharging(sessionId);
      setActiveChargingSession(null);
    } catch (e) {
      console.error(e);
    }
  };

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#060A13] text-slate-200 flex">
      {/* 1. Sidebar with Collapsible Toggle */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        unreadNotifications={unreadNotifCount}
      />

      {/* 2. Main Content Viewport */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72'
      }`}>
        {/* Cockpit Header */}
        <Header
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          userLocation={userLocation}
          locationName={locationName}
          onChangeLocation={handleChangeLocation}
          onRecenterGps={handleRecenterGps}
          gpsStatus={gpsStatus}
          vehicle={vehicle}
          onOpenNotifications={() => setNotificationDrawerOpen(true)}
          unreadCount={unreadNotifCount}
          activeChargingSession={activeChargingSession}
          activeTracking={activeTracking}
          solarSummary={solarData}
          onNavigateTab={setActiveTab}
        />

        {/* Dynamic Page Views */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto pb-28">
          {/* 1. Overview */}
          {activeTab === 'home' && (
            <HomeView
              vehicle={vehicle}
              onUpdateVehicleSoc={handleUpdateVehicleSoc}
              userLocation={userLocation}
              gpsAccuracy={gpsAccuracy}
              gpsStatus={gpsStatus}
              stations={stations}
              selectedStation={selectedStation}
              onSelectStation={handleSelectStation}
              onNavigateTab={setActiveTab}
              onRecenterGps={handleRecenterGps}
              solarData={solarData}
              weatherData={weatherData}
              loadingStations={loadingStations}
            />
          )}

          {/* 2. EV Charging Map */}
          {activeTab === 'map' && (
            <StationsView
              stations={stations}
              userLocation={userLocation}
              gpsAccuracy={gpsAccuracy}
              gpsStatus={gpsStatus}
              selectedStation={selectedStation}
              onSelectStation={handleSelectStation}
              onRecenterGps={handleRecenterGps}
              routeCoordinates={routeCoordinates}
              loadingStations={loadingStations}
              vehicle={vehicle}
            />
          )}

          {/* 3. Battery Analytics */}
          {activeTab === 'battery' && (
            <BatteryView
              vehicle={vehicle}
              onSaveVehicle={handleSaveVehicle}
            />
          )}

          {/* 4. Solar Monitoring */}
          {activeTab === 'solar' && (
            <SolarView
              userLocation={userLocation}
              vehicle={vehicle}
              solarData={solarData}
              onRefreshSolar={setSolarData}
            />
          )}

          {/* 5. Weather Monitoring */}
          {activeTab === 'weather' && (
            <WeatherView
              userLocation={userLocation}
              weatherData={weatherData}
              onRefreshWeather={setWeatherData}
            />
          )}

          {/* 6. Solar Prediction */}
          {activeTab === 'solar-prediction' && (
            <SolarPredictionView
              vehicle={vehicle}
              solarData={solarData}
              weatherData={weatherData}
              onNavigateTab={setActiveTab}
            />
          )}

          {/* 7. Cybersecurity */}
          {activeTab === 'security' && (
            <SecurityView />
          )}
        </main>

        {/* Floating Active Charging HUD Bar */}
        <ActiveSessionBar
          session={activeChargingSession}
          onStopCharging={handleStopCharging}
        />

        {/* Slide-out Notification Drawer */}
        <NotificationDrawer
          isOpen={notificationDrawerOpen}
          onClose={() => setNotificationDrawerOpen(false)}
          notifications={notifications}
          onMarkRead={async (id) => {
            await api.markNotificationRead(id);
            setNotifications((prev) =>
              prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
            );
          }}
          onMarkAllRead={async () => {
            await api.markAllNotificationsRead();
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
          }}
        />
      </div>
    </div>
  );
}
