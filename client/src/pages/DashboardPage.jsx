import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CalendarClock,
  Send,
  XCircle,
} from 'lucide-react';
import ConfirmModal from '../components/common/ConfirmModal';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import RecentActivityCard from '../components/dashboard/RecentActivityCard';
import RecentApplicationsTable from '../components/dashboard/RecentApplicationsTable';
import StatCard from '../components/dashboard/StatCard';
import StatusBreakdown from '../components/dashboard/StatusBreakdown';
import UpcomingInterviewsCard from '../components/dashboard/UpcomingInterviewsCard';
import { extractApiError } from '../services/api';
import {
  deleteApplication,
  fetchApplications,
  fetchApplicationStats,
} from '../services/jobService';
import {
  compareInterviewDatesAsc,
  isUpcomingInterviewDate,
} from '../utils/formatters';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const [statsRes, appsRes] = await Promise.all([
          fetchApplicationStats(),
          fetchApplications(),
        ]);

        if (!active) return;

        const upcoming = (appsRes.data || [])
          .filter((item) => isUpcomingInterviewDate(item.interviewDate))
          .sort((a, b) => compareInterviewDatesAsc(a.interviewDate, b.interviewDate))
          .slice(0, 4);

        setStats(statsRes.data);
        setUpcomingInterviews(upcoming);
        setError('');
      } catch (err) {
        if (active) {
          setError(
            extractApiError(err, 'Failed to fetch dashboard analytics from MongoDB.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError('');
    try {
      await deleteApplication(deleteTarget._id);
      setDeleteTarget(null);
      setLoading(true);
      setReloadKey((prev) => prev + 1);
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete job application.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const interviewStageCount = stats?.byStatus?.Interview || 0;
  const shortlistedAndAssessment =
    (stats?.byStatus?.Shortlisted || 0) + (stats?.byStatus?.Assessment || 0);

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={handleRetry} />}

      {loading ? (
        <LoadingSpinner label="Loading live dashboard data from MongoDB..." />
      ) : stats ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Applications"
              value={stats.total}
              subtitle={`${stats.interviewRate}% progression rate`}
              icon={Briefcase}
              accentClass="bg-violet-50 text-violet-600"
            />
            <StatCard
              title="Applied"
              value={stats.byStatus?.Applied || 0}
              subtitle="Initial submissions"
              icon={Send}
              accentClass="bg-purple-50 text-purple-600"
            />
            <StatCard
              title="Interviews"
              value={interviewStageCount}
              subtitle={`+${shortlistedAndAssessment} shortlisted / assessment`}
              icon={CalendarClock}
              accentClass="bg-amber-50 text-amber-600"
            />
            <StatCard
              title="Offers"
              value={stats.byStatus?.Offered || 0}
              subtitle="Offers received"
              icon={Award}
              accentClass="bg-emerald-50 text-emerald-600"
            />
            <StatCard
              title="Rejected"
              value={stats.byStatus?.Rejected || 0}
              subtitle="Closed applications"
              icon={XCircle}
              accentClass="bg-rose-50 text-rose-600"
            />
          </section>

          <RecentApplicationsTable
            applications={stats.recentApplications || []}
            onDeleteRequest={setDeleteTarget}
          />

          <UpcomingInterviewsCard interviews={upcomingInterviews} />

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <StatusBreakdown stats={stats} />
            </div>
            <div className="lg:col-span-5">
              <RecentActivityCard activities={stats.recentActivity || []} />
            </div>
          </div>
        </>
      ) : null}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete job application?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.jobRole}" at ${deleteTarget.companyName}?`
            : ''
        }
        isSubmitting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default DashboardPage;
