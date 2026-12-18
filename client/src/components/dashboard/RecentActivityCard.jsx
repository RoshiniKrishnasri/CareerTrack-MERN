import { CalendarClock, Clock, FilePlus2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const describeActivity = (item) => {
  const createdMs = item.createdAt ? new Date(item.createdAt).getTime() : 0;
  const updatedMs = item.updatedAt ? new Date(item.updatedAt).getTime() : 0;
  const isNewlyCreated = Math.abs(updatedMs - createdMs) < 2000;

  if (item.interviewDate && item.status === 'Interview') {
    return {
      icon: CalendarClock,
      iconClass: 'bg-amber-50 text-amber-600',
      actionText: `Interview scheduled (${formatDate(item.interviewDate)})`,
      timestamp: item.updatedAt || item.createdAt,
    };
  }

  if (isNewlyCreated) {
    return {
      icon: FilePlus2,
      iconClass: 'bg-violet-50 text-violet-600',
      actionText: `Application logged on ${formatDate(item.applicationDate)}`,
      timestamp: item.createdAt || item.applicationDate,
    };
  }

  return {
    icon: RefreshCw,
    iconClass: 'bg-purple-50 text-purple-600',
    actionText: `Updated stage to ${item.status}`,
    timestamp: item.updatedAt,
  };
};

const RecentActivityCard = ({ activities = [] }) => (
  <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
    <div>
      <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Latest creation and status updates from your backend records
      </p>
    </div>

    {activities.length === 0 ? (
      <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-violet-200 bg-violet-50/30 px-4 py-10 text-center">
        <Clock className="h-6 w-6 text-violet-400" />
        <p className="mt-2 text-sm font-medium text-slate-700">No activity yet</p>
        <p className="mt-1 text-xs text-slate-500">
          Updates appear automatically as you add or edit applications.
        </p>
      </div>
    ) : (
      <ul className="mt-5 space-y-4">
        {activities.map((item) => {
          const meta = describeActivity(item);
          const Icon = meta.icon;

          return (
            <li key={item._id}>
              <Link
                to={`/applications/${item._id}`}
                className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-violet-50/50"
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.iconClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-violet-700">
                      {item.companyName}
                    </p>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="truncate text-xs font-medium text-slate-600">
                    {item.jobRole}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {meta.actionText} • {formatDate(meta.timestamp)}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default RecentActivityCard;
