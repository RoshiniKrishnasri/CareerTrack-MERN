import { RotateCcw, Search } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../../constants/applicationOptions';
import { formatEmploymentType } from '../../utils/formatters';

const JobFilters = ({
  filters,
  onChange,
  onReset,
  defaultSort = 'applied_desc',
}) => {
  const hasActiveFilters =
    filters.search ||
    filters.status !== 'All' ||
    filters.employmentType !== 'All' ||
    filters.sort !== defaultSort;

  return (
    <div className="space-y-3 rounded-2xl border border-violet-100 bg-white p-4 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...APPLICATION_STATUSES].map((status) => {
          const active = filters.status === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => onChange('status', status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'bg-violet-50/70 text-slate-600 hover:bg-violet-100 hover:text-violet-800'
              }`}
            >
              {status}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            aria-label="Search by company or job role"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search by company name or job role..."
            className="w-full rounded-xl border border-violet-100 bg-violet-50/30 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
          />
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter by employment type"
            value={filters.employmentType}
            onChange={(e) => onChange('employmentType', e.target.value)}
            className="w-full rounded-xl border border-violet-100 bg-violet-50/30 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
          >
            <option value="All">All Employment Types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {formatEmploymentType(type)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 md:col-span-3">
          <select
            aria-label="Sort by application date"
            value={filters.sort}
            onChange={(e) => onChange('sort', e.target.value)}
            className="w-full rounded-xl border border-violet-100 bg-violet-50/30 px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
          >
            <option value="applied_desc">Application Date (Newest)</option>
            <option value="applied_asc">Application Date (Oldest)</option>
            <option value="newest">Recently Added</option>
            <option value="oldest">Oldest Added</option>
            <option value="company_asc">Company (A–Z)</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              title="Reset filters"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-violet-200 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobFilters;
