import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DeviceList from './components/DeviceList';
import ConnectionChecks from './components/ConnectionChecks';
import IncidentHistory from './components/IncidentHistory';
import Timeline from './components/Timeline';
import Settings from './components/Settings';
import { Profile } from './types';
import {
  mockDevices,
  mockLabDevices,
  mockHomeChecks,
  mockIncidents,
  mockMonitoringGaps,
  mockConnectionStatus,
  mockLabConnectionStatus,
} from './data/mockData';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [profile, setProfile] = useState<Profile>('home');

  // Select data based on active profile
  const devices = profile === 'lab' ? mockLabDevices : mockDevices;
  const connectionStatus = profile === 'lab' ? mockLabConnectionStatus : mockConnectionStatus;
  const checks = mockHomeChecks.map(c => ({ ...c, profile }));

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            profile={profile}
            connectionStatus={connectionStatus}
            devices={devices}
            incidents={mockIncidents}
          />
        );
      case 'devices':
        return <DeviceList devices={devices} profile={profile} />;
      case 'connections':
        return (
          <ConnectionChecks
            connectionStatus={connectionStatus}
            checks={checks}
            profile={profile}
          />
        );
      case 'incidents':
        return <IncidentHistory incidents={mockIncidents} profile={profile} />;
      case 'history':
        return (
          <Timeline
            gaps={mockMonitoringGaps}
            incidents={mockIncidents}
            profile={profile}
          />
        );
      case 'settings':
        return <Settings profile={profile} />;
      default:
        return null;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      profile={profile}
      onProfileChange={setProfile}
    >
      {renderContent()}
    </Layout>
  );
}
