import React from 'react';
import {
  LayoutDashboard,
  MapPin,
  BatteryCharging,
  Sun,
  CloudSun,
  Sparkles,
  ShieldAlert,
  Zap,
  ChevronLeft,
  ChevronRight,
  Shield,
  Activity,
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  unreadNotifications = 0,
}) {
  const navItems = [
    { id: 'home',             label: 'Overview',           icon: LayoutDashboard, badge: null },
    { id: 'map',              label: 'EV Charging Map',    icon: MapPin,          badge: 'Live' },
    { id: 'battery',          label: 'Battery Analytics',  icon: BatteryCharging, badge: null },
    { id: 'solar',            label: 'Solar Monitoring',   icon: Sun,             badge: null },
    { id: 'weather',          label: 'Weather Monitoring', icon: CloudSun,        badge: null },
    { id: 'solar-prediction', label: 'Solar Prediction',   icon: Sparkles,        badge: 'AI' },
    { id: 'security',         label: 'Cybersecurity',      icon: ShieldAlert,     badge: unreadNotifications > 0 ? `${unreadNotifications}` : 'Shield' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 bg-[#070C18]/95 backdrop-blur-2xl border-r border-cyan-500/15 flex flex-col transition-all duration-300 ease-in-out shadow-2xl shadow-cyan-950/40 ${
          collapsed ? 'w-20' : 'w-72'
        } ${mobileOpen ? 'translate-x-0 !w-72' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-cyan-500/15 flex items-center justify-between relative overflow-hidden">
          <div className="flex items-center gap-3 min-w-0">
            {/* Glowing Logo Icon */}
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <Zap className="w-5 h-5 text-black fill-black" />
              </div>
              <div className="absolute -inset-1 rounded-2xl bg-cyan-400/20 blur-sm -z-10 animate-pulse" />
            </div>

            {/* App Title */}
            {(!collapsed || mobileOpen) && (
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-black tracking-tight text-white font-mono">SMART</span>
                  <span className="text-base font-black tracking-tight text-cyan-400 font-mono">EV</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono">
                    PRO
                  </span>
                </div>
                <p className="text-[9px] text-slate-400 font-medium tracking-tight truncate leading-tight mt-0.5">
                  Solar-Aware & Cyber-Resilient Platform
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse Toggle */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-xl bg-slate-900/80 border border-cyan-500/20 text-slate-400 hover:text-cyan-300 hover:border-cyan-400/40 transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 via-cyan-500/10 to-transparent text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 border border-transparent'
                }`}
                title={collapsed && !mobileOpen ? item.label : undefined}
              >
                {/* Active Neon Bar indicator */}
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1.5 rounded-r-full bg-gradient-to-b from-cyan-400 to-teal-400 shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
                )}

                <div className={`p-1 rounded-xl transition-colors shrink-0 ${
                  isActive ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 group-hover:text-cyan-400'
                }`}>
                  <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                </div>

                {(!collapsed || mobileOpen) && (
                  <span className="truncate flex-1 text-left tracking-wide">
                    {item.label}
                  </span>
                )}

                {/* Badge */}
                {item.badge && (!collapsed || mobileOpen) && (
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                    item.id === 'security' && unreadNotifications > 0
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse'
                      : isActive
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                      : 'bg-slate-800/80 text-slate-400 border border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom System Status Bar */}
        <div className="p-3.5 border-t border-cyan-500/15 bg-[#050812]">
          {(!collapsed || mobileOpen) ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-neon-pulse" />
                  WAF & GPS Shield
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  ONLINE
                </span>
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                Solar-Aware & Cyberattack-Resilient Smart EV Charging Scheduler
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="System Online">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-neon-pulse" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
