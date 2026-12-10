"use client";

import LoadingMark from "@/components/LoadingMark";
import { useAuth } from "@/lib/auth-context";
import {
  AdminAccountDetails,
  AdminAccountStatus,
  AdminBusinessStatus,
  AdminOverview,
  getAdminAccountDetails,
  getAdminOverview,
  setAdminAccountStatus,
  setAdminBusinessStatus,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";

function formatDate(value: string | null) {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function accountStatus(account: {
  suspended_at: string | null;
  deleted_at: string | null;
}) {
  if (account.deleted_at) return "Archived";
  if (account.suspended_at) return "Suspended";
  return "Active";
}

function statusStyle(status: string) {
  if (status === "Active") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (status === "Suspended") return "border-amber-200 bg-amber-50 text-amber-900";
  return "border-border bg-paper text-ink-soft";
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [accountDetails, setAccountDetails] = useState<AdminAccountDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const detailsRequest = useRef(0);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setOverview(await getAdminOverview());
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load admin activity. Try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadAccountDetails = useCallback(async (accountId: string) => {
    const requestId = ++detailsRequest.current;
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const details = await getAdminAccountDetails(accountId);
      if (requestId === detailsRequest.current) setAccountDetails(details);
    } catch (err) {
      if (requestId === detailsRequest.current) {
        setAccountDetails(null);
        setDetailsError(
          err instanceof ApiError
            ? err.message
            : "Could not load account details. Try again.",
        );
      }
    } finally {
      if (requestId === detailsRequest.current) setDetailsLoading(false);
    }
  }, []);

  const toggleAccountDetails = (accountId: string) => {
    if (selectedAccountId === accountId) {
      detailsRequest.current += 1;
      setSelectedAccountId(null);
      setAccountDetails(null);
      setDetailsError(null);
      return;
    }
    setSelectedAccountId(accountId);
    setAccountDetails(null);
    void loadAccountDetails(accountId);
  };

  const changeAccountStatus = async (
    accountId: string,
    status: AdminAccountStatus,
  ) => {
    const confirmation =
      status === "archived"
        ? "Archive this account and its owned businesses? Phone service and widgets will stop. Data is retained and can be restored."
        : status === "suspended"
          ? "Suspend dashboard and API access? The account's phone services will continue running."
          : null;
    if (confirmation && !window.confirm(confirmation)) return;

    setActionBusy(true);
    setActionError(null);
    try {
      await setAdminAccountStatus(accountId, status);
      await Promise.all([loadOverview(), loadAccountDetails(accountId)]);
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not update this account.",
      );
    } finally {
      setActionBusy(false);
    }
  };

  const changeBusinessStatus = async (
    businessId: string,
    accountId: string,
    status: AdminBusinessStatus,
  ) => {
    const confirmation =
      status === "archived"
        ? "Archive this business? Calls and widgets will stop. Its data is retained and can be restored."
        : "Restore this business and resume its services?";
    if (!window.confirm(confirmation)) return;

    setActionBusy(true);
    setActionError(null);
    try {
      await setAdminBusinessStatus(businessId, status);
      await Promise.all([loadOverview(), loadAccountDetails(accountId)]);
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Could not update this business.",
      );
    } finally {
      setActionBusy(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    queueMicrotask(() => loadOverview());
  }, [authLoading, user, router, loadOverview]);

  if (authLoading || !user || user.role !== "admin") return <LoadingMark />;

  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="mt-1 font-display text-[28px] font-medium tracking-tight text-ink">
            Platform accounts
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Review account activity, manage access, and control customer businesses.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="min-h-10 rounded-lg border border-border bg-panel px-4 py-2 text-sm font-medium text-ink transition hover:bg-paper disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red/25 bg-red-soft px-4 py-3 text-sm text-red"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadOverview}
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red/25 bg-red-soft px-4 py-3 text-sm text-red"
        >
          {actionError}
        </div>
      )}

      {overview && (
        <>
          <section
            aria-label="Platform totals"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              ["Accounts", overview.summary.total_users],
              ["New · 7 days", overview.summary.signups_last_7_days],
              ["Signed in · 7 days", overview.summary.signed_in_last_7_days],
              ["Active · 7 days", overview.summary.active_last_7_days],
              ["Businesses", overview.summary.total_businesses],
              ["Active accounts", overview.summary.active_accounts],
              ["Suspended", overview.summary.suspended_accounts],
              ["Archived", overview.summary.archived_accounts],
              ["Archived businesses", overview.summary.archived_businesses],
            ].map(([label, count]) => (
              <div
                key={label}
                className="rounded-xl border border-border bg-panel p-4"
              >
                <p className="text-xs font-medium text-ink-soft">{label}</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular-nums text-ink">
                  {count}
                </p>
              </div>
            ))}
          </section>

          <section className="overflow-hidden rounded-xl border border-border bg-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Customer accounts
                </h2>
                <p className="mt-1 text-xs text-ink-soft">
                  Latest {overview.usersLimit} accounts · sign-in and API activity
                </p>
              </div>
              <span className="text-xs text-ink-soft">
                Archive keeps data for restoration; account archives also pause owned businesses.
              </span>
            </div>

            {loading ? (
              <div role="status" className="px-5 py-10 text-center text-sm text-ink-soft">
                Loading account activity…
              </div>
            ) : overview.users.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-ink-soft">
                No accounts to show.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1120px] text-left text-sm">
                  <thead className="bg-paper text-xs font-medium text-ink-soft">
                    <tr>
                      <th className="px-5 py-3">Account</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Manage</th>
                      <th className="px-4 py-3">Created</th>
                      <th className="px-4 py-3">Last sign-in</th>
                      <th className="px-4 py-3">First API activity</th>
                      <th className="px-4 py-3">First call</th>
                      <th className="px-4 py-3">First appointment</th>
                      <th className="px-4 py-3">Last active</th>
                      <th className="px-4 py-3 text-right">Businesses</th>
                      <th className="px-4 py-3 text-right">Calls total</th>
                      <th className="px-5 py-3 text-right">Appointments total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {overview.users.map((account) => {
                      const status = accountStatus(account);
                      const isSelected = selectedAccountId === account.id;
                      const isSelf = account.id === user.id;
                      return (
                        <Fragment key={account.id}>
                          <tr className="align-top">
                            <td className="px-5 py-4">
                              <p className="font-medium text-ink">{account.full_name}</p>
                              <p className="mt-1 text-xs text-ink-soft">{account.email}</p>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4">
                              <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(status)}`}>
                                {status}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4">
                              <button
                                type="button"
                                aria-expanded={isSelected}
                                aria-controls={`account-details-${account.id}`}
                                onClick={() => toggleAccountDetails(account.id)}
                                className="rounded-md px-2 py-1 text-sm font-medium text-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2"
                              >
                                {isSelected ? "Close" : "Details"}
                              </button>
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.created_at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.last_login_at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.first_activity_at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.first_call_at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.first_appointment_at)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-soft">
                              {formatDate(account.last_activity_at)}
                            </td>
                            <td className="px-4 py-4 text-right tabular-nums text-ink">
                              {account.businesses}
                            </td>
                            <td className="px-4 py-4 text-right tabular-nums text-ink">
                              {account.calls}
                            </td>
                            <td className="px-5 py-4 text-right tabular-nums text-ink">
                              {account.appointments}
                            </td>
                          </tr>
                          {isSelected && (
                            <tr>
                              <td
                                id={`account-details-${account.id}`}
                                colSpan={12}
                                className="bg-paper px-5 py-5"
                              >
                                {detailsLoading ? (
                                  <div role="status" className="text-sm text-ink-soft">
                                    Loading account details…
                                  </div>
                                ) : detailsError ? (
                                  <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-red">
                                    <span>{detailsError}</span>
                                    <button
                                      type="button"
                                      onClick={() => loadAccountDetails(account.id)}
                                      className="font-semibold underline underline-offset-2"
                                    >
                                      Try again
                                    </button>
                                  </div>
                                ) : accountDetails?.user.id === account.id ? (
                                  <div className="grid gap-6 lg:grid-cols-[minmax(230px,0.7fr)_minmax(0,1.3fr)]">
                                    <section aria-label="Account controls">
                                      <h3 className="text-sm font-semibold text-ink">
                                        {accountDetails.user.full_name}
                                      </h3>
                                      <p className="mt-1 text-sm text-ink-soft">
                                        {accountDetails.user.email} · {accountDetails.user.role}
                                      </p>
                                      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                                        <div>
                                          <dt className="text-ink-soft">Created</dt>
                                          <dd className="mt-1 text-ink">{formatDate(accountDetails.user.created_at)}</dd>
                                        </div>
                                        <div>
                                          <dt className="text-ink-soft">Last sign-in</dt>
                                          <dd className="mt-1 text-ink">{formatDate(accountDetails.user.last_login_at)}</dd>
                                        </div>
                                        <div>
                                          <dt className="text-ink-soft">First API activity</dt>
                                          <dd className="mt-1 text-ink">{formatDate(accountDetails.user.first_activity_at)}</dd>
                                        </div>
                                        <div>
                                          <dt className="text-ink-soft">Last active</dt>
                                          <dd className="mt-1 text-ink">{formatDate(accountDetails.user.last_activity_at)}</dd>
                                        </div>
                                      </dl>

                                      {isSelf ? (
                                        <p className="mt-4 text-xs leading-5 text-ink-soft">
                                          You cannot change your own account status.
                                        </p>
                                      ) : (
                                        <div className="mt-5 flex flex-wrap gap-2">
                                          {status === "Active" && (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => changeAccountStatus(account.id, "suspended")}
                                                disabled={actionBusy}
                                                className="min-h-9 rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper disabled:cursor-wait disabled:opacity-60"
                                              >
                                                Suspend access
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => changeAccountStatus(account.id, "archived")}
                                                disabled={actionBusy}
                                                className="min-h-9 rounded-md border border-red/30 bg-panel px-3 py-1.5 text-xs font-medium text-red transition hover:bg-red-soft disabled:cursor-wait disabled:opacity-60"
                                              >
                                                Archive account
                                              </button>
                                            </>
                                          )}
                                          {status === "Suspended" && (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => changeAccountStatus(account.id, "active")}
                                                disabled={actionBusy}
                                                className="min-h-9 rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper disabled:cursor-wait disabled:opacity-60"
                                              >
                                                Reactivate
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => changeAccountStatus(account.id, "archived")}
                                                disabled={actionBusy}
                                                className="min-h-9 rounded-md border border-red/30 bg-panel px-3 py-1.5 text-xs font-medium text-red transition hover:bg-red-soft disabled:cursor-wait disabled:opacity-60"
                                              >
                                                Archive account
                                              </button>
                                            </>
                                          )}
                                          {status === "Archived" && (
                                            <button
                                              type="button"
                                              onClick={() => changeAccountStatus(account.id, "active")}
                                              disabled={actionBusy}
                                              className="min-h-9 rounded-md border border-border bg-panel px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-paper disabled:cursor-wait disabled:opacity-60"
                                            >
                                              Restore account and businesses
                                            </button>
                                          )}
                                        </div>
                                      )}
                                    </section>

                                    <section aria-label="Business controls">
                                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <h3 className="text-sm font-semibold text-ink">Businesses</h3>
                                        <p className="text-xs text-ink-soft">
                                          Account archives stop owned business services.
                                        </p>
                                      </div>
                                      {accountDetails.businesses.length === 0 ? (
                                        <p className="mt-3 text-sm text-ink-soft">
                                          This account has no businesses.
                                        </p>
                                      ) : (
                                        <ul className="mt-2 divide-y divide-border border-y border-border">
                                          {accountDetails.businesses.map((business) => {
                                            const archived = Boolean(business.deleted_at);
                                            return (
                                              <li
                                                key={business.id}
                                                className="flex flex-wrap items-center justify-between gap-3 py-3"
                                              >
                                                <div className="min-w-0">
                                                  <p className="truncate text-sm font-medium text-ink">
                                                    {business.name}
                                                    <span className="ml-2 text-xs font-normal text-ink-soft">
                                                      {business.relationship}
                                                    </span>
                                                  </p>
                                                  <p className="mt-1 text-xs text-ink-soft">
                                                    {[business.industry, business.phone_number]
                                                      .filter(Boolean)
                                                      .join(" · ") || "No industry or phone number"}
                                                  </p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                  <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(archived ? "Archived" : "Active")}`}>
                                                    {archived ? "Archived" : "Active"}
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      changeBusinessStatus(
                                                        business.id,
                                                        account.id,
                                                        archived ? "active" : "archived",
                                                      )
                                                    }
                                                    disabled={actionBusy || Boolean(accountDetails.user.deleted_at)}
                                                    className="rounded-md px-2 py-1 text-xs font-medium text-navy underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                  >
                                                    {archived ? "Restore" : "Archive"}
                                                  </button>
                                                </div>
                                              </li>
                                            );
                                          })}
                                        </ul>
                                      )}
                                    </section>
                                  </div>
                                ) : (
                                  <div role="status" className="text-sm text-ink-soft">
                                    Preparing account details…
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
