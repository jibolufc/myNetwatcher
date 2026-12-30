import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Monitor,
  Smartphone,
  Tablet,
  Tv,
  Printer,
  Cpu,
  Wifi,
  Search,
  Tag,
  UserCheck,
  MoreVertical,
  Clock,
  Globe,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';
import { NetworkDevice, Profile } from '../types';

interface DeviceListProps {
  devices: NetworkDevice[];
  profile: Profile;
}

function getDeviceIcon(type: NetworkDevice['type']) {
  switch (type) {
    case 'phone': return Smartphone;
    case 'laptop': return Monitor;
    case 'tablet': return Tablet;
    case 'tv': return Tv;
    case 'printer': return Printer;
    case 'iot': return Cpu;
    default: return Globe;
  }
}

function formatLastSeen(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Online now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function DeviceList({ devices, profile }: DeviceListProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'new' | 'guest'>('all');
  const [selectedDevice, setSelectedDevice] = useState<NetworkDevice | null>(null);
  const [guestToggles, setGuestToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(devices.map(d => [d.id, d.isGuest]))
  );

  const filtered = devices.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.ip.includes(search) ||
      d.mac.toLowerCase().includes(search.toLowerCase()) ||
      (d.manufacturer?.toLowerCase().includes(search.toLowerCase()) ?? false);

    const fiveMinAgo = new Date(Date.now() - 5 * 60000);
    const isActive = d.lastSeen > fiveMinAgo;

    switch (filter) {
      case 'active': return matchesSearch && isActive;
      case 'new': return matchesSearch && d.isNew;
      case 'guest': return matchesSearch && guestToggles[d.id];
      default: return matchesSearch;
    }
  });

  const activeCount = devices.filter(d => d.lastSeen > new Date(Date.now() - 5 * 60000)).length;
  const newCount = devices.filter(d => d.isNew).length;
  const guestCount = devices.filter(d => guestToggles[d.id]).length;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">
          {profile === 'home' ? 'Home Devices' : 'Lab Inventory'}
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          {profile === 'home'
            ? 'Devices discovered on the BT home network via local probing'
            : 'Devices from imported pfSense DHCP lease records'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by name, IP, MAC, or manufacturer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-gray-900 border border-gray-800 text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
          />
        </div>
        <div className="flex gap-1 p-1 rounded-lg bg-gray-900 border border-gray-800">
          {([
            { id: 'all', label: 'All', count: devices.length },
            { id: 'active', label: 'Active', count: activeCount },
            { id: 'new', label: 'New', count: newCount },
            { id: 'guest', label: 'Guests', count: guestCount },
          ] as const).map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                filter === f.id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
      </div>

      {/* Device Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((device, index) => {
            const Icon = getDeviceIcon(device.type);
            const fiveMinAgo = new Date(Date.now() - 5 * 60000);
            const isActive = device.lastSeen > fiveMinAgo;

            return (
              <motion.div
                key={device.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => setSelectedDevice(device)}
                className={`relative rounded-xl border p-4 cursor-pointer transition-all hover:border-gray-600 ${
                  device.isNew
                    ? 'border-red-500/30 bg-red-500/5'
                    : guestToggles[device.id]
                    ? 'border-violet-500/30 bg-violet-500/5'
                    : 'border-gray-800 bg-gray-900/50'
                }`}
              >
                {/* Status indicator */}
                <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${
                  isActive ? 'bg-emerald-400' : 'bg-gray-600'
                }`} />

                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    device.isNew ? 'bg-red-500/10' : guestToggles[device.id] ? 'bg-violet-500/10' : 'bg-gray-800'
                  }`}>
                    <Icon className={`w-5 h-5 ${
                      device.isNew ? 'text-red-400' : guestToggles[device.id] ? 'text-violet-400' : 'text-gray-400'
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold truncate">{device.name}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{device.manufacturer || 'Unknown'}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <code className="text-[11px] text-gray-400 bg-gray-800 px-1.5 py-0.5 rounded">{device.ip}</code>
                      <span className="text-[11px] text-gray-600">{formatLastSeen(device.lastSeen)}</span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex gap-1.5 mt-3">
                  {device.isNew && (
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-red-500/10 text-red-400 border border-red-500/20">
                      NEW
                    </span>
                  )}
                  {guestToggles[device.id] && (
                    <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
                      GUEST
                    </span>
                  )}
                  {device.hostname && (
                    <span className="px-2 py-0.5 text-[10px] rounded-full bg-gray-800 text-gray-400">
                      {device.hostname}
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-sm text-gray-400">No devices match your search</p>
        </div>
      )}

      {/* Device Detail Modal */}
      <AnimatePresence>
        {selectedDevice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedDevice(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    selectedDevice.isNew ? 'bg-red-500/10' : 'bg-gray-800'
                  }`}>
                    {(() => { const Icon = getDeviceIcon(selectedDevice.type); return <Icon className="w-6 h-6 text-gray-300" />; })()}
                  </div>
                  <div>
                    <h3 className="font-semibold">{selectedDevice.name}</h3>
                    <p className="text-xs text-gray-500">{selectedDevice.manufacturer}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedDevice(null)} className="p-1 rounded-lg hover:bg-gray-800">
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-[10px] text-gray-500 uppercase">IP Address</p>
                    <p className="text-sm font-mono mt-0.5">{selectedDevice.ip}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-[10px] text-gray-500 uppercase">MAC Address</p>
                    <p className="text-sm font-mono mt-0.5">{selectedDevice.mac}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-[10px] text-gray-500 uppercase">First Seen</p>
                    <p className="text-sm mt-0.5">{selectedDevice.firstSeen.toLocaleDateString()}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-gray-800/50">
                    <p className="text-[10px] text-gray-500 uppercase">Last Seen</p>
                    <p className="text-sm mt-0.5">{formatLastSeen(selectedDevice.lastSeen)}</p>
                  </div>
                </div>

                {profile === 'home' && (
                  <div className="pt-3 border-t border-gray-800 space-y-3">
                    <p className="text-xs font-medium text-gray-300">Actions</p>
                    <div className="flex gap-2">
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm transition-colors">
                        <Tag className="w-3.5 h-3.5" />
                        Rename
                      </button>
                      <button
                        onClick={() => {
                          setGuestToggles(prev => ({ ...prev, [selectedDevice.id]: !prev[selectedDevice.id] }));
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                          guestToggles[selectedDevice.id]
                            ? 'bg-violet-500/20 text-violet-300 hover:bg-violet-500/30'
                            : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        {guestToggles[selectedDevice.id] ? 'Unmark Guest' : 'Mark as Guest'}
                      </button>
                    </div>
                    {selectedDevice.isNew && (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                        <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                        <p className="text-xs text-amber-300">This device was recently detected. Rename or mark as guest to stop future alerts.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
