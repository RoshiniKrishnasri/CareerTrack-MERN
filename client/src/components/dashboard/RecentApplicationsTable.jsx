import {
  Building2,
  ExternalLink,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';

const RecentApplicationsTable = ({ applications = [], onDeleteRequest }) => (
  <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Latest applications persisted in your MongoDB database
        </p>
      </div>
      <Link
        to="/applications"
        className="text-xs font-semibold text-violet-600 transition hover:text-violet-700"
      >
        View all applications →
      </Link>
    </div>

    {applications.length === 0 ? (
      <div className="mt-5">
        <EmptyState
          title="No applications recorded yet"
          description="Create your first job application to populate this table and live dashboard statistics."
        />
      </div>
    ) : (
      <>
        <div className="mt-5 hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-violet-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pr-4">Company</th>
                <th className="px-4 py-3">Job Role</th>
                <th className="px-4 py-3">Application Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="py-3 pl-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-violet-50 text-sm">
              {applications.map((app) => (
                <tr key={app._id} className="transition hover:bg-violet-50/40">
                  <td className="py-3.5 pr-4 font-semibold text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <span className="truncate">{app.companyName}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    <Link
                      to={`/applications/${app._id}`}
                      className="font-medium hover:text-violet-700"
                    >
                      {app.jobRole}
                    </Link>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {formatDate(app.applicationDate)}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="py-3.5 pl-4">
                    <div className="flex items-center justify-end gap-1">
                      {app.jobLink && (
                        <a
                          href={app.jobLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open job link"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <Link
                        to={`/applications/${app._id}`}
                        title="View details"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <Link
                        to={`/applications/${app._id}/edit`}
                        title="Edit application"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      {onDeleteRequest && (
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(app)}
                          title="Delete application"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3 md:hidden">
          {applications.map((app) => (
            <div
              key={app._id}
              className="rounded-xl border border-violet-100 bg-violet-50/30 p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">{app.companyName}</p>
                  <Link
                    to={`/applications/${app._id}`}
                    className="mt-0.5 block text-sm font-semibold text-slate-900 hover:text-violet-700"
                  >
                    {app.jobRole}
                  </Link>
                </div>
                <StatusBadge status={app.status} />
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-violet-100 pt-3">
                <span className="text-xs text-slate-500">
                  {formatDate(app.applicationDate)}
                </span>
                <div className="flex items-center gap-1">
                  <Link
                    to={`/applications/${app._id}`}
                    aria-label={`View ${app.jobRole}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-violet-700"
                  >
                    <Eye className="h-4 w-4" />
                  </Link>
                  <Link
                    to={`/applications/${app._id}/edit`}
                    aria-label={`Edit ${app.jobRole}`}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-violet-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  {onDeleteRequest && (
                    <button
                      type="button"
                      onClick={() => onDeleteRequest(app)}
                      aria-label={`Delete ${app.jobRole}`}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </>
    )}
  </section>
);

export default RecentApplicationsTable;
