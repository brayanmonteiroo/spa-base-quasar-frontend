import { api } from "@/boot/axios";

export interface DashboardStats {
  users: number;
  roles: number;
  permissions: number;
  audits_today: number;
}

export type DashboardSeriesRange = "7d" | "30d" | "90d";

export interface DashboardSeriesPoint {
  date: string;
  users: number;
  audits: number;
}

export interface DashboardSeriesMeta {
  range: DashboardSeriesRange;
  from: string;
  to: string;
}

interface DashboardStatsResponse {
  data: DashboardStats;
}

interface DashboardSeriesResponse {
  data: DashboardSeriesPoint[];
  meta: DashboardSeriesMeta;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStatsResponse>(
    "/api/admin/dashboard/stats"
  );

  return data.data;
}

export async function fetchDashboardSeries(
  range: DashboardSeriesRange = "30d"
): Promise<DashboardSeriesResponse> {
  const { data } = await api.get<DashboardSeriesResponse>(
    "/api/admin/dashboard/series",
    { params: { range } }
  );

  return data;
}
