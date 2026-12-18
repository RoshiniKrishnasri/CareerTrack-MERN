import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import JobForm from '../components/jobs/JobForm';
import { extractApiError } from '../services/api';
import { createApplication } from '../services/jobService';

const AddApplicationPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      const response = await createApplication(payload);
      navigate(`/applications/${response.data._id}`);
    } catch (err) {
      setServerError(extractApiError(err, 'Failed to save application to MongoDB.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Log New Job Application
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Save role details, tracking status, and follow-up dates directly to MongoDB Atlas.
        </p>
      </div>

      <JobForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
        submitLabel="Create Application"
        isSubmitting={isSubmitting}
        serverError={serverError}
      />
    </div>
  );
};

export default AddApplicationPage;
