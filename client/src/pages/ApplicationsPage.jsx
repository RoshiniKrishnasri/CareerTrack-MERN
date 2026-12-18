import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Plus, RefreshCw, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ApplicationFormModal from '../components/jobs/ApplicationFormModal';
import JobCard from '../components/jobs/JobCard';
import JobFilters from '../components/jobs/JobFilters';
import { extractApiError } from '../services/api';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  patchApplicationStatus,
  updateApplication,
} from '../services/jobService';

const DEFAULT_SORT = 'applied_desc';

const BASE_FILTERS = {
  status: 'All',
  employmentType: 'All',
  sort: DEFAULT_SORT,
};

const ApplicationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';

  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState(BASE_FILTERS);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const [updatingId, setUpdatingId] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasLoadedOnceRef = useRef(false);
  const requestSeqRef = useRef(0);

  const activeFilters = useMemo(
    () => ({ ...filters, search }),
    [filters, search]
  );

  const loadApplications = useCallback(async (queryFilters) => {
    const requestId = ++requestSeqRef.current;

    if (hasLoadedOnceRef.current) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    try {
      const response = await fetchApplications(queryFilters);
      if (requestId !== requestSeqRef.current) return;
      setApplications(response.data || []);
      hasLoadedOnceRef.current = true;
    } catch (err) {
      if (requestId !== requestSeqRef.current) return;
      setError(extractApiError(err, 'Failed to fetch applications from MongoDB.'));
    } finally {
      if (requestId === requestSeqRef.current) {
        setLoading(false);
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadApplications(activeFilters);
    }, 200);

    return () => clearTimeout(timer);
  }, [activeFilters, loadApplications]);

  const handleFilterChange = (field, value) => {
    if (field === 'search') {
      if (value) {
        setSearchParams({ search: value }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
      return;
    }

    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(BASE_FILTERS);
    setSearchParams({}, { replace: true });
  };

  const openCreateModal = () => {
    setEditingTarget(null);
    setModalError('');
    setFormModalOpen(true);
  };

  const openEditModal = (application) => {
    setEditingTarget(application);
    setModalError('');
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    if (isSaving) return;
    setFormModalOpen(false);
    setEditingTarget(null);
    setModalError('');
  };

  const handleFormSubmit = async (payload) => {
    setIsSaving(true);
    setModalError('');
    setFeedback('');

    try {
      if (editingTarget?._id) {
        await updateApplication(editingTarget._id, payload);
        setFeedback(`Updated "${payload.jobRole}" at ${payload.companyName}.`);
      } else {
        await createApplication(payload);
        setFeedback(`Added "${payload.jobRole}" at ${payload.companyName}.`);
      }

      setFormModalOpen(false);
      setEditingTarget(null);
      await loadApplications(activeFilters);
    } catch (err) {
      setModalError(
        extractApiError(
          err,
          editingTarget?._id
            ? 'Failed to update job application.'
            : 'Failed to create job application.'
        )
      );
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
      await loadApplications(activeFilters);
    } catch (err) {
      setError(extractApiError(err, 'Failed to update application status.'));
    } finally {
      setUpdatingId('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const removedLabel = `"${deleteTarget.jobRole}" at ${deleteTarget.companyName}`;
    setIsDeleting(true);
    setError('');
    setFeedback('');

    try {
      await deleteApplication(deleteTarget._id);
      setDeleteTarget(null);
      setFeedback(`Deleted ${removedLabel}.`);
      await loadApplications(activeFilters);
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete job application.'));
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    Boolean(activeFilters.search) ||
    activeFilters.status !== 'All' ||
    activeFilters.employmentType !== 'All';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium text-slate-600">
            {loading
              ? 'Loading applications from MongoDB...'
              : `${applications.length} ${applications.length === 1 ? 'application' : 'applications'} found`}
          </p>
          {isRefreshing && !loading && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-700">
              <Loader2 className="h-3 w-3 animate-spin" />
              Refreshing...
            </span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadApplications(activeFilters)}
            disabled={loading || isRefreshing}
            title="Refresh list from MongoDB"
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-violet-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </button>
        </div>
      </div>

      <JobFilters
        filters={activeFilters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        defaultSort={DEFAULT_SORT}
      />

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

      {error && (
        <ErrorBanner message={error} onRetry={() => loadApplications(activeFilters)} />
      )}

      {loading ? (
        <LoadingSpinner label="Fetching job applications from MongoDB..." />
      ) : applications.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {applications.map((application) => (
            <JobCard
              key={application._id}
              application={application}
              onStatusChange={handleStatusChange}
              onEditRequest={openEditModal}
              onDeleteRequest={setDeleteTarget}
              isUpdatingStatus={updatingId === application._id}
            />
          ))}
        </div>
      ) : hasActiveFilters ? (
        <EmptyState
          title="No applications match your filters"
          description="Try adjusting your search query, status filter, or employment type filter."
          actionLabel="Clear Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <EmptyState
          title="No job applications yet"
          description="Click Add Application to save your first opportunity directly to MongoDB."
          actionLabel="Add Application"
          onAction={openCreateModal}
        />
      )}

      <ApplicationFormModal
        open={formModalOpen}
        initialData={editingTarget}
        isSubmitting={isSaving}
        serverError={modalError}
        onSubmit={handleFormSubmit}
        onClose={closeFormModal}
      />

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

export default ApplicationsPage;
