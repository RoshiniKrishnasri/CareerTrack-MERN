import { useState } from 'react';
import { Save } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../../constants/applicationOptions';
import { formatEmploymentType, toDateInputValue } from '../../utils/formatters';
import { validateApplicationForm } from '../../utils/validation';
import ErrorBanner from '../common/ErrorBanner';

const buildInitialValues = (initialData) => ({
  companyName: initialData?.companyName || '',
  jobRole: initialData?.jobRole || '',
  jobDescription: initialData?.jobDescription || '',
  location: initialData?.location || '',
  employmentType: initialData?.employmentType || 'internship',
  salary:
    initialData?.salary !== null && initialData?.salary !== undefined
      ? String(initialData.salary)
      : '',
  applicationDate:
    toDateInputValue(initialData?.applicationDate) || toDateInputValue(new Date()),
  status: initialData?.status || 'Applied',
  interviewDate: toDateInputValue(initialData?.interviewDate) || '',
  jobLink: initialData?.jobLink || '',
  notes: initialData?.notes || '',
});

const getInputClass = (hasError) =>
  `w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:ring-2 ${
    hasError
      ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
      : 'border-violet-200 focus:border-violet-500 focus:ring-violet-100'
  }`;

const JobForm = ({
  initialData,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  isSubmitting = false,
  serverError = '',
  embedded = false,
}) => {
  const [form, setForm] = useState(() => buildInitialValues(initialData));
  const [fieldErrors, setFieldErrors] = useState({});
  const [summaryError, setSummaryError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (summaryError) setSummaryError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const errors = validateApplicationForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSummaryError(Object.values(errors)[0]);
      return;
    }

    setFieldErrors({});
    setSummaryError('');

    onSubmit({
      companyName: form.companyName.trim(),
      jobRole: form.jobRole.trim(),
      jobDescription: form.jobDescription.trim(),
      location: form.location.trim(),
      employmentType: form.employmentType,
      salary: form.salary === '' ? null : Number(form.salary),
      applicationDate: form.applicationDate,
      status: form.status,
      interviewDate: form.interviewDate || null,
      jobLink: form.jobLink.trim(),
      notes: form.notes.trim(),
    });
  };

  const containerClass = embedded
    ? 'space-y-6'
    : 'space-y-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-xs';

  return (
    <form noValidate onSubmit={handleSubmit} className={containerClass}>
      <ErrorBanner message={summaryError || serverError} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="companyName"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Company Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            required
            maxLength={120}
            value={form.companyName}
            onChange={handleChange}
            placeholder="e.g., Stripe"
            className={getInputClass(Boolean(fieldErrors.companyName))}
          />
          {fieldErrors.companyName && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.companyName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="jobRole" className="mb-1.5 block text-sm font-medium text-slate-700">
            Job Role <span className="text-rose-500">*</span>
          </label>
          <input
            id="jobRole"
            name="jobRole"
            type="text"
            required
            maxLength={120}
            value={form.jobRole}
            onChange={handleChange}
            placeholder="e.g., Software Developer Intern"
            className={getInputClass(Boolean(fieldErrors.jobRole))}
          />
          {fieldErrors.jobRole && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.jobRole}</p>
          )}
        </div>

        <div>
          <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700">
            Application Status
          </label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className={getInputClass(Boolean(fieldErrors.status))}
          >
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          {fieldErrors.status && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.status}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="employmentType"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Employment Type
          </label>
          <select
            id="employmentType"
            name="employmentType"
            value={form.employmentType}
            onChange={handleChange}
            className={getInputClass(Boolean(fieldErrors.employmentType))}
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {formatEmploymentType(type)}
              </option>
            ))}
          </select>
          {fieldErrors.employmentType && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.employmentType}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="location" className="mb-1.5 block text-sm font-medium text-slate-700">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            maxLength={120}
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., Bengaluru, India or Remote"
            className={getInputClass(Boolean(fieldErrors.location))}
          />
          {fieldErrors.location && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.location}</p>
          )}
        </div>

        <div>
          <label htmlFor="salary" className="mb-1.5 block text-sm font-medium text-slate-700">
            Salary (Annual / Numeric)
          </label>
          <input
            id="salary"
            name="salary"
            type="number"
            min="0"
            step="1"
            value={form.salary}
            onChange={handleChange}
            placeholder="e.g., 95000"
            className={getInputClass(Boolean(fieldErrors.salary))}
          />
          {fieldErrors.salary && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.salary}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="applicationDate"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Application Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="applicationDate"
            name="applicationDate"
            type="date"
            required
            value={form.applicationDate}
            onChange={handleChange}
            className={getInputClass(Boolean(fieldErrors.applicationDate))}
          />
          {fieldErrors.applicationDate && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.applicationDate}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="interviewDate"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Interview Date
          </label>
          <input
            id="interviewDate"
            name="interviewDate"
            type="date"
            value={form.interviewDate}
            onChange={handleChange}
            className={getInputClass(Boolean(fieldErrors.interviewDate))}
          />
          {fieldErrors.interviewDate && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.interviewDate}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="jobLink" className="mb-1.5 block text-sm font-medium text-slate-700">
            Job Link (URL)
          </label>
          <input
            id="jobLink"
            name="jobLink"
            type="url"
            maxLength={500}
            value={form.jobLink}
            onChange={handleChange}
            placeholder="https://careers.example.com/jobs/123"
            className={getInputClass(Boolean(fieldErrors.jobLink))}
          />
          {fieldErrors.jobLink && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.jobLink}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="jobDescription"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Job Description
          </label>
          <textarea
            id="jobDescription"
            name="jobDescription"
            rows={3}
            maxLength={5000}
            value={form.jobDescription}
            onChange={handleChange}
            placeholder="Paste key responsibilities, tech stack, or job summary..."
            className={getInputClass(Boolean(fieldErrors.jobDescription))}
          />
          {fieldErrors.jobDescription && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {fieldErrors.jobDescription}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-700">
            Notes
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={2000}
            value={form.notes}
            onChange={handleChange}
            placeholder="Record interview rounds, prep notes, or follow-up items..."
            className={getInputClass(Boolean(fieldErrors.notes))}
          />
          {fieldErrors.notes && (
            <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.notes}</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-violet-100 pt-5">
        <button
          type="button"
          onClick={onCancel}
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
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default JobForm;
