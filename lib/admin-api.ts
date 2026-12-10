import { apiFetch } from "./api";

export interface AdminUserActivity {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
  first_activity_at: string | null;
  last_activity_at: string | null;
  suspended_at: string | null;
  deleted_at: string | null;
  businesses: number;
  calls: number;
  appointments: number;
  first_call_at: string | null;
  first_appointment_at: string | null;
}

export interface AdminOverview {
  summary: {
    total_users: number;
    signups_last_7_days: number;
    signed_in_last_7_days: number;
    active_last_7_days: number;
    active_accounts: number;
    suspended_accounts: number;
    archived_accounts: number;
    total_businesses: number;
    archived_businesses: number;
  };
  users: AdminUserActivity[];
  usersLimit: number;
}

export interface AdminAccountDetails {
  user: Pick<
    AdminUserActivity,
    | "id"
    | "full_name"
    | "email"
    | "role"
    | "created_at"
    | "last_login_at"
    | "first_activity_at"
    | "last_activity_at"
    | "suspended_at"
    | "deleted_at"
  >;
  businesses: {
    id: string;
    name: string;
    industry: string | null;
    phone_number: string | null;
    created_at: string;
    deleted_at: string | null;
    relationship: string;
  }[];
}

export type AdminAccountStatus = "active" | "suspended" | "archived";
export type AdminBusinessStatus = "active" | "archived";

export async function getAdminOverview() {
  return apiFetch<AdminOverview>("/admin/overview");
}

export async function getAdminAccountDetails(id: string) {
  return apiFetch<AdminAccountDetails>(`/admin/accounts/${id}`);
}

export async function setAdminAccountStatus(
  id: string,
  status: AdminAccountStatus,
) {
  return apiFetch<{ status: AdminAccountStatus; changed: boolean }>(
    `/admin/accounts/${id}/status`,
    { method: "PATCH", body: { status } },
  );
}

export async function setAdminBusinessStatus(
  id: string,
  status: AdminBusinessStatus,
) {
  return apiFetch<{ status: AdminBusinessStatus; changed: boolean }>(
    `/admin/businesses/${id}/status`,
    { method: "PATCH", body: { status } },
  );
}
