export type Profile = 'home' | 'lab' | 'paused';

export interface NetworkDevice {
  id: string;
  name: string;
  hostname?: string;
  mac: string;
  ip: string;
  lastSeen: Date;
  firstSeen: Date;
  isGuest: boolean;
  isNew: boolean;
  manufacturer?: string;
  type: 'phone' | 'laptop' | 'tablet' | 'desktop' | 'iot' | 'printer' | 'tv' | 'other';
}

export interface ConnectionCheck {
  id: string;
  timestamp: Date;
  target: string;
  label: string;
  status: 'success' | 'failure' | 'timeout' | 'pending';
  latencyMs?: number;
  profile: Profile;
}

export interface Incident {
  id: string;
  type: 'new_device' | 'connection_failure' | 'dns_failure' | 'gateway_failure' | 'monitoring_gap';
  severity: 'info' | 'warning' | 'critical';
  timestamp: Date;
  resolvedAt?: Date;
  description: string;
  profile: Profile;
  acknowledged: boolean;
}

export interface MonitoringGap {
  id: string;
  start: Date;
  end?: Date;
  reason: 'sleep' | 'shutdown' | 'network_switch' | 'manual_pause';
}

export interface ConnectionStatus {
  hub: 'ok' | 'fail' | 'checking';
  dns: 'ok' | 'fail' | 'checking';
  internet: 'ok' | 'fail' | 'checking';
  lastCheck: Date;
}

export interface LabConfig {
  gateway: string;
  dnsServers: string[];
  permittedServices: string[];
  lastImport?: Date;
}

export interface HomeConfig {
  hubAddress: string;
  externalTestTarget: string;
  dnsServers: string[];
}
