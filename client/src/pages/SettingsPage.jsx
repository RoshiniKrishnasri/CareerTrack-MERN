import { useState } from 'react';
import { CheckCircle2, Database, RefreshCw, Server, XCircle } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../constants/applicationOptions';
import { formatDate, formatEmploymentType } from '../utils/formatters';

const SettingsPage = () => {
  const { dbStatus, healthData, refreshHealth } = useOutletContext();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshHealth();
    } finally {
      setRefreshing(false);
    }
  };

  const apiBaseUrl = import.meta.env?.VITE_API_BASE_URL || '/api';
  const connected = dbStatus === 'connected';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Backend & MongoDB Atlas Diagnostics
              </h2>
              <p className="text-xs text-slate-500">
                Live health status fetched from <code className="text-violet-700">GET /api/health</code>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Checking...' : 'Re-check Status'}
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4">
            <p className="text-xs font-medium text-slate-500">Database Status</p>
            <div className="mt-2 flex items-center gap-2">
              {connected ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600" />
              )}
              <span className="text-sm font-semibold text-slate-900">
                {connected
                  ? 'Connected'
                  : dbStatus === 'checking'
                    ? 'Checking...'
                    : 'Disconnected / Offline'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              State: {healthData?.database?.state || 'unreachable'}
            </p>
          </div>

          <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4">
            <p className="text-xs font-medium text-slate-500">API Base Endpoint</p>
            <div className="mt-2 flex items-center gap-2">
              <Server className="h-4 w-4 text-violet-600" />
              <span className="truncate font-mono text-sm font-semibold text-slate-900">
                {apiBaseUrl}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Service: {healthData?.service || 'CareerTrack API'}
            </p>
          </div>

          <div className="rounded-xl border border-violet-100 bg-violet-50/30 p-4">
            <p className="text-xs font-medium text-slate-500">Last Health Check</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {healthData?.timestamp ? formatDate(healthData.timestamp) : 'Unavailable'}
            </p>
            <p className="mt-1 truncate text-xs text-slate-500">
              {healthData?.timestamp || 'Start backend & configure server/.env'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">
          Application Schema Reference
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Active pipeline statuses and employment types enforced by Mongoose validation
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Hiring Pipeline Statuses
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {APPLICATION_STATUSES.map((status) => (
                <span
                  key={status}
                  className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700"
                >
                  {status}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Employment Types
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {EMPLOYMENT_TYPES.map((type) => (
                <span
                  key={type}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                >
                  {formatEmploymentType(type)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
