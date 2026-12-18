import { Briefcase, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const EmptyState = ({
  title = 'No job applications found',
  description = 'Start tracking your job search by adding your first application.',
  actionLabel = 'Add Application',
  actionTo = '/applications/new',
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-violet-200 bg-white px-6 py-14 text-center shadow-xs">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
      <Briefcase className="h-6 w-6" />
    </div>
    <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
    {onAction ? (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
      >
        <Plus className="h-4 w-4" />
        {actionLabel}
      </button>
    ) : actionTo ? (
      <Link
        to={actionTo}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
      >
        <Plus className="h-4 w-4" />
        {actionLabel}
      </Link>
    ) : null}
  </div>
);

export default EmptyState;
