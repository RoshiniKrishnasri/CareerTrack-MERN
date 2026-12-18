import { useEffect, useState } from 'react';
import { CalendarClock, Save, X } from 'lucide-react';
import { APPLICATION_STATUSES } from '../../constants/applicationOptions';
import { toDateInputValue } from '../../utils/formatters';
import { isValidDateInput, isValidHttpUrl } from '../../utils/validation';
import ErrorBanner from '../common/ErrorBanner';

const getInputClass = (hasError) =>
  `w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:ring-2 ${
    hasError
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
      : 'border-violet-200 focus:border-violet-500 focus:ring-violet-100'
  }`;

const InterviewFormBody = ({
  application,
  availableApplications,
  isScheduleMode,
  isSubmitting,
  serverError,
  onSubmit,
  onClose,
}) => {
  const defaultApp = application || availableApplications[0] || null;

  const [selectedId, setSelectedId] = useState(defaultApp?._id || '');
  const [interviewDate, setInterviewDate] = useState(
    toDateInputValue(defaultApp?.interviewDate) || ''
  );
  const [status, setStatus] = useState(
    application?.status || (isScheduleMode ? 'Interview' : 'Applied')
  );
  const [location, setLocation] = useState(defaultApp?.location || '');
  const [jobLink, setJobLink] = useState(defaultApp?.jobLink || '');
  const [notes, setNotes] = useState(defaultApp?.notes || '');
  const [fieldErrors, setFieldErrors] = useState({});
  const [validationError, setValidationError] = useState('');

  const handleApplicationChange = (nextId) => {
    setSelectedId(nextId);
    const match = availableApplications.find((item) => item._id === nextId);
    if (match) {
      setInterviewDate(toDateInputValue(match.interviewDate) || '');
      setStatus(match.status === 'Applied' ? 'Interview' : match.status);
      setLocation(match.location || '');
      setJobLink(match.jobLink || '');
      setNotes(match.notes || '');
    }
    setFieldErrors({});
    setValidationError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};

    if (!selectedId) {
      errors.selectedId = 'Please select an application.';
    }

    if (isScheduleMode && !interviewDate) {
      errors.interviewDate = 'Please select an interview date to schedule.';
    } else if (interviewDate && !isValidDateInput(interviewDate)) {
      errors.interviewDate = 'Please provide a valid interview date.';
    }

    if (!APPLICATION_STATUSES.includes(status)) {
      errors.status = 'Please select a valid application status.';
    }

    const trimmedLink = jobLink.trim();
    if (trimmedLink && !isValidHttpUrl(trimmedLink)) {
      errors.jobLink = 'Job link must start with http:// or https://.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setValidationError(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setValidationError('');

    onSubmit(selectedId, {
      interviewDate: interviewDate || null,
      status,
      location: location.trim(),
      jobLink: trimmedLink,
      notes: notes.trim(),
    });
  };

  const activeApp =
    application || availableApplications.find((item) => item._id === selectedId);

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-5">
      <ErrorBanner message={validationError || serverError} />

      {isScheduleMode ? (
        <div>
          <label
            htmlFor="interview-app-select"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Select Application <span className="text-rose-500">*</span>
          </label>
          <select
            id="interview-app-select"
            value={selectedId}
            onChange={(e) => handleApplicationChange(e.target.value)}
            className={getInputClass(Boolean(fieldErrors.selectedId))}
          >
            {availableApplications.map((item) => (
              <option key={item._id} value={item._id}>
                {item.companyName} — {item.jobRole} ({item.status})
              </option>
            ))}
          </select>
          {fieldErrors.selectedId && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.selectedId}
            </p>
          )}
        </div>
      ) : (
        activeApp && (
          <div className="rounded-xl border border-violet-100 bg-violet-50/40 px-4 py-3">
            <p className="text-xs font-medium text-violet-700">{activeApp.companyName}</p>
            <p className="text-sm font-semibold text-slate-900">{activeApp.jobRole}</p>
          </div>
        )
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="interviewDate"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Interview Date {isScheduleMode && <span className="text-rose-500">*</span>}
          </label>
          <input
            id="interviewDate"
            type="date"
            value={interviewDate}
            onChange={(e) => {
              setInterviewDate(e.target.value);
              setFieldErrors((prev) => ({ ...prev, interviewDate: undefined }));
              setValidationError('');
            }}
            className={getInputClass(Boolean(fieldErrors.interviewDate))}
          />
          {!isScheduleMode && interviewDate && (
            <button
              type="button"
              onClick={() => setInterviewDate('')}
              className="mt-1 text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              Clear interview date
            </button>
          )}
          {fieldErrors.interviewDate && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.interviewDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="interviewStatus"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Application Status
          </label>
          <select
            id="interviewStatus"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={getInputClass(Boolean(fieldErrors.status))}
          >
            {APPLICATION_STATUSES.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="interviewLocation"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Location / Mode
          </label>
          <input
            id="interviewLocation"
            type="text"
            maxLength={120}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Remote (Video Call) or Bengaluru"
            className={getInputClass(false)}
          />
        </div>

        <div>
          <label
            htmlFor="interviewJobLink"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Job / Meeting Reference URL
          </label>
          <input
            id="interviewJobLink"
            type="url"
            maxLength={500}
            value={jobLink}
            onChange={(e) => {
              setJobLink(e.target.value);
              setFieldErrors((prev) => ({ ...prev, jobLink: undefined }));
              setValidationError('');
            }}
            placeholder="https://..."
            className={getInputClass(Boolean(fieldErrors.jobLink))}
          />
          {fieldErrors.jobLink && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.jobLink}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="interviewNotes"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Interview Preparation & Round Notes
          </label>
          <textarea
            id="interviewNotes"
            rows={4}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Round details, topics to revise, interviewer names, or follow-up notes..."
            className={getInputClass(false)}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-violet-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-violet-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isSubmitting
            ? 'Saving...'
            : isScheduleMode
              ? 'Save Interview Schedule'
              : 'Update Interview Details'}
        </button>
      </div>
    </form>
  );
};

const InterviewModal = ({
  open,
  application = null,
  availableApplications = [],
  isSubmitting = false,
  serverError = '',
  onSubmit,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSubmitting, onClose]);

  if (!open) return null;

  const isScheduleMode = !application;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-modal-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-violet-100 bg-violet-50/40 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="interview-modal-title"
                className="text-base font-bold tracking-tight text-slate-900"
              >
                {isScheduleMode ? 'Schedule Interview' : 'Update Interview Details'}
              </h2>
              <p className="text-xs text-slate-500">
                Updates persist directly to your MongoDB Application document
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close interview dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-100 hover:text-violet-700 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5">
          <InterviewFormBody
            key={application?._id || `schedule-${availableApplications[0]?._id || 'none'}`}
            application={application}
            availableApplications={availableApplications}
            isScheduleMode={isScheduleMode}
            isSubmitting={isSubmitting}
            serverError={serverError}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
};

export default InterviewModal;
