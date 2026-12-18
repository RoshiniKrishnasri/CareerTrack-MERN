import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ErrorBanner from '../components/common/ErrorBanner';
import LoadingSpinner from '../components/common/LoadingSpinner';
import JobForm from '../components/jobs/JobForm';
import { extractApiError } from '../services/api';
import { fetchApplicationById, updateApplication } from '../services/jobService';

const EditApplicationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadRecord = async () => {
      try {
        const response = await fetchApplicationById(id);
        if (active) {
          setApplication(response.data);
          setLoadError('');
        }
      } catch (err) {
        if (active) {
          setLoadError(extractApiError(err, 'Failed to fetch application record.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRecord();
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setLoadError('');
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await updateApplication(id, payload);
      navigate(`/applications/${id}`);
    } catch (err) {
      setSubmitError(extractApiError(err, 'Failed to update job application.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/applications/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Details
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Edit Job Application
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update status, notes, or contact details in MongoDB.
        </p>
      </div>

      {loadError && <ErrorBanner message={loadError} onRetry={handleRetry} />}

      {loading ? (
        <LoadingSpinner label="Loading application..." />
      ) : application ? (
        <JobForm
          initialData={application}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/applications/${id}`)}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
          serverError={submitError}
        />
      ) : null}
    </div>
  );
};

export default EditApplicationPage;
