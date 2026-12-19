import { useEffect, useState } from 'react';
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  LogOut,
  MapPin,
} from 'lucide-react';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import useAuth from '../contexts/useAuth';
import ThemeToggle from '../components/common/ThemeToggle';
import { extractApiError } from '../services/api';
import {
  applyForJob,
  fetchApplicantApplications,
  fetchOpenJobs,
} from '../services/portalService';
import { formatDate, formatDateTime } from '../utils/formatters';

const ApplicantDashboard = () => {
  const { user, logout } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [applyingId, setApplyingId] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [openJobs, mine] = await Promise.all([
        fetchOpenJobs(),
        fetchApplicantApplications(),
      ]);
      setJobs(openJobs);
      setApplications(mine);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load applicant portal.'));
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    load();
  }, []);

  const apply = async (jobId) => {
    setApplyingId(jobId);
    setError('');
    setFeedback('');
    try {
      await applyForJob(jobId, {});
      setFeedback('Application submitted successfully.');
      await load(false);
    } catch (err) {
      setError(extractApiError(err, 'Unable to submit application.'));
    } finally {
      setApplyingId('');
    }
  };

  const appliedIds = new Set(applications.map((item) => String(item.jobId?._id || item.jobId)));

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5ff] px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <LoadingSpinner label="Loading applicant portal..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5ff] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-violet-700 p-6 text-white">
          <div>
            <p className="text-sm text-violet-200">Applicant Portal</p>
            <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button onClick={logout} className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2">
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </header>

        {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {feedback && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{feedback}</p>}

        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-slate-900">Open Job Opportunities</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {jobs.length === 0 && (
              <div className="md:col-span-2">
                <EmptyState
                  title="No open jobs available"
                  description="Check back later for new job opportunities."
                  actionTo={null}
                />
              </div>
            )}
            {jobs.map((job) => (
              <article key={job._id} className="rounded-2xl border border-violet-100 bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-violet-700">{job.companyName}</p>
                    <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  </div>
                  <Briefcase className="h-5 w-5 text-violet-400" />
                </div>
                <p className="mt-3 flex items-center gap-1 text-sm text-slate-500">
                  <MapPin className="h-4 w-4" /> {job.location} · {job.employmentType}
                </p>
                {job.experience && (
                  <p className="mt-2 text-sm text-slate-500">
                    Experience: {job.experience}
                  </p>
                )}
                {job.createdAt && (
                  <p className="mt-2 text-sm text-slate-500">
                    Posted: {formatDate(job.createdAt)}
                  </p>
                )}
                {job.deadline && (
                  <p className="mt-2 text-sm text-slate-500">
                    Application deadline: {new Date(job.deadline).toLocaleString()}
                  </p>
                )}
                <p className="mt-3 text-sm text-slate-600">{job.description}</p>
                <button
                  disabled={appliedIds.has(String(job._id)) || applyingId === job._id}
                  onClick={() => apply(job._id)}
                  className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-300"
                >
                  {appliedIds.has(String(job._id))
                    ? 'Already Applied'
                    : applyingId === job._id
                      ? 'Applying...'
                      : 'Apply Now'}
                </button>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">My Applications</h2>
          <div className="space-y-3">
            {applications.length === 0 && (
              <EmptyState
                title="No applications submitted"
                description="Apply to an open job to start tracking your application."
                actionTo={null}
              />
            )}
            {applications.map((item) => {
              const rawHistory =
                item.statusHistory?.length > 0
                  ? item.statusHistory
                  : [
                      { status: 'Applied', changedAt: item.createdAt },
                      ...(item.status !== 'Applied'
                        ? [{ status: item.status, changedAt: item.updatedAt || item.createdAt }]
                        : []),
                    ];
              const history = rawHistory.some((entry) => entry.status === 'Applied')
                ? rawHistory
                : [
                    { status: 'Applied', changedAt: item.createdAt },
                    ...rawHistory,
                  ];

              return (
                <article key={item._id} className="rounded-2xl bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.jobId?.title || 'Job'}
                      </p>
                      <p className="text-sm text-slate-500">{item.jobId?.companyName}</p>
                    </div>
                    <span className="flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700">
                      <CheckCircle2 className="h-4 w-4" /> {item.status}
                    </span>
                  </div>

                  {(item.assessmentDate || item.interviewDate) && (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {item.assessmentDate && (
                        <p className="flex items-center gap-2 rounded-xl bg-violet-50 p-3 text-sm text-violet-800">
                          <ClipboardCheck className="h-4 w-4" />
                          Assessment: {formatDateTime(item.assessmentDate)}
                        </p>
                      )}
                      {item.interviewDate && (
                        <p className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                          <CalendarClock className="h-4 w-4" />
                          Interview: {formatDateTime(item.interviewDate)}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-5">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Application Track
                    </p>
                    <div className="space-y-3">
                      {history.map((entry, index) => (
                        <div key={`${entry.status}-${entry.changedAt}-${index}`} className="flex gap-3">
                          <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-violet-500" />
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{entry.status}</p>
                            <p className="text-xs text-slate-500">
                              {formatDateTime(entry.changedAt)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ApplicantDashboard;
