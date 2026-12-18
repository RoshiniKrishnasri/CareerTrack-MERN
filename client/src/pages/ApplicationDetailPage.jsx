import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmModal from '../components/common/ConfirmModal';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import { APPLICATION_STATUSES } from '../constants/applicationOptions';
import { extractApiError } from '../services/api';
import {
  deleteApplication,
  fetchApplicationById,
  patchApplicationStatus,
} from '../services/jobService';
import {
  formatDate,
  formatEmploymentType,
  formatSalary,
} from '../utils/formatters';

const ApplicationDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadDetail = async () => {
      try {
        const response = await fetchApplicationById(id);
        if (active) {
          setApplication(response.data);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(extractApiError(err, 'Failed to load application details.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDetail();
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError('');
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleStatusChange = async (nextStatus) => {
    setUpdatingStatus(true);
    setError('');
    try {
      const response = await patchApplicationStatus(id, nextStatus);
      setApplication(response.data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to update status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError('');
    try {
      await deleteApplication(id);
      navigate('/applications');
    } catch (err) {
      setError(extractApiError(err, 'Failed to delete application.'));
      setIsDeleting(false);
      setConfirmOpen(false);
    }
  };

  const formattedSalary = application ? formatSalary(application.salary) : '';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Applications
      </Link>

      {error && <ErrorBanner message={error} onRetry={handleRetry} />}

      {loading ? (
        <LoadingSpinner label="Loading application record..." />
      ) : application ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-xs">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                  <Building2 className="h-4 w-4 text-violet-500" />
                  <span>{application.companyName}</span>
                </div>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {application.jobRole}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <StatusBadge status={application.status} />
                  <span className="rounded-md bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700">
                    {formatEmploymentType(application.employmentType)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Change application status"
                  value={application.status}
                  disabled={updatingStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <Link
                  to={`/applications/${application._id}/edit`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </Link>

                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Location</p>
                  <p className="text-sm font-medium text-slate-900">
                    {application.location || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <DollarSign className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Salary</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formattedSalary || 'Not specified'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Application Date</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(application.applicationDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Interview Date</p>
                  <p className="text-sm font-medium text-slate-900">
                    {formatDate(application.interviewDate)}
                  </p>
                </div>
              </div>
            </div>

            {application.jobLink && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <a
                  href={application.jobLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Original Job Posting
                </a>
              </div>
            )}
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-xs">
              <h2 className="text-base font-semibold text-slate-900">Job Description</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {application.jobDescription || 'No job description saved.'}
              </p>
            </section>

            <section className="flex flex-col justify-between rounded-2xl border border-violet-100 bg-white p-6 shadow-xs">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Notes</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                  {application.notes ||
                    'No notes added yet. Click Edit to record preparation details or interview feedback.'}
                </p>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-400">
                <p>Created: {formatDate(application.createdAt)}</p>
                <p className="mt-1">Last updated: {formatDate(application.updatedAt)}</p>
              </div>
            </section>
          </div>
        </div>
      ) : null}

      <ConfirmModal
        open={confirmOpen}
        title="Delete job application?"
        message={
          application
            ? `Permanently delete "${application.jobRole}" at ${application.companyName}?`
            : ''
        }
        isSubmitting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setConfirmOpen(false)}
      />
    </div>
  );
};

export default ApplicationDetailPage;
