import {
  Building2,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { APPLICATION_STATUSES } from '../../constants/applicationOptions';
import {
  formatDate,
  formatEmploymentType,
  formatSalary,
} from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const JobCard = ({
  application,
  onStatusChange,
  onEditRequest,
  onDeleteRequest,
  isUpdatingStatus = false,
}) => {
  const formattedSalary = formatSalary(application.salary);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-xs transition hover:border-violet-200 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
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

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-violet-700">
          <span className="rounded-md bg-violet-50 px-2 py-0.5 font-medium">
            {formatEmploymentType(application.employmentType)}
          </span>
        </div>

        <div className="mt-4 space-y-1.5 text-xs text-slate-500">
          {application.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{application.location}</span>
            </div>
          )}
          {formattedSalary && (
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{formattedSalary}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>Applied {formatDate(application.applicationDate)}</span>
          </div>
          {application.interviewDate && (
            <div className="flex items-center gap-1.5 text-amber-700">
              <Clock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span>Interview {formatDate(application.interviewDate)}</span>
            </div>
          )}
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

        <div className="flex items-center gap-1">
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
          <Link
            to={`/applications/${application._id}`}
            title="View details"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
          >
            <Eye className="h-4 w-4" />
          </Link>
          {onEditRequest ? (
            <button
              type="button"
              onClick={() => onEditRequest(application)}
              title="Edit application"
              aria-label={`Edit ${application.jobRole} at ${application.companyName}`}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            >
              <Pencil className="h-4 w-4" />
            </button>
          ) : (
            <Link
              to={`/applications/${application._id}/edit`}
              title="Edit application"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
            >
              <Pencil className="h-4 w-4" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => onDeleteRequest(application)}
            title="Delete application"
            aria-label={`Delete ${application.jobRole} at ${application.companyName}`}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
};

export default JobCard;
