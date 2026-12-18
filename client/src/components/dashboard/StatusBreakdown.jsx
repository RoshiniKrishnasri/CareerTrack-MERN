import {
  APPLICATION_STATUSES,
  STATUS_STYLES,
} from '../../constants/applicationOptions';

const StatusBreakdown = ({ stats }) => {
  const total = stats?.total || 0;
  const byStatus = stats?.byStatus || {};

  return (
    <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Application Status Overview
          </h2>
        </div>
        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">
          {total} Total
        </span>
      </div>

      <div className="mt-5 space-y-4">
        {APPLICATION_STATUSES.map((status) => {
          const count = byStatus[status] || 0;
          const percent = total > 0 ? Math.round((count / total) * 100) : 0;
          const style = STATUS_STYLES[status];

          return (
            <div key={status}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                  <span className="font-medium text-slate-700">{status}</span>
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {count} ({percent}%)
                </span>
              </div>
              <div className="status-track h-2.5 w-full overflow-hidden rounded-full bg-violet-50">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default StatusBreakdown;
