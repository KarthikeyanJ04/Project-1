import { Profile, AnalyticsStatus, LogEntry } from "../types/nextdns";

const API_BASE = "/api/nextdns";

export const nextDnsService = {
  async getProfiles(): Promise<Profile[]> {
    const response = await fetch(`${API_BASE}/profiles`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to fetch profiles (${response.status})`);
    }
    const data = await response.json();
    return data.data;
  },

  async getProfile(id: string): Promise<Profile> {
    const response = await fetch(`${API_BASE}/profiles/${id}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to fetch profile (${response.status})`);
    }
    const data = await response.json();
    return data.data;
  },

  async getAnalytics(id: string): Promise<AnalyticsStatus> {
    const response = await fetch(`${API_BASE}/profiles/${id}/analytics/status`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to fetch analytics (${response.status})`);
    }
    const data = await response.json();
    return data.data;
  },

  async getLogs(id: string): Promise<LogEntry[]> {
    const response = await fetch(`${API_BASE}/profiles/${id}/logs`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Failed to fetch logs (${response.status})`);
    }
    const data = await response.json();
    return data.data;
  },

  async updateSetting(profileId: string, category: string, settingId: string, enabled: boolean): Promise<void> {
    const response = await fetch(`${API_BASE}/profiles/${profileId}/${category}/${settingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled }),
    });
    if (!response.ok) throw new Error("Failed to update setting");
  }
};
