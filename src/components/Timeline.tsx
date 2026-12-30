import { motion } from 'framer-motion';
import {
  Clock,
  Moon,
  Power,
  ArrowLeftRight,
  PauseCircle,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import { MonitoringGap, Incident, Profile } from '../types';

interface TimelineProps {
  gaps: MonitoringGap[];
  incidents: Incident[];
  profile: Profile;
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatDuration(start: Date, end?: Date): string {
  if (!end) return 'Ongoing';
  const diff = end.getTime() - start.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

function getGapIcon(reason: MonitoringGap['reason']) {
  switch (reason) {
    case 'sleep': return Moon;
    case 'shutdown': return Power;
    case 'network_switch': return ArrowLeftRight;
    case 'manual_pause': return PauseCircle;
  }
}

function getGapColor(reason: MonitoringGap['reason']) {
  switch (reason) {
    case 'sleep': return { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' };
    case 'shutdown': return { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' };
    case 'network_switch': return { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' };
    case 'manual_pause': return { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' };
  }
}

export default function Timeline({ gaps, incidents, profile }: TimelineProps) {
  // Combine gaps and incidents into a unified timeline
  type TimelineEntry = {
    id: string;
    timestamp: Date;
    endTime?: Date;
    type: 'gap' | 'incident';
    label: string;
    sublabel: string;
    icon: React.ElementType;
    color: { bg: string; text: string; border: string };
  };

  const gapEntries: TimelineEntry[] = gaps.map(g => {
    const Icon = getGapIcon(g.reason);
    const color = getGapColor(g.reason);
    const reasonLabels = {
      sleep: 'Mac entered sleep mode',
      shutdown: 'Mac was shut down',
      network_switch: 'Network connection changed',
      manual_pause: 'Monitoring manually paused',
    };
    return {
      id: g.id,
      timestamp: g.start,
      endTime: g.end,
      type: 'gap' as const,
      label: 'Monitoring Gap',
      sublabel: reasonLabels[g.reason],
      icon: Icon,
      color,
    };
  });

  const incidentEntries: TimelineEntry[] = incidents.map(i => {
    const typeIcons = {
      new_device: { icon: Clock, color: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' } },
      connection_failure: { icon: Clock, color: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' } },
      dns_failure: { icon: Clock, color: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' } },
      gateway_failure: { icon: Clock, color: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' } },
      monitoring_gap: { icon: Clock, color: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' } },
    };
    const config = typeIcons[i.type];
    return {
      id: i.id,
      timestamp: i.timestamp,
      endTime: i.resolvedAt,
      type: 'incident' as const,
      label: i.description,
      sublabel: i.type.replace('_', ' '),
      icon: config.icon,
      color: config.color,
    };
  });

  const allEntries = [...gapEntries, ...incidentEntries].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  // Group by date
  const grouped = allEntries.reduce<Record<string, TimelineEntry[]>>((acc, entry) => {
    const dateKey = formatDate(entry.timestamp);
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(entry);
    return acc;
  }, {});

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Monitoring Timeline</h1>
        <p className="text-sm text-gray-400 mt-1">
          Complete history of monitoring gaps and incidents
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold">{gaps.length}</p>
          <p className="text-xs text-gray-500 mt-1">Total Gaps</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-blue-400">
            {gaps.filter(g => g.reason === 'sleep').length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Sleep Gaps</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-violet-400">
            {gaps.filter(g => g.reason === 'network_switch').length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Network Switches</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-4">
          <p className="text-2xl font-bold text-emerald-400">
            {incidents.filter(i => i.resolvedAt).length}
          </p>
          <p className="text-xs text-gray-500 mt-1">Resolved Incidents</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-8">
        {Object.entries(grouped).map(([date, entries]) => (
          <div key={date}>
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="w-4 h-4 text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-300">{date}</h3>
              <div className="flex-1 h-px bg-gray-800" />
              <span className="text-xs text-gray-600">{entries.length} events</span>
            </div>

            <div className="relative ml-5">
              {/* Vertical line */}
              <div className="absolute left-0 top-0 bottom-0 w-px bg-gray-800" />

              <div className="space-y-4">
                {entries.map((entry, index) => {
                  const Icon = entry.icon;
                  return (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pl-8"
                    >
                      {/* Dot on timeline */}
                      <div className={`absolute left-0 top-3 -translate-x-1/2 w-3 h-3 rounded-full border-2 ${entry.color.border} ${entry.color.bg}`} />

                      <div className={`rounded-xl border ${entry.color.border} ${entry.color.bg} p-4`}>
                        <div className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${entry.color.bg} border ${entry.color.border}`}>
                            <Icon className={`w-4 h-4 ${entry.color.text}`} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{entry.label}</p>
                            <p className="text-xs text-gray-500 mt-0.5 capitalize">{entry.sublabel}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatTime(entry.timestamp)}
                              </span>
                              {entry.endTime && (
                                <span className="text-[11px] text-gray-500">
                                  Duration: {formatDuration(entry.timestamp, entry.endTime)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {allEntries.length === 0 && (
        <div className="text-center py-12">
          <Clock className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-sm text-gray-400">No timeline events yet</p>
          <p className="text-xs text-gray-600 mt-1">Gaps and incidents will appear here</p>
        </div>
      )}
    </div>
  );
}
