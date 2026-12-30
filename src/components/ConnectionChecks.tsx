import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Wifi,
  Globe,
  Server,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { ConnectionCheck, ConnectionStatus, Profile } from '../types';
import { mockHomeChecks } from '../data/mockData';

interface ConnectionChecksProps {
  connectionStatus: ConnectionStatus;
  checks: ConnectionCheck[];
  profile: Profile;
}

function CheckResultIcon({ status }: { status: ConnectionCheck['status'] }) {
  switch (status) {
    case 'success': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    case 'failure': return <XCircle className="w-4 h-4 text-red-400" />;
    case 'timeout': return <Clock className="w-4 h-4 text-amber-400" />;
    case 'pending': return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />;
  }
}

export default function ConnectionChecks({ connectionStatus, checks, profile }: ConnectionChecksProps) {
  const [timeRange, setTimeRange] = useState<'15m' | '1h' | '6h' | '24h'>('15m');

  const isHome = profile === 'home';

  // Group checks by time
  const recentChecks = checks.slice(0, 12);

  // Calculate stats
  const totalChecks = checks.length;
  const failedChecks = checks.filter(c => c.status === 'failure').length;
  const avgLatency = checks
    .filter(c => c.latencyMs)
    .reduce((sum, c) => sum + (c.latencyMs || 0), 0) / checks.filter(c => c.latencyMs).length || 0;

  // Generate latency data for chart
  const latencyData = checks
    .filter(c => c.latencyMs)
    .slice(0, 20)
    .reverse()
    .map((c, i) => ({
      time: i,
      label: c.label,
      latency: c.latencyMs || 0,
    }));

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Connection Diagnostics</h1>
          <p className="text-sm text-gray-400 mt-1">
            {isHome
              ? 'Checking BT Hub, DNS resolution, and internet connectivity every 30 seconds'
              : 'Checking pfSense gateway, DNS, and permitted HTTPS services'}
          </p>
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm transition-colors">
          <RefreshCw className="w-4 h-4" />
          Check Now
        </button>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-gray-800 bg-gray-900/50 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              connectionStatus.hub === 'ok' ? 'bg-emerald-500/10' : 'bg-red-500/10'
            }`}>
              <Server className={`w-5 h-5 ${connectionStatus.hub === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
            <div>
              <p className="text-sm font-medium">{isHome ? 'BT Hub' : 'pfSense Gateway'}</p>
              <p className="text-xs text-gray-500">{isHome ? '192.168.1.1' : '10.0.10.1'}</p>
            </div>
            <div className="ml-auto">
              <CheckCircle2 className={`w-5 h-5 ${connectionStatus.hub === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>2ms · Last checked just now</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-gray-800 bg-gray-900/50 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              connectionStatus.dns === 'ok' ? 'bg-emerald-500/10' : 'bg-red-500/10'
            }`}>
              <Globe className={`w-5 h-5 ${connectionStatus.dns === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
            <div>
              <p className="text-sm font-medium">DNS Resolution</p>
              <p className="text-xs text-gray-500">{isHome ? '8.8.8.8' : '10.0.10.1'}</p>
            </div>
            <div className="ml-auto">
              <CheckCircle2 className={`w-5 h-5 ${connectionStatus.dns === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>14ms · Last checked just now</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-gray-800 bg-gray-900/50 p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              connectionStatus.internet === 'ok' ? 'bg-emerald-500/10' : 'bg-red-500/10'
            }`}>
              <Wifi className={`w-5 h-5 ${connectionStatus.internet === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
            <div>
              <p className="text-sm font-medium">{isHome ? 'Internet' : 'HTTPS Services'}</p>
              <p className="text-xs text-gray-500">{isHome ? 'www.bt.com' : 'Permitted endpoints'}</p>
            </div>
            <div className="ml-auto">
              <CheckCircle2 className={`w-5 h-5 ${connectionStatus.internet === 'ok' ? 'text-emerald-400' : 'text-red-400'}`} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3 h-3" />
            <span>45ms · Last checked just now</span>
          </div>
        </motion.div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 text-center">
          <p className="text-2xl font-bold text-emerald-400">{totalChecks - failedChecks}</p>
          <p className="text-xs text-gray-500 mt-1">Successful Checks</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 text-center">
          <p className="text-2xl font-bold text-red-400">{failedChecks}</p>
          <p className="text-xs text-gray-500 mt-1">Failed Checks</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/30 p-4 text-center">
          <p className="text-2xl font-bold text-cyan-400">{avgLatency.toFixed(0)}ms</p>
          <p className="text-xs text-gray-500 mt-1">Avg Latency</p>
        </div>
      </div>

      {/* Check History */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-sm">Check History</h3>
          <div className="flex gap-1 p-0.5 rounded-md bg-gray-800">
            {(['15m', '1h', '6h', '24h'] as const).map(range => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                  timeRange === range ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-gray-800/50 max-h-96 overflow-auto">
          {recentChecks.map((check) => (
            <div key={check.id} className="px-5 py-3 flex items-center gap-3">
              <CheckResultIcon status={check.status} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{check.label}</span>
                  <code className="text-[11px] text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">{check.target}</code>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {check.timestamp.toLocaleTimeString()} · {check.profile}
                </p>
              </div>
              {check.latencyMs && (
                <div className="flex items-center gap-1">
                  {check.latencyMs < 20 ? (
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                  ) : check.latencyMs < 100 ? (
                    <Minus className="w-3 h-3 text-gray-400" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-amber-400" />
                  )}
                  <span className={`text-sm font-mono ${
                    check.latencyMs < 20 ? 'text-emerald-400' : check.latencyMs < 100 ? 'text-gray-300' : 'text-amber-400'
                  }`}>
                    {check.latencyMs}ms
                  </span>
                </div>
              )}
              {check.status === 'failure' && (
                <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                  FAILED
                </span>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Latency Visualization */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 p-5"
      >
        <h3 className="font-semibold text-sm mb-4">Latency Overview</h3>
        <div className="flex items-end gap-1 h-24">
          {latencyData.map((point, i) => {
            const maxLatency = Math.max(...latencyData.map(p => p.latency));
            const height = (point.latency / maxLatency) * 100;
            const color = point.latency < 20 ? 'bg-emerald-500' : point.latency < 100 ? 'bg-cyan-500' : 'bg-amber-500';
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t ${color} opacity-70 hover:opacity-100 transition-opacity`}
                  style={{ height: `${Math.max(height, 4)}%` }}
                  title={`${point.label}: ${point.latency}ms`}
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-[10px] text-gray-500">Oldest</span>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded bg-emerald-500" />
              <span className="text-[10px] text-gray-500">&lt;20ms</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded bg-cyan-500" />
              <span className="text-[10px] text-gray-500">20-100ms</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded bg-amber-500" />
              <span className="text-[10px] text-gray-500">&gt;100ms</span>
            </div>
          </div>
          <span className="text-[10px] text-gray-500">Latest</span>
        </div>
      </motion.div>

      {/* Failure Detail */}
      {failedChecks > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-amber-300">Recent Failures Detected</h3>
              <p className="text-xs text-amber-200/70 mt-1">
                {failedChecks} check{failedChecks !== 1 ? 's' : ''} failed in the selected time range.
                DNS resolution failed 2 minutes ago, which also caused internet checks to fail.
                The BT Hub remained reachable throughout, suggesting an upstream DNS issue.
              </p>
              <div className="flex gap-2 mt-3">
                <button className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition-colors border border-amber-500/20">
                  View Details
                </button>
                <button className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-colors">
                  Acknowledge
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
