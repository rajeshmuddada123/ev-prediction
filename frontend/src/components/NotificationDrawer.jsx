import React from 'react';
import {
  X,
  Bell,
  CheckCircle,
  AlertTriangle,
  Zap,
  Sun,
  ShieldAlert,
  Check,
} from 'lucide-react';

export default function NotificationDrawer({
  isOpen,
  onClose,
  notifications = [],
  onMarkRead,
  onMarkAllRead,
}) {
  if (!isOpen) return null;

  const getIcon = (type, severity) => {
    switch (type) {
      case 'LOW_BATTERY':
        return <Zap className="w-4 h-4 text-rose-400" />;
      case 'SOLAR_WINDOW':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'SECURITY':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      default:
        return severity === 'SUCCESS' ? (
          <CheckCircle className="w-4 h-4 text-emerald-400" />
        ) : (
          <Bell className="w-4 h-4 text-slate-400" />
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0A1628] border-l border-[#1E3A5F] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-[#1E3A5F] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Bell className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white">Notifications &amp; Security Alerts</h3>
            </div>
            <div className="flex items-center gap-2">
              {notifications.some((n) => !n.isRead) && (
                <button
                  onClick={onMarkAllRead}
                  className="text-xs text-teal-400 hover:text-teal-300 font-bold px-2 py-1 rounded-md hover:bg-teal-500/10"
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {notifications.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-xs">
                <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <span>No alerts or security events. Everything running smoothly!</span>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.isRead && onMarkRead && onMarkRead(n.id)}
                  className={`p-3.5 rounded-2xl border transition-all text-xs cursor-pointer ${
                    n.isRead
                      ? 'bg-[#0F1B2D]/50 border-[#1E3A5F]/50 text-slate-400'
                      : 'bg-[#0F1B2D] border-teal-500/40 text-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5">{getIcon(n.type, n.severity)}</div>
                      <div>
                        <h4 className="font-bold text-white text-xs">{n.title}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[9px] text-slate-500 font-mono mt-1 block">
                          {n.createdAt ? new Date(n.createdAt).toLocaleTimeString() : 'Just now'}
                        </span>
                      </div>
                    </div>

                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0 mt-1" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
