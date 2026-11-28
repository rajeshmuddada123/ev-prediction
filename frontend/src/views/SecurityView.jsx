import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { api } from '../api/client';
import {
  ShieldAlert, ShieldCheck, Lock, AlertTriangle, Play, Terminal,
  Activity, CheckCircle, XCircle, Shield, Eye, Wifi, Database,
  Cpu, Radio, ArrowRight, Clock, Zap,
} from 'lucide-react';

const RISK_CONFIG = {
  CRITICAL: { color: '#EF4444', label: 'Critical Threat',   bg: 'bg-rose-500/15',   border: 'border-rose-500/40',   text: 'text-rose-400',   badge: 'bg-rose-900/60 text-rose-300 border-rose-500/40' },
  HIGH:     { color: '#F97316', label: 'Suspicious Activity', bg: 'bg-orange-500/15', border: 'border-orange-500/40', text: 'text-orange-400', badge: 'bg-orange-900/60 text-orange-300 border-orange-500/40' },
  MEDIUM:   { color: '#EAB308', label: 'Warning / Anomaly', bg: 'bg-yellow-500/15', border: 'border-yellow-500/40', text: 'text-yellow-400', badge: 'bg-yellow-900/60 text-yellow-300 border-yellow-500/40' },
  LOW:      { color: '#10B981', label: 'Normal Traffic',     bg: 'bg-emerald-500/15',border: 'border-emerald-500/40',text: 'text-emerald-400',badge: 'bg-emerald-900/60 text-emerald-300 border-emerald-500/40' },
};

const statusConfig = {
  NORMAL:     { label: 'SYSTEM NORMAL · MULTI-LAYER DEFENSES ACTIVE', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/35', icon: ShieldCheck, dot: 'bg-emerald-400' },
  ELEVATED:   { label: 'SUSPICIOUS ACTIVITY INTERCEPTED · SHIELD ELEVATED', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/35', icon: AlertTriangle, dot: 'bg-orange-400' },
  HIGH_ALERT: { label: 'HIGH ALERT · CRITICAL ATTACK VECTORS BLOCKED', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/35', icon: ShieldAlert, dot: 'bg-rose-400' },
};

export default function SecurityView() {
  const [securityData, setSecurityData] = useState(null);
  const [probeResult, setProbeResult] = useState(null);
  const [testingProbe, setTestingProbe] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const loadSecurity = async () => {
    try {
      const data = await api.getSecurityOverview();
      setSecurityData(data);
    } catch (e) {
      console.error('Security API error:', e);
    }
  };

  useEffect(() => {
    loadSecurity();
    const interval = setInterval(loadSecurity, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleTestProbe = async (probeId, type, payload) => {
    setTestingProbe(probeId);
    setProbeResult(null);
    try {
      const res = await api.simulateSecurityProbe(type, payload);
      setProbeResult({ ...res, probeId });
      setTimeout(loadSecurity, 800);
    } catch (e) {
      setProbeResult({ error: 'Probe request failed', probeId });
    } finally {
      setTestingProbe(null);
    }
  };

  const status = securityData?.systemStatus || 'NORMAL';
  const cfg = statusConfig[status] || statusConfig.NORMAL;
  const StatusIcon = cfg.icon;

  const recentEvents = securityData?.recentEvents || [];

  const eventTypeMap = {};
  recentEvents.forEach(ev => {
    eventTypeMap[ev.eventType] = (eventTypeMap[ev.eventType] || 0) + 1;
  });
  const eventChartData = Object.entries(eventTypeMap).map(([type, count]) => ({
    type: type.replace(/_/g, ' ').substring(0, 18),
    count,
    full: type,
  }));

  const probes = [
    {
      id: 'sqli',
      label: 'SQL Injection Attack Probe',
      type: 'SQLI_PROBE',
      payload: "' UNION SELECT 1,user(),password FROM users--",
      desc: 'Tests backend parametrized sanitization against union-based SQL extraction',
      icon: Database,
      color: 'border-rose-500/40 text-rose-300',
    },
    {
      id: 'xss',
      label: 'Cross-Site Scripting (XSS) Filter',
      type: 'XSS_PROBE',
      payload: '<script>alert("xss-exploit")</script>',
      desc: 'Validates proactive HTML entity and script payload behavioral blocking',
      icon: Eye,
      color: 'border-amber-500/40 text-amber-300',
    },
    {
      id: 'path',
      label: 'Path Traversal Heuristics',
      type: 'PATH_TRAVERSAL',
      payload: '../../../../etc/passwd',
      desc: 'Checks directory traversal and sensitive OS resource boundary restrictions',
      icon: Lock,
      color: 'border-orange-500/40 text-orange-300',
    },
    {
      id: 'battery',
      label: 'Manipulated Battery Telemetry',
      type: 'BATTERY_TAMPERING',
      payload: 'SOC=160.0% (Exceeds physical 100% capacity)',
      desc: 'Verifies server-side physical boundary validation on battery readings',
      icon: Zap,
      color: 'border-cyan-500/40 text-cyan-300',
    },
    {
      id: 'rate',
      label: 'Sliding Token Bucket Rate Limit Test',
      type: 'RATE_LIMIT_TEST',
      payload: 'Burst of 125 requests in 2 seconds',
      desc: 'Stress tests per-IP sliding window throttle threshold (120 req/min)',
      icon: Wifi,
      color: 'border-purple-500/40 text-purple-300',
    },
    {
      id: 'admin',
      label: 'Unauthorized Admin Path Probe',
      type: 'UNAUTHORIZED_ACCESS',
      payload: 'GET /admin/dashboard',
      desc: 'Verifies barrier shielding decommissioned admin resources',
      icon: Shield,
      color: 'border-emerald-500/40 text-emerald-300',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2 font-mono">
            <ShieldAlert className="w-6 h-6 text-cyan-400" />
            <span>CYBERSECURITY &amp; PROACTIVE THREAT MITIGATION WAF</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time inspection of API endpoints, sliding-window rate limit token buckets, and telemetry injection defenses.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-xs font-mono font-bold text-cyan-300 shadow-md">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span>WAF Filter Active on Port 8080</span>
        </div>
      </div>

      {/* 2. Main Threat Posture Banner */}
      <div className={`rounded-3xl p-6 sm:p-8 border shadow-2xl relative overflow-hidden backdrop-blur-xl ${cfg.bg}`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className={`p-3.5 rounded-2xl border ${status === 'NORMAL' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-rose-500/20 border-rose-500/40 text-rose-400'}`}>
              <StatusIcon className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 block mb-0.5">
                Active Threat Posture
              </span>
              <h3 className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${cfg.color}`}>
                {cfg.label}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                REST controllers, parameter inputs, and session endpoints shielded against adversarial manipulation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setActiveTab('simulation');
                handleTestProbe('sqli', 'SQLI_PROBE', "' UNION SELECT 1,user(),password FROM users--");
              }}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black text-xs font-mono font-extrabold flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Test Live WAF</span>
            </button>
            <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-[#070D1B] border border-cyan-500/25">
              <span className={`w-2.5 h-2.5 rounded-full animate-neon-pulse ${cfg.dot}`} />
              <span className={`text-xs font-mono font-bold ${cfg.color}`}>DEFENSES ARMED</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Top Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="glass-card rounded-3xl p-5">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Total Inspected Requests</span>
          <div className="text-4xl font-black font-mono text-white">
            {securityData?.totalMonitoredEvents ?? 0}
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Lifetime API events</span>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Threats Intercepted</span>
          <div className="text-4xl font-black font-mono text-rose-400">
            {securityData?.totalThreatsBlocked ?? 0}
          </div>
          <span className="text-[10px] text-rose-400 font-mono block mt-1">Blocked by active firewall</span>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Critical Severity</span>
          <div className="text-4xl font-black font-mono text-orange-400">
            {securityData?.criticalThreats ?? 0}
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Injections &amp; tampering</span>
        </div>

        <div className="glass-card rounded-3xl p-5">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider block mb-1">Rate Limiter Threshold</span>
          <div className="text-4xl font-black font-mono text-cyan-300">
            120 <span className="text-xs font-normal text-slate-400">req/m</span>
          </div>
          <span className="text-[10px] text-slate-400 font-mono block mt-1">Sliding token bucket</span>
        </div>
      </div>

      {/* 4. Tab Switcher */}
      <div className="flex gap-1.5 p-1.5 rounded-2xl bg-[#091122] border border-cyan-500/25 w-fit">
        {[
          { id: 'overview', label: 'Threat Overview' },
          { id: 'events', label: 'Live Event Stream' },
          { id: 'simulation', label: 'Interactive Attack Sandbox' },
          { id: 'defenses', label: 'Active Defenses' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === t.id
                ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-black shadow-lg shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart: Event Types */}
          <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Intercepted Threat Event Type Distribution
            </h4>
            <p className="text-xs text-slate-400">
              Categorized frequency of intercepted attack attempts across API endpoints.
            </p>
            {eventChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={eventChartData} margin={{ top: 10, right: 10, left: -20, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(56,189,248,0.1)" />
                  <XAxis dataKey="type" tick={{ fontSize: 9, fill: '#94A3B8' }} angle={-25} textAnchor="end" />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#091122', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 12, fontSize: 11 }} />
                  <Bar dataKey="count" name="Event Count" radius={[6, 6, 0, 0]} maxBarSize={32}>
                    {eventChartData.map((_, i) => (
                      <Cell key={i} fill={i % 2 === 0 ? '#EF4444' : '#F97316'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-400 text-xs font-mono">
                No recent incidents logged. Run test probes in the Sandbox tab.
              </div>
            )}
          </div>

          {/* Severity Breakdown Bars */}
          <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Threat Severity Classification
            </h4>
            <p className="text-xs text-slate-400">
              Color benchmarks: Green (Normal), Yellow (Warning), Orange (Suspicious), Red (Critical).
            </p>
            <div className="space-y-4 pt-2">
              {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => {
                const count = recentEvents.filter((e) => e.riskLevel === level).length;
                const pct = recentEvents.length > 0 ? Math.round((count / recentEvents.length) * 100) : 0;
                const rc = RISK_CONFIG[level];
                return (
                  <div key={level}>
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className={`font-bold ${rc.text}`}>{rc.label} ({level})</span>
                      <span className="text-slate-300 font-bold">{count} events ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(count > 0 ? 8 : 0, pct)}%`, background: rc.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Event Stream */}
      {activeTab === 'events' && (
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-cyan-500/15">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Real-Time Security Event Stream &amp; Activity Log
              </h4>
            </div>
            <button onClick={loadSecurity} className="text-xs text-cyan-400 hover:text-cyan-300 font-mono font-bold">
              Refresh Stream
            </button>
          </div>

          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {recentEvents.length === 0 ? (
              <div className="text-center py-16 text-slate-500 text-xs font-mono">
                No active threats recorded. System running smoothly.
              </div>
            ) : (
              recentEvents.map((ev) => {
                const rc = RISK_CONFIG[ev.riskLevel] || RISK_CONFIG.LOW;
                return (
                  <div
                    key={ev.id}
                    className={`p-4 rounded-2xl border transition-all text-xs ${rc.bg} ${rc.border}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white font-mono text-sm">{ev.eventType}</span>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${rc.badge}`}>
                            {ev.riskLevel}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${rc.text} leading-relaxed font-sans`}>{ev.details}</p>
                        <span className="text-[10px] text-slate-400 font-mono block mt-1">
                          IP: {ev.clientIp} · {ev.httpMethod} {ev.endpoint} · {ev.createdAt ? new Date(ev.createdAt).toLocaleString() : 'Just now'}
                        </span>
                      </div>

                      <span className={`text-[10px] font-mono font-bold px-3 py-1 rounded-full shrink-0 ${
                        ev.isBlocked ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {ev.isBlocked ? 'BLOCKED' : 'AUDITED'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Interactive Simulation Sandbox */}
      {activeTab === 'simulation' && (
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-2 pb-3 border-b border-cyan-500/15">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Interactive Live Attack Simulation Sandbox
            </h4>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Send real simulated attack payloads through the SMART EV backend inspection firewall. Real heuristic detection and rate limit filters will execute on the server, logging results into the persistent event database:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {probes.map((probe) => {
              const ProbeIcon = probe.icon;
              const isRunning = testingProbe === probe.id;
              return (
                <button
                  key={probe.id}
                  onClick={() => handleTestProbe(probe.id, probe.type, probe.payload)}
                  disabled={testingProbe !== null}
                  className={`p-4 rounded-2xl bg-[#080E1C] border text-xs font-mono text-left transition-all hover:scale-[1.02] flex flex-col justify-between gap-3 ${probe.color} ${
                    isRunning ? 'animate-pulse ring-2 ring-cyan-400' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-slate-800/80 shrink-0">
                      <ProbeIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-bold text-white text-xs">{probe.label}</h5>
                      <p className="text-[11px] text-slate-400 font-sans mt-0.5 leading-snug">{probe.desc}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                    <span className="truncate max-w-[180px]">{probe.payload}</span>
                    <span className="font-bold text-cyan-300">Run Probe &rarr;</span>
                  </div>
                </button>
              );
            })}
          </div>

          {probeResult && (
            <div className={`p-4 rounded-2xl border text-xs font-mono flex items-start gap-3 ${
              probeResult.blocked
                ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            }`}>
              {probeResult.blocked ? (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold text-sm text-white">{probeResult.message || probeResult.error}</div>
                <div className="text-[11px] opacity-90 mt-0.5">
                  Firewall Outcome: <strong>{probeResult.blocked ? 'THREAT INTERCEPTED (HTTP 403 Forbidden)' : 'PERMITTED'}</strong>
                </div>
                {probeResult.blocked && (
                  <div className="text-[11px] text-cyan-300 mt-1">
                    ✓ Verified: Security event saved to database. View in the Live Event Stream tab.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Active Defenses */}
      {activeTab === 'defenses' && (
        <div className="glass-card rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-cyan-500/15">
            <Shield className="w-5 h-5 text-cyan-400" />
            <h4 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Active Layered Defense Mechanisms
            </h4>
          </div>

          <div className="space-y-3">
            {[
              { name: 'Sliding Window Token Bucket Rate Limiting', desc: 'Throttles abusive automated clients exceeding 120 req/min threshold per IP' },
              { name: 'SQL Injection Deep Pattern Sanitization', desc: 'Blocks UNION SELECT, Boolean-based injections, and administrative query tampering' },
              { name: 'Cross-Site Scripting (XSS) Behavioral Filter', desc: 'Sanitizes dynamic HTML elements, script payloads, and malicious inline handlers' },
              { name: 'Path Traversal & Command Injection Heuristics', desc: 'Prevents directory hopping and sensitive OS configuration file probing' },
              { name: 'Telemetry & Battery Reading Boundary Validator', desc: 'Disallows physically impossible SOC values (e.g., >100% or negative numbers)' },
              { name: 'Administrative Route Isolation Guard', desc: 'Shields unexposed administrative endpoints with proactive access rejection' },
            ].map((d, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#080E1C] border border-cyan-500/15 flex items-start justify-between gap-4">
                <div>
                  <h5 className="text-xs font-bold text-white font-mono">{d.name}</h5>
                  <p className="text-xs text-slate-400 mt-0.5">{d.desc}</p>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/25 shrink-0">
                  ENFORCED
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
