import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Monitor,
  Wifi,
  Globe,
  Server,
  Clock,
  CheckCircle2,
  Filter,
  Bell,
  BellOff,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Incident, Profile } from '../types';

interface IncidentHistoryProps {
  incidents: Incident[];
  profile: Profile;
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

function formatDuration(start: Date, end?: Date): string {
  if (!end) return 'Ongoing';
  const diff = end.getTime() - start.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export default function IncidentHistory({ incidents, profile }: IncidentHistoryProps) {
  const [filter, setFilter] = useState<'all' | 'unacknowledged' | 'critical' | 'resolved'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = incidents.filter(i => {
    switch (filter) {
      case 'unacknowledged': return !i.acknowledged;
      case 'critical': return i.severity === 'critical';
      case 'resolved': return !!i.resolvedAt;
      default: return true;
    }
  });

  const unacknowledgedCount = incidents.filter(i => !i.acknowledged).length;
  const criticalCount = incidents.filter(i => i.severity === 'critical').length;

  const typeIcons: Record<Incident['type'], React.ElementType> = {
    new_device: Monitor,
    connection_failure: Wifi,
    dns_failure: Globe,
    gateway_failure: Server,
    monitoring_gap: Clock,
  };

  const severityConfig = {
    info: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', label: 'Info' },
    warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', label: 'Warning' },
    critical: { bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', label: 'Critical' },
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Incident History</h1>
          <p className="text-sm text-gray-400 mt-1">
            All detected events, alerts, and monitoring gaps
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unacknowledgedCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
              <Bell className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-medium text-amber-400">{unacknowledgedCount} unacknowledged</span>
            </div>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold">{incidents.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Incidents</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-amber-400">{unacknowledgedCount}</p>
          <p className="text-xs text-gray-500 mt-1">Unacknowledged</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-red-400">{criticalCount}</p>
          <p className="text-xs text-gray-500 mt-1">Critical</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-emerald-400">
            {incidents.filter(i => i.resolvedAt).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Resolved</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {([
          { id: 'all', label: 'All' },
          { id: 'unacknowledged', label: 'Unacknowledged' },
          { id: 'critical', label: 'Critical' },
          { id: 'resolved', label: 'Resolved' },
        ] as const).map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === f.id
                ? 'bg-gray-700 text-white'
                : 'text-gray-400 hover:text-gray-200 bg-gray-800/50 hover:bg-gray-800'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Incident List */}
      <div className="space-y-3">
        {filtered.map((incident, index) => {
          const Icon = typeIcons[incident.type];
          const severity = severityConfig[incident.severity];
          const isExpanded = expandedId === incident.id;

          return (
            <motion.div
              key={incident.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`rounded-xl border overflow-hidden transition-all ${
                !incident.acknowledged
                  ? `${severity.border} ${severity.bg}`
                  : 'border-gray-800 bg-gray-900/50'
              }`}
            >
              <div
                className="px-5 py-4 flex items-center gap-4 cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : incident.id)}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${severity.bg} ${severity.border}`}>
                  <Icon className={`w-5 h-5 ${severity.text}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{incident.description}</p>
                    {!incident.acknowledged && (
                      <div className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-gray-500">{formatTimeAgo(incident.timestamp)}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${severity.bg} ${severity.text}`}>
                      {severity.label}
                    </span>
                    {incident.resolvedAt && (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Resolved in {formatDuration(incident.timestamp, incident.resolvedAt)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 uppercase tracking-wider">
                    {incident.profile}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </div>

              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="px-5 pb-4 border-t border-gray-800/50"
                >
                  <div className="pt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-gray-800/30">
                        <p className="text-[10px] text-gray-500 uppercase">Type</p>
                        <p className="text-sm mt-0.5">{incident.type.replace('_', ' ')}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-gray-800/30">
                        <p className="text-[10px] text-gray-500 uppercase">Profile</p>
                        <p className="text-sm mt-0.5 capitalize">{incident.profile}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-gray-800/30">
                        <p className="text-[10px] text-gray-500 uppercase">Detected</p>
                        <p className="text-sm mt-0.5">{incident.timestamp.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-gray-800/30">
                        <p className="text-[10px] text-gray-500 uppercase">Duration</p>
                        <p className="text-sm mt-0.5">{formatDuration(incident.timestamp, incident.resolvedAt)}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      {!incident.acknowledged && (
                        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition-colors border border-emerald-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Acknowledge
                        </button>
                      )}
                      <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-colors">
                        <BellOff className="w-3.5 h-3.5" />
                        Mute Alerts
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
          <p className="text-sm text-gray-400">No incidents match your filter</p>
        </div>
      )}
    </div>
  );
}
