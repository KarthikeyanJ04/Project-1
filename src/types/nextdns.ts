export interface Profile {
  id: string;
  name: string;
  fingerprint: string;
}

export interface AnalyticsStatus {
  queries: number;
  blocked: number;
  blockedPercentage: number;
}

export interface LogEntry {
  timestamp: string;
  domain: string;
  client: string;
  status: 'allowed' | 'blocked';
  reason?: string;
}

export interface Setting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}
