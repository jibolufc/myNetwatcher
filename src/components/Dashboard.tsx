import { motion } from 'framer-motion';
import {
  Wifi,
  Globe,
  Server,
  Monitor,
  AlertTriangle,
  Clock,
  TrendingUp,
  Shield,
  ArrowUpRight,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import { ConnectionStatus, NetworkDevice, Incident, Profile } from '../types';

interface DashboardProps {
  profile: Profile;
  connectionStatus: ConnectionStatus;
  devices: NetworkDevice[];
  incidents: Incident[];
}

function StatusDot({ status }: { status: 'ok' | 'fail' | 'checking' }) {
  if (status === 'checking') return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />;
  if (status === 'ok') return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
  return <XCircle className="w-4 h-4 text-red-400" />;
}

function StatCard({ icon: Icon, label, value, subtext, color = 'cyan' }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
    violet: 'from-violet-500/20 to-violet-500/5 border-violet-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
    red: 'from-red-500/20 to-red-500/5 border-red-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-xl border bg-gradient-to-br ${colorMap[color]} p-5`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
        </div>
        <div className={`p-2 rounded-lg bg-gray-800/50`}>
          <Icon className="w-5 h-5 text-gray-300" />
        </div>
      </div>
    </motion.div>
  );
}

export default function Dashboard({ profile, connectionStatus, devices, incidents }: DashboardProps) {
  const activeDevices = devices.filter(d => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60000);
    return d.lastSeen > fiveMinAgo;
  });

  const newDevices = devices.filter(d => d.isNew);
  const unacknowledged = incidents.filter(i => !i.acknowledged);
  const guestDevices = devices.filter(d => d.isGuest);

  const isHome = profile === 'home';
  const isLab = profile === 'lab';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {isHome ? 'Home Network' : isLab ? 'Lab Network' : 'Monitoring Paused'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {isHome
              ? 'BT Smart Hub 2 · Monitoring via Ethernet + Wi-Fi'
              : isLab
              ? 'TRUSTED VLAN 10 · pfSense Gateway'
              : 'Network monitoring is currently paused'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-800/50 border border-gray-700">
            <div className={`w-2 h-2 rounded-full ${profile === 'paused' ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse`} />
            <span className="text-xs text-gray-300">
              {profile === 'paused' ? 'Paused' : 'Live'}
            </span>
          </div>
        </div>
      </div>

      {profile !== 'paused' && (
        <>
          {/* Connection Status Bar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-3 gap-4"
          >
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-900 border border-gray-800">
              <StatusDot status={connectionStatus.hub} />
              <div>
                <p className="text-sm font-medium">{isHome ? 'BT Hub' : 'pfSense Gateway'}</p>
                <p className="text-xs text-gray-500">{isHome ? '192.168.1.1' : '10.0.10.1'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-900 border border-gray-800">
              <StatusDot status={connectionStatus.dns} />
              <div>
                <p className="text-sm font-medium">DNS</p>
                <p className="text-xs text-gray-500">{isHome ? '8.8.8.8' : '10.0.10.1'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-900 border border-gray-800">
              <StatusDot status={connectionStatus.internet} />
              <div>
                <p className="text-sm font-medium">{isHome ? 'Internet' : 'HTTPS Services'}</p>
                <p className="text-xs text-gray-500">{isHome ? 'www.bt.com' : 'Permitted only'}</p>
              </div>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Monitor}
              label={isHome ? 'Active Devices' : 'Lab Devices'}
              value={activeDevices.length}
              subtext={`${devices.length} total discovered`}
              color="cyan"
            />
            <StatCard
              icon={AlertTriangle}
              label="Alerts"
              value={unacknowledged.length}
              subtext={unacknowledged.length > 0 ? 'Needs attention' : 'All clear'}
              color={unacknowledged.length > 0 ? 'amber' : 'emerald'}
            />
            {isHome && (
              <StatCard
                icon={Wifi}
                label="New Devices"
                value={newDevices.length}
                subtext="Last 24 hours"
                color={newDevices.length > 0 ? 'red' : 'violet'}
              />
            )}
            {isHome && (
              <StatCard
                icon={Shield}
                label="Guest Devices"
                value={guestDevices.length}
                subtext="Marked as guests"
                color="violet"
              />
            )}
            {isLab && (
              <StatCard
                icon={Clock}
                label="Last Import"
                value="2h ago"
                subtext="pfSense leases"
                color="violet"
              />
            )}
            {isLab && (
              <StatCard
                icon={TrendingUp}
                label="Uptime"
                value="99.8%"
                subtext="Last 30 days"
                color="emerald"
              />
            )}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Devices */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm">Recent Devices</h3>
                <span className="text-xs text-gray-500">{activeDevices.length} active</span>
              </div>
              <div className="divide-y divide-gray-800/50">
                {devices.slice(0, 5).map((device) => (
                  <div key={device.id} className="px-5 py-3 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      device.isNew ? 'bg-red-500/10' : device.isGuest ? 'bg-violet-500/10' : 'bg-gray-800'
                    }`}>
                      <Monitor className={`w-4 h-4 ${
                        device.isNew ? 'text-red-400' : device.isGuest ? 'text-violet-400' : 'text-gray-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{device.name}</p>
                      <p className="text-xs text-gray-500">{device.ip} · {device.manufacturer}</p>
                    </div>
                    {device.isNew && (
                      <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                        NEW
                      </span>
                    )}
                    {device.isGuest && (
                      <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                        GUEST
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Incidents */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
                <h3 className="font-semibold text-sm">Recent Incidents</h3>
                <span className="text-xs text-gray-500">{incidents.length} total</span>
              </div>
              <div className="divide-y divide-gray-800/50">
                {incidents.slice(0, 5).map((incident) => {
                  const severityColors = {
                    info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
                    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                    critical: 'bg-red-500/10 text-red-400 border-red-500/20',
                  };
                  const typeIcons = {
                    new_device: Monitor,
                    connection_failure: Wifi,
                    dns_failure: Globe,
                    gateway_failure: Server,
                    monitoring_gap: Clock,
                  };
                  const Icon = typeIcons[incident.type];

                  return (
                    <div key={incident.id} className="px-5 py-3 flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${severityColors[incident.severity]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{incident.description}</p>
                        <p className="text-xs text-gray-500">
                          {formatTimeAgo(incident.timestamp)}
                          {incident.resolvedAt && ` · Resolved ${formatTimeAgo(incident.resolvedAt)}`}
                        </p>
                      </div>
                      {!incident.acknowledged && (
                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Monitoring Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-gray-800 bg-gray-900/50 p-5"
          >
            <h3 className="font-semibold text-sm mb-4">24-Hour Monitoring Timeline</h3>
            <div className="relative h-8 bg-gray-800 rounded-lg overflow-hidden">
              {/* Active monitoring segments */}
              <div className="absolute inset-0 flex">
                {Array.from({ length: 48 }).map((_, i) => {
                  const isGap = (i >= 16 && i <= 18); // Simulated sleep gap
                  const isIncident = (i >= 35 && i <= 35); // Simulated brief incident
                  return (
                    <div
                      key={i}
                      className={`flex-1 border-r border-gray-700/30 ${
                        isGap ? 'bg-amber-500/20' : isIncident ? 'bg-red-500/30' : 'bg-emerald-500/20'
                      }`}
                      title={isGap ? 'Sleep gap' : isIncident ? 'Incident' : 'Active'}
                    />
                  );
                })}
              </div>
            </div>
            <div className="flex items-center gap-6 mt-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-emerald-500/30" />
                <span className="text-xs text-gray-400">Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-amber-500/20" />
                <span className="text-xs text-gray-400">Gap (sleep/shutdown)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-red-500/30" />
                <span className="text-xs text-gray-400">Incident</span>
              </div>
            </div>
          </motion.div>
        </>
      )}

      {profile === 'paused' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4">
            <Clock className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="text-xl font-semibold">Monitoring Paused</h2>
          <p className="text-sm text-gray-400 mt-2 max-w-md">
            Monitoring is paused because the network is unrecognized or multiple networks are connected.
            Select a profile to resume.
          </p>
        </motion.div>
      )}
    </div>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}
