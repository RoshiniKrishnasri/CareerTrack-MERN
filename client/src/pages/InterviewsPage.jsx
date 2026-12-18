import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  History,
  Loader2,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import InterviewCard from '../components/interviews/InterviewCard';
import InterviewModal from '../components/interviews/InterviewModal';
import { extractApiError } from '../services/api';
import {
  fetchApplications,
  patchApplicationStatus,
  updateApplication,
} from '../services/jobService';
import {
  compareInterviewDatesAsc,
  getLocalDateOffsetString,
  getLocalTodayDateString,
  isUpcomingInterviewDate,
  toDateInputValue,
} from '../utils/formatters';

const InterviewsPage = () => {
  const [applications, setApplications] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [dateWindow] = useState(() => ({
    today: getLocalTodayDateString(),
    nextWeek: getLocalDateOffsetString(7),
  }));

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const hasLoadedOnceRef = useRef(false);

  const loadApplications = useCallback(async () => {
    if (hasLoadedOnceRef.current) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const response = await fetchApplications({ sort: 'applied_desc' });
      setApplications(response.data || []);
      hasLoadedOnceRef.current = true;
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch interview schedule from MongoDB.'));
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const runInitialLoad = async () => {
      try {
        const response = await fetchApplications({ sort: 'applied_desc' });
        if (!active) return;
        setApplications(response.data || []);
        hasLoadedOnceRef.current = true;
        setError('');
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to fetch interview schedule from MongoDB.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    runInitialLoad();
    return () => {
      active = false;
    };
  }, []);

  const { upcomingInterviews, pastInterviews, thisWeekCount, schedulableApps } =
    useMemo(() => {
      const { today, nextWeek } = dateWindow;

      const upcoming = [];
      const past = [];
      const unscheduled = [];
      const scheduled = [];

      for (const app of applications) {
        if (app.interviewDate) {
          if (isUpcomingInterviewDate(app.interviewDate, today)) {
            upcoming.push(app);
          } else {
            past.push(app);
          }
          scheduled.push(app);
        } else {
          unscheduled.push(app);
        }
      }

      upcoming.sort((a, b) => {
        const cmp = compareInterviewDatesAsc(a.interviewDate, b.interviewDate);
        return cmp !== 0 ? cmp : a.companyName.localeCompare(b.companyName);
      });

      past.sort((a, b) => {
        const cmp = compareInterviewDatesAsc(b.interviewDate, a.interviewDate);
        return cmp !== 0 ? cmp : a.companyName.localeCompare(b.companyName);
      });

      const weekCount = upcoming.filter((item) => {
        const d = toDateInputValue(item.interviewDate);
        return d >= today && d <= nextWeek;
      }).length;

      return {
        upcomingInterviews: upcoming,
        pastInterviews: past,
        thisWeekCount: weekCount,
        schedulableApps: [...unscheduled, ...scheduled],
      };
    }, [applications, dateWindow]);

  const openScheduleModal = () => {
    setEditingTarget(null);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (application) => {
    setEditingTarget(application);
    setModalError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;
    setModalOpen(false);
    setEditingTarget(null);
    setModalError('');
  };

  const handleSaveInterview = async (id, payload) => {
    setIsSaving(true);
    setModalError('');
    setFeedback('');

    try {
      const response = await updateApplication(id, payload);
      const updated = response.data;
      setModalOpen(false);
      setEditingTarget(null);
      setFeedback(
        updated.interviewDate
          ? `Updated interview details for ${updated.jobRole} at ${updated.companyName}.`
          : `Cleared interview date for ${updated.jobRole} at ${updated.companyName}.`
      );
      await loadApplications();
    } catch (err) {
      setModalError(extractApiError(err, 'Failed to update interview details.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    setError('');
    setFeedback('');
    try {
      await patchApplicationStatus(id, nextStatus);
      setFeedback(`Application status updated to ${nextStatus}.`);
      await loadApplications();
    } catch (err) {
      setError(extractApiError(err, 'Failed to update status.'));
    } finally {
      setUpdatingId('');
    }
  };

  const displayedList =
    activeTab === 'upcoming' ? upcomingInterviews : pastInterviews;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Upcoming Interviews
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? '—' : upcomingInterviews.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sorted in chronological order</p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Next 7 Days
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? '—' : thisWeekCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Immediate preparation window</p>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Past Interviews
            </p>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <History className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? '—' : pastInterviews.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Completed interview dates</p>
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('upcoming')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'upcoming'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'bg-violet-50/70 text-slate-600 hover:bg-violet-100 hover:text-violet-800'
            }`}
          >
            Upcoming ({upcomingInterviews.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('past')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'past'
                ? 'bg-violet-600 text-white shadow-xs'
                : 'bg-violet-50/70 text-slate-600 hover:bg-violet-100 hover:text-violet-800'
            }`}
          >
            Past ({pastInterviews.length})
          </button>
          {isRefreshing && !loading && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-medium text-violet-700">
              <Loader2 className="h-3 w-3 animate-spin" />
              Refreshing...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadApplications}
            disabled={loading || isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-violet-50 disabled:opacity-60 sm:text-sm"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {schedulableApps.length > 0 && (
            <button
              type="button"
              onClick={openScheduleModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Schedule Interview
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 text-emerald-700 transition hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && <ErrorBanner message={error} onRetry={loadApplications} />}

      {loading ? (
        <LoadingSpinner label="Loading interview schedule from MongoDB..." />
      ) : displayedList.length === 0 ? (
        activeTab === 'upcoming' ? (
          schedulableApps.length > 0 ? (
            <EmptyState
              title="No upcoming interviews scheduled"
              description="Schedule an interview date on one of your existing applications to track it here in chronological order."
              actionLabel="Schedule Interview"
              onAction={openScheduleModal}
            />
          ) : (
            <EmptyState
              title="No upcoming interviews scheduled"
              description="Add a job application with an upcoming interview date to manage your interview timeline here."
              actionLabel="Add Application"
              actionTo="/applications/new"
            />
          )
        ) : (
          <EmptyState
            title="No past interviews found"
            description="Completed interviews whose scheduled date has passed will appear here for reference."
            actionLabel="View Upcoming"
            onAction={() => setActiveTab('upcoming')}
          />
        )
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {displayedList.map((item) => (
            <InterviewCard
              key={item._id}
              application={item}
              onEditInterview={openEditModal}
              onStatusChange={handleStatusChange}
              isUpdatingStatus={updatingId === item._id}
            />
          ))}
        </div>
      )}

      <InterviewModal
        open={modalOpen}
        application={editingTarget}
        availableApplications={schedulableApps}
        isSubmitting={isSaving}
        serverError={modalError}
        onSubmit={handleSaveInterview}
        onClose={closeModal}
      />
    </div>
  );
};

export default InterviewsPage;
