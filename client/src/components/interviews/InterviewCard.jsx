import {
  Building2,
  Calendar,
  CalendarClock,
  ExternalLink,
  FileText,
  MapPin,
  Pencil,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES } from '../../constants/applicationOptions';
import {
  formatDate,
  formatEmploymentType,
  getInterviewCountdown,
} from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const InterviewCard = ({
  application,
  onEditInterview,
  onStatusChange,
  isUpdatingStatus = false,
}) => {
  const countdown = getInterviewCountdown(application.interviewDate);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-xs transition hover:border-violet-200 hover:shadow-sm">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-violet-500" />
              <span className="truncate">{application.companyName}</span>
            </div>
            <Link
              to={`/applications/${application._id}`}
              className="mt-1 block truncate text-base font-semibold text-slate-900 hover:text-violet-700"
            >
              {application.jobRole}
            </Link>
          </div>
          <StatusBadge status={application.status} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-100 bg-violet-50/50 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
            <CalendarClock className="h-4 w-4 shrink-0 text-violet-600" />
            <span>{formatDate(application.interviewDate)}</span>
          </div>
          {countdown && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${countdown.tone}`}
            >
              {countdown.label}
            </span>
          )}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2 text-xs">
          <span className="rounded-md bg-violet-50 px-2.5 py-0.5 font-medium text-violet-700">
            {formatEmploymentType(application.employmentType)}
          </span>
          {application.location && (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
              <MapPin className="h-3 w-3 text-slate-400" />
              {application.location}
            </span>
          )}
        </div>

        {application.notes && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <p className="line-clamp-2 leading-relaxed">{application.notes}</p>
          </div>
        )}

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>Applied {formatDate(application.applicationDate)}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-violet-50 pt-4">
        <select
          aria-label={`Update status for ${application.companyName}`}
          value={application.status}
          disabled={isUpdatingStatus}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          className="rounded-lg border border-violet-100 bg-violet-50/40 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:opacity-60"
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5">
          {application.jobLink && (
            <a
              href={application.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              title="Open job posting"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            onClick={() => onEditInterview(application)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-violet-700"
          >
            <Pencil className="h-3.5 w-3.5" />
            Update Interview
          </button>
        </div>
      </div>
    </article>
  );
};

export default InterviewCard;
