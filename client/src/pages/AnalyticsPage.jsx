import { useCallback, useEffect, useState } from 'react';
import { Award, Briefcase, DollarSign, TrendingUp } from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatCard from '../components/dashboard/StatCard';
import StatusBreakdown from '../components/dashboard/StatusBreakdown';
import { EMPLOYMENT_TYPES } from '../constants/applicationOptions';
import { extractApiError } from '../services/api';
import {
  fetchApplications,
  fetchApplicationStats,
} from '../services/jobService';
import { formatEmploymentType, formatSalary } from '../utils/formatters';

const AnalyticsPage = () => {
  const [stats, setStats] = useState(null);
  const [salaryStats, setSalaryStats] = useState({ count: 0, avg: null, max: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          fetchApplicationStats(),
          fetchApplications(),
        ]);
        if (!active) return;

        const salaries = (appsRes.data || [])
          .map((item) => item.salary)
          .filter((val) => typeof val === 'number' && Number.isFinite(val));

        const avg =
          salaries.length > 0
            ? Math.round(salaries.reduce((sum, val) => sum + val, 0) / salaries.length)
            : null;
        const max = salaries.length > 0 ? Math.max(...salaries) : null;

        setStats(statsRes.data);
        setSalaryStats({ count: salaries.length, avg, max });
        setError('');
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load analytics from MongoDB.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  }, []);

  const total = stats?.total || 0;
  const offerRate =
    total > 0 ? Math.round(((stats?.byStatus?.Offered || 0) / total) * 100) : 0;

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={handleRetry} />}

      {loading ? (
        <LoadingSpinner label="Aggregating metrics from MongoDB..." />
      ) : stats ? (
        total === 0 ? (
          <EmptyState
            title="No data to analyze yet"
            description="Add job applications to view real-time funnel metrics, employment type ratios, and salary insights."
          />
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Tracked"
                value={total}
                subtitle="Stored in MongoDB Atlas"
                icon={Briefcase}
                accentClass="bg-violet-50 text-violet-600"
              />
              <StatCard
                title="Progression Rate"
                value={`${stats.interviewRate}%`}
                subtitle="Shortlisted, Interview, Assessment & Offered"
                icon={TrendingUp}
                accentClass="bg-purple-50 text-purple-600"
              />
              <StatCard
                title="Offer Conversion"
                value={`${offerRate}%`}
                subtitle={`${stats.byStatus?.Offered || 0} offers out of ${total}`}
                icon={Award}
                accentClass="bg-emerald-50 text-emerald-600"
              />
              <StatCard
                title="Average Salary"
                value={salaryStats.avg !== null ? formatSalary(salaryStats.avg) : '—'}
                subtitle={
                  salaryStats.count > 0
                    ? `Across ${salaryStats.count} roles (Max ${formatSalary(salaryStats.max)})`
                    : 'No numeric salary entries yet'
                }
                icon={DollarSign}
                accentClass="bg-amber-50 text-amber-600"
              />
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <StatusBreakdown stats={stats} />

              <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
                <h2 className="text-base font-semibold text-slate-900">
                  Employment Type Breakdown
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Live distribution across full-time, internship, part-time, and contract
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {EMPLOYMENT_TYPES.map((type) => {
                    const count = stats.byEmploymentType?.[type] || 0;
                    const percent = total > 0 ? Math.round((count / total) * 100) : 0;

                    return (
                      <div
                        key={type}
                        className="rounded-xl border border-violet-100 bg-violet-50/40 p-4"
                      >
                        <p className="text-xs font-medium text-slate-500">
                          {formatEmploymentType(type)}
                        </p>
                        <p className="mt-1.5 text-2xl font-bold text-slate-900">{count}</p>
                        <p className="mt-1 text-xs font-medium text-violet-700">
                          {percent}% of applications
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </>
        )
      ) : null}
    </div>
  );
};

export default AnalyticsPage;
