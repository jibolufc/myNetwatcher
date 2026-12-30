import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Wifi,
  Monitor,
  AlertTriangle,
  History,
  Settings,
  ChevronLeft,
  ChevronRight,
  Activity,
  Home,
  FlaskConical,
  Pause,
} from 'lucide-react';
import { Profile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
}

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity },
  { id: 'devices', label: 'Devices', icon: Monitor },
  { id: 'connections', label: 'Connections', icon: Wifi },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children, activeTab, onTabChange, profile, onProfileChange }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  const profileConfig = {
    home: { label: 'Home', icon: Home, color: 'emerald', bgClass: 'bg-emerald-500/10', textClass: 'text-emerald-400', borderClass: 'border-emerald-500/30' },
    lab: { label: 'Lab', icon: FlaskConical, color: 'violet', bgClass: 'bg-violet-500/10', textClass: 'text-violet-400', borderClass: 'border-violet-500/30' },
    paused: { label: 'Paused', icon: Pause, color: 'amber', bgClass: 'bg-amber-500/10', textClass: 'text-amber-400', borderClass: 'border-amber-500/30' },
  };

  const current = profileConfig[profile];
  const ProfileIcon = current.icon;

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.2 }}
        className="flex flex-col border-r border-gray-800 bg-gray-950 relative"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-800">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="overflow-hidden"
              >
                <h1 className="font-bold text-lg tracking-tight">Netwatcher</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Network Monitor</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Selector */}
        <div className="px-3 py-3">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${current.bgClass} ${current.borderClass}`}>
            <ProfileIcon className={`w-4 h-4 ${current.textClass} flex-shrink-0`} />
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-1 flex items-center justify-between"
                >
                  <span className={`text-sm font-medium ${current.textClass}`}>{current.label} Profile</span>
                  <select
                    value={profile}
                    onChange={(e) => onProfileChange(e.target.value as Profile)}
                    className="bg-transparent text-xs text-gray-400 border-none outline-none cursor-pointer"
                  >
                    <option value="home" className="bg-gray-900">Home</option>
                    <option value="lab" className="bg-gray-900">Lab</option>
                    <option value="paused" className="bg-gray-900">Paused</option>
                  </select>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-gray-800 text-white'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {isActive && !collapsed && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>

        {/* Status footer */}
        <div className="px-4 py-3 border-t border-gray-800">
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-gray-500">Monitoring active</span>
                </div>
                <p className="text-[10px] text-gray-600 mt-1">M4 Pro · macOS 15</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
