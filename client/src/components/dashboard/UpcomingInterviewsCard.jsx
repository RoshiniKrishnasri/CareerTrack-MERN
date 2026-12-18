import { Building2, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatDate,
  getInterviewCountdown,
} from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

const UpcomingInterviewsCard = ({ interviews = [] }) => (
  <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Scheduled interviews ordered chronologically from MongoDB
        </p>
      </div>
      <Link
        to="/interviews"
        className="text-xs font-semibold text-violet-600 transition hover:text-violet-700"
      >
        Manage interviews →
      </Link>
    </div>

    {interviews.length === 0 ? (
      <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-violet-200 bg-violet-50/30 px-4 py-8 text-center">
        <CalendarClock className="h-6 w-6 text-violet-400" />
        <p className="mt-2 text-sm font-medium text-slate-700">
          No upcoming interviews scheduled
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Assign an interview date on any application to track it here.
        </p>
        <Link
          to="/interviews"
          className="mt-3 text-xs font-semibold text-violet-600 hover:text-violet-700"
        >
          Open Interview Manager →
        </Link>
      </div>
    ) : (
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {interviews.map((item) => {
          const countdown = getInterviewCountdown(item.interviewDate);
          return (
            <Link
              key={item._id}
              to="/interviews"
              className="group flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50/25 p-4 transition hover:border-violet-200 hover:bg-violet-50/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-violet-500" />
                  <span className="truncate">{item.companyName}</span>
                </div>
                <p className="mt-0.5 truncate text-sm font-semibold text-slate-900 group-hover:text-violet-700">
                  {item.jobRole}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <CalendarClock className="h-3.5 w-3.5 text-violet-600" />
                    {formatDate(item.interviewDate)}
                  </span>
                  {countdown && (
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${countdown.tone}`}
                    >
                      {countdown.label}
                    </span>
                  )}
                </div>
              </div>
              <StatusBadge status={item.status} />
            </Link>
          );
        })}
      </div>
    )}
  </section>
);

export default UpcomingInterviewsCard;
