import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Wifi,
  Shield,
  Bell,
  Clock,
  Database,
  Monitor,
  FlaskConical,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  Save,
  Info,
} from 'lucide-react';
import { Profile } from '../types';

interface SettingsProps {
  profile: Profile;
}

interface ToggleSettingProps {
  label: string;
  description: string;
  enabled: boolean;
  onChange: (val: boolean) => void;
}

function ToggleSetting({ label, description, enabled, onChange }: ToggleSettingProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
      <button onClick={() => onChange(!enabled)} className="flex-shrink-0">
        {enabled ? (
          <ToggleRight className="w-8 h-8 text-cyan-400" />
        ) : (
          <ToggleLeft className="w-8 h-8 text-gray-600" />
        )}
      </button>
    </div>
  );
}

export default function Settings({ profile }: SettingsProps) {
  const [launchAtLogin, setLaunchAtLogin] = useState(true);
  const [keepAwake, setKeepAwake] = useState(true);
  const [notifyNewDevices, setNotifyNewDevices] = useState(true);
  const [notifyFailures, setNotifyFailures] = useState(true);
  const [notifyGaps, setNotifyGaps] = useState(false);
  const [autoProfileSwitch, setAutoProfileSwitch] = useState(true);
  const [includeWifi, setIncludeWifi] = useState(true);
  const [discoveryInterval, setDiscoveryInterval] = useState('4');
  const [checkInterval, setCheckInterval] = useState('30');
  const [historyDays, setHistoryDays] = useState('30');

  const isHome = profile === 'home' || profile === 'paused';

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Configure Netwatcher monitoring and notifications</p>
      </div>

      {/* General */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
          <Monitor className="w-4 h-4 text-gray-400" />
          <h3 className="font-semibold text-sm">General</h3>
        </div>
        <div className="px-5 divide-y divide-gray-800/50">
          <ToggleSetting
            label="Launch at Login"
            description="Start monitoring automatically when you log in"
            enabled={launchAtLogin}
            onChange={setLaunchAtLogin}
          />
          <ToggleSetting
            label="Keep Mac Awake"
            description="Prevent sleep while on mains power (monitoring pauses during sleep)"
            enabled={keepAwake}
            onChange={setKeepAwake}
          />
          <ToggleSetting
            label="Automatic Profile Switching"
            description="Switch between Home and Lab profiles based on detected network"
            enabled={autoProfileSwitch}
            onChange={setAutoProfileSwitch}
          />
        </div>
      </motion.section>

      {/* Network */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
          <Wifi className="w-4 h-4 text-gray-400" />
          <h3 className="font-semibold text-sm">Network</h3>
        </div>
        <div className="px-5 divide-y divide-gray-800/50">
          <ToggleSetting
            label="Include Home Wi-Fi"
            description="Monitor devices visible on the Wi-Fi network in addition to Ethernet"
            enabled={includeWifi}
            onChange={setIncludeWifi}
          />
          <div className="py-3">
            <p className="text-sm font-medium">Discovery Interval</p>
            <p className="text-xs text-gray-500 mt-0.5">How often to scan for new devices</p>
            <div className="flex gap-2 mt-2">
              {['2', '4', '10', '15'].map(val => (
                <button
                  key={val}
                  onClick={() => setDiscoveryInterval(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    discoveryInterval === val
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {val} min
                </button>
              ))}
            </div>
          </div>
          <div className="py-3">
            <p className="text-sm font-medium">Connection Check Interval</p>
            <p className="text-xs text-gray-500 mt-0.5">How often to test hub, DNS, and internet</p>
            <div className="flex gap-2 mt-2">
              {['15', '30', '60', '120'].map(val => (
                <button
                  key={val}
                  onClick={() => setCheckInterval(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    checkInterval === val
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {val}s
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Notifications */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
          <Bell className="w-4 h-4 text-gray-400" />
          <h3 className="font-semibold text-sm">Notifications</h3>
        </div>
        <div className="px-5 divide-y divide-gray-800/50">
          <ToggleSetting
            label="New Device Alerts"
            description="Notify when an unrecognized device joins the network"
            enabled={notifyNewDevices}
            onChange={setNotifyNewDevices}
          />
          <ToggleSetting
            label="Connection Failure Alerts"
            description="Notify when hub, DNS, or internet checks fail"
            enabled={notifyFailures}
            onChange={setNotifyFailures}
          />
          <ToggleSetting
            label="Monitoring Gap Alerts"
            description="Notify when monitoring resumes after a gap"
            enabled={notifyGaps}
            onChange={setNotifyGaps}
          />
        </div>
      </motion.section>

      {/* Data */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="rounded-xl border border-gray-800 bg-gray-900/50 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
          <Database className="w-4 h-4 text-gray-400" />
          <h3 className="font-semibold text-sm">Data & Storage</h3>
        </div>
        <div className="px-5 divide-y divide-gray-800/50">
          <div className="py-3">
            <p className="text-sm font-medium">History Retention</p>
            <p className="text-xs text-gray-500 mt-0.5">How long to keep device and incident data</p>
            <div className="flex gap-2 mt-2">
              {['7', '14', '30', '90'].map(val => (
                <button
                  key={val}
                  onClick={() => setHistoryDays(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    historyDays === val
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'bg-gray-800 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {val} days
                </button>
              ))}
            </div>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Local Storage</p>
              <p className="text-xs text-gray-500 mt-0.5">Encrypted at rest using macOS Keychain</p>
            </div>
            <span className="text-xs text-emerald-400 font-medium">Active</span>
          </div>
          <div className="py-3">
            <button className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors border border-red-500/20">
              Clear All Data
            </button>
          </div>
        </div>
      </motion.section>

      {/* Lab-specific settings */}
      {profile === 'lab' && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl border border-violet-500/20 bg-violet-500/5 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-violet-500/20 flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-violet-400" />
            <h3 className="font-semibold text-sm text-violet-300">Lab Configuration</h3>
          </div>
          <div className="px-5 py-4 space-y-3">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-800/30">
              <Info className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <p className="text-xs text-gray-400">
                Lab monitoring requires pfSense lease exports and active TRUSTED VLAN 10 connection.
                These settings apply when the M4 Pro is connected to the lab network.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-gray-800/30">
              <p className="text-xs text-gray-500">Last pfSense Import</p>
              <p className="text-sm mt-0.5">2 hours ago · 3 devices imported</p>
            </div>
            <div className="p-3 rounded-lg bg-gray-800/30">
              <p className="text-xs text-gray-500">Gateway</p>
              <p className="text-sm font-mono mt-0.5">10.0.10.1</p>
            </div>
            <div className="p-3 rounded-lg bg-gray-800/30">
              <p className="text-xs text-gray-500">Permitted HTTPS Services</p>
              <p className="text-sm mt-0.5">GitHub, npm registry, Apple CDN</p>
            </div>
          </div>
        </motion.section>
      )}

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-gray-900 text-sm font-semibold transition-colors">
          <Save className="w-4 h-4" />
          Save Settings
        </button>
      </div>
    </div>
  );
}
