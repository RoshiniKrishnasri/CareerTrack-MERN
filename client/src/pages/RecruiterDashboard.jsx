import { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Briefcase,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Plus,
  TrendingUp,
  Users,
} from 'lucide-react';
import { NavLink, Navigate, useParams } from 'react-router-dom';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ThemeToggle from '../components/common/ThemeToggle';
import StatCard from '../components/dashboard/StatCard';
import StatusBreakdown from '../components/dashboard/StatusBreakdown';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../constants/applicationOptions';
import useAuth from '../contexts/useAuth';
import { extractApiError } from '../services/api';
import {
  createPortalJob,
  deletePortalJob,
  fetchRecruiterApplications,
  fetchRecruiterJobs,
  updatePortalApplicationStatus,
  updatePortalJob,
} from '../services/portalService';
import { formatDate, formatEmploymentType } from '../utils/formatters';

const STATUS_OPTIONS = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Assessment',
  'Offered',
  'Rejected',
];

const splitDeadline = (deadline) => {
  if (!deadline) return { deadlineDate: '', deadlineTime: '' };
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) {
    return { deadlineDate: '', deadlineTime: '' };
  }
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  const [deadlineDate, deadlineTime] = local.split('T');
  return { deadlineDate, deadlineTime };
};

const combineDeadline = (deadlineDate, deadlineTime) => {
  if (!deadlineDate || !deadlineTime) return null;
  const deadline = new Date(`${deadlineDate}T${deadlineTime}`);
  return Number.isNaN(deadline.getTime()) ? null : deadline.toISOString();
};

const RecruiterDashboard = () => {
  const { section } = useParams();
  const { user, logout } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [timingDrafts, setTimingDrafts] = useState({});
  const [savingStatusId, setSavingStatusId] = useState('');
  const [form, setForm] = useState({
    companyName: '',
    title: '',
    description: '',
    location: '',
    employmentType: 'full-time',
    salary: '',
    experience: '',
    deadlineDate: '',
    deadlineTime: '',
  });
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const [mine, applicants] = await Promise.all([
        fetchRecruiterJobs(),
        fetchRecruiterApplications(),
      ]);
      setJobs(mine);
      setApplications(applicants);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load recruiter portal.'));
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    load();
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;
    const timeout = window.setTimeout(() => setFeedback(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const submitJob = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const deadline = combineDeadline(form.deadlineDate, form.deadlineTime);
      const payload = {
        companyName: form.companyName,
        title: form.title,
        description: form.description,
        location: form.location,
        employmentType: form.employmentType,
        salary: form.salary,
        experience: form.experience,
        deadline,
      };
      if (editingJob) {
        await updatePortalJob(editingJob._id, payload);
        setFeedback('Job opening updated.');
      } else {
        await createPortalJob(payload);
        setFeedback('Job opening posted.');
      }
      setShowForm(false);
      setEditingJob(null);
      setForm({
        companyName: '',
        title: '',
        description: '',
        location: '',
        employmentType: 'full-time',
        salary: '',
        experience: '',
        deadlineDate: '',
        deadlineTime: '',
      });
      await load(false);
    } catch (err) {
      setError(extractApiError(err, 'Unable to post job.'));
    }
  };

  const startEditing = (job) => {
    setEditingJob(job);
    setShowForm(true);
    setForm({
      companyName: job.companyName || '',
      title: job.title || '',
      description: job.description || '',
      location: job.location || '',
      employmentType: job.employmentType || 'full-time',
      salary: job.salary || '',
      experience: job.experience || '',
      ...splitDeadline(job.deadline),
    });
  };

  const openCreateForm = () => {
    setEditingJob(null);
    setShowForm((value) => !value);
    setForm({
      companyName: '',
      title: '',
      description: '',
      location: '',
      employmentType: 'full-time',
      salary: '',
      experience: '',
      deadlineDate: '',
      deadlineTime: '',
    });
  };

  const updateStatus = async (id, status, timing) => {
    setSavingStatusId(id);
    setError('');
    try {
      await updatePortalApplicationStatus(id, status, timing);
      setFeedback('Applicant status updated.');
      setStatusDrafts((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      setTimingDrafts((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      await load(false);
    } catch (err) {
      setError(extractApiError(err, 'Unable to update status.'));
    } finally {
      setSavingStatusId('');
    }
  };

  const deleteJob = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await deletePortalJob(deleteTarget._id);
      setFeedback(`Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await load(false);
    } catch (err) {
      setError(extractApiError(err, 'Unable to delete job posting.'));
    } finally {
      setDeleting(false);
    }
  };

  const totalApplications = applications.length;
  const openJobs = jobs.filter((job) => job.status === 'open').length;
  const byStatus = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [
      status,
      applications.filter((item) => item.status === status).length,
    ])
  );
  const progressedCount =
    byStatus.Shortlisted +
    byStatus.Interview +
    byStatus.Assessment +
    byStatus.Offered;
  const progressionRate =
    totalApplications > 0
      ? Math.round((progressedCount / totalApplications) * 100)
      : 0;
  const offerRate =
    totalApplications > 0
      ? Math.round((byStatus.Offered / totalApplications) * 100)
      : 0;
  const byEmploymentType = Object.fromEntries(
    EMPLOYMENT_TYPES.map((type) => [
      type,
      jobs.filter((job) => job.employmentType === type).length,
    ])
  );
  const salaryDetailsCount = jobs.filter((job) => job.salary?.trim()).length;
  const applicantsByJob = applications.reduce((counts, item) => {
    const title = item.jobId?.title || 'Unknown Job';
    counts.set(title, (counts.get(title) || 0) + 1);
    return counts;
  }, new Map());
  const analyticsStats = {
    total: totalApplications,
    byStatus,
    byEmploymentType,
    interviewRate: progressionRate,
  };

  const validSections = ['dashboard', 'jobs', 'applicants'];
  if (!validSections.includes(section)) {
    return <Navigate to="/recruiter/dashboard" replace />;
  }

  const navItems = [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/jobs', label: 'Job Openings', icon: Briefcase },
    { to: '/recruiter/applicants', label: 'Applicants', icon: Users },
  ];

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-violet-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
    }`;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f5ff] px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <LoadingSpinner label="Loading recruiter portal..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f5ff] lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-violet-100 bg-white p-4 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="mb-7 flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">CareerTrack</p>
              <p className="text-xs font-medium text-violet-600">Recruiter Portal</p>
            </div>
          </div>
          <nav className="space-y-1.5" aria-label="Recruiter navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navClass}>
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="rounded-2xl bg-violet-50 p-4">
          <p className="text-xs font-medium text-slate-500">Signed in as</p>
          <p className="mt-1 truncate text-sm font-semibold text-slate-900">{user.name}</p>
          <div className="mt-3">
            <ThemeToggle />
          </div>
          <button
            onClick={logout}
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="border-b border-violet-100 bg-white px-4 py-3 lg:hidden">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold text-slate-900">CareerTrack Recruiter</p>
            <div className="flex items-center gap-2">
              <ThemeToggle compact />
              <button onClick={logout} className="text-sm font-semibold text-violet-700">
                Logout
              </button>
            </div>
          </div>
          <nav className="grid grid-cols-3 gap-1" aria-label="Recruiter mobile navigation">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold ${
                    isActive ? 'bg-violet-600 text-white' : 'text-slate-500'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-violet-700 p-6 text-white">
            <div>
              <p className="text-sm text-violet-200">Recruiter Portal</p>
              <h1 className="text-2xl font-bold">
                {section === 'dashboard'
                  ? `Welcome, ${user.name}`
                  : section === 'jobs'
                    ? 'Job Openings'
                    : 'Applicants'}
              </h1>
            </div>
          </header>

          {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {feedback && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{feedback}</p>}

          {section === 'dashboard' && (
            <section className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-violet-600" />
            <h2 className="text-xl font-bold">Recruiter Analytics</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              title="Total Applications"
              value={totalApplications}
              subtitle="Applicants across your jobs"
              icon={Users}
              accentClass="bg-violet-50 text-violet-600"
            />
            <StatCard
              title="Open Jobs"
              value={openJobs}
              subtitle={`${jobs.length} total job openings`}
              icon={Briefcase}
              accentClass="bg-purple-50 text-purple-600"
            />
            <StatCard
              title="Progression Rate"
              value={`${progressionRate}%`}
              subtitle="Shortlisted, interview, assessment & offered"
              icon={TrendingUp}
              accentClass="bg-amber-50 text-amber-600"
            />
            <StatCard
              title="Offer Conversion"
              value={`${offerRate}%`}
              subtitle={`${byStatus.Offered} offers from ${totalApplications} applications`}
              icon={Award}
              accentClass="bg-emerald-50 text-emerald-600"
            />
            <StatCard
              title="Salary Details"
              value={salaryDetailsCount}
              subtitle={`${jobs.length} total job openings`}
              icon={IndianRupee}
              accentClass="bg-sky-50 text-sky-600"
            />
          </div>
            </section>
          )}

          {section === 'dashboard' && (
            <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <StatusBreakdown stats={analyticsStats} />

          <section className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Employment Type Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Distribution across your posted jobs
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {EMPLOYMENT_TYPES.map((type) => {
                const count = byEmploymentType[type] || 0;
                const percent =
                  jobs.length > 0 ? Math.round((count / jobs.length) * 100) : 0;
                return (
                  <div
                    key={type}
                    className="rounded-xl border border-violet-100 bg-violet-50/40 p-4"
                  >
                    <p className="text-xs font-medium text-slate-500">
                      {formatEmploymentType(type)}
                    </p>
                    <p className="mt-1.5 text-2xl font-bold text-slate-900">{count}</p>
                    <p className="mt-1 text-xs font-medium text-violet-700">
                      {percent}% of jobs
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
            </div>
          )}

          {section === 'dashboard' && (
            <section className="mb-8 rounded-2xl border border-violet-100 bg-white p-5 shadow-xs sm:p-6">
          <h2 className="text-base font-semibold text-slate-900">Applicants per Job</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Live application volume for each opening
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from(applicantsByJob.entries()).map(([title, count]) => (
              <div key={title} className="rounded-xl border border-violet-100 bg-violet-50/40 p-4">
                <p className="truncate text-sm font-medium text-slate-700">{title}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{count}</p>
                <p className="text-xs text-violet-700">
                  {count === 1 ? 'Applicant' : 'Applicants'}
                </p>
              </div>
            ))}
            {applicantsByJob.size === 0 && (
              <p className="text-sm text-slate-500">No applications received yet.</p>
            )}
          </div>
            </section>
          )}

          {section === 'jobs' && (
            <>
              <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold">Job Openings</h2>
          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Post Job
          </button>
              </div>

              {showForm && (
          <form onSubmit={submitJob} className="mb-6 grid gap-3 rounded-2xl bg-white p-5 md:grid-cols-2">
            {['companyName', 'title', 'location', 'salary', 'experience'].map((field) => (
              <input
                key={field}
                required={field !== 'salary'}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                placeholder={
                  field === 'companyName'
                    ? 'Company name'
                    : field === 'experience'
                      ? 'Experience (e.g., 1–3 years)'
                      : field
                }
                className="rounded-xl border border-violet-200 px-3 py-2"
              />
            ))}
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
                Application Deadline Date
                <input
                  required
                  type="date"
                  value={form.deadlineDate}
                  onChange={(e) =>
                    setForm({ ...form, deadlineDate: e.target.value })
                  }
                  className="w-full rounded-xl border border-violet-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-500">
                Application Deadline Time
                <input
                  required
                  type="time"
                  value={form.deadlineTime}
                  onChange={(e) =>
                    setForm({ ...form, deadlineTime: e.target.value })
                  }
                  className="w-full rounded-xl border border-violet-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
            </div>
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="rounded-xl border border-violet-200 px-3 py-2"
            >
              {['full-time', 'internship', 'part-time', 'contract'].map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <textarea
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Job description"
              className="rounded-xl border border-violet-200 px-3 py-2 md:col-span-2"
            />
            <button className="rounded-xl bg-violet-600 px-4 py-2 font-semibold text-white md:col-span-2">
              {editingJob ? 'Update Opening' : 'Publish Opening'}
            </button>
          </form>
              )}

              <div className="mb-8 grid gap-3 md:grid-cols-3">
          {jobs.length === 0 && (
            <div className="md:col-span-3">
              <EmptyState
                title="No job openings posted"
                description="Post your first job opening to start receiving applicants."
                actionTo={null}
              />
            </div>
          )}
          {jobs.map((job) => (
            <div key={job._id} className="rounded-2xl bg-white p-4">
              <Briefcase className="mb-2 h-5 w-5 text-violet-500" />
              <p className="font-semibold">{job.title}</p>
              <p className="text-sm text-slate-500">{job.companyName} · {job.location}</p>
              {job.experience && (
                <p className="mt-1 text-sm text-slate-500">Experience: {job.experience}</p>
              )}
              {job.createdAt && (
                <p className="mt-1 text-sm text-slate-500">
                  Posted: {formatDate(job.createdAt)}
                </p>
              )}
              {job.deadline && (
                <p className="mt-1 text-sm text-slate-500">
                  Deadline: {new Date(job.deadline).toLocaleString()}
                </p>
              )}
              <button
                type="button"
                onClick={() => startEditing(job)}
                className="mt-3 mr-2 rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-50"
              >
                Edit Job
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(job)}
                className="mt-3 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Delete Job
              </button>
            </div>
          ))}
              </div>
            </>
          )}

          {section === 'applicants' && (
            <section>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
            <Users className="h-5 w-5" /> Applicants
          </h2>
          <div className="space-y-3">
            {applications.length === 0 && (
              <EmptyState
                title="No applicants yet"
                description="Applications for your job openings will appear here."
                actionTo={null}
              />
            )}
            {applications.map((item) => {
              const selectedStatus = statusDrafts[item._id] || item.status;
              const timingValue =
                timingDrafts[item._id] ||
                (selectedStatus === 'Assessment'
                  ? item.assessmentDate
                  : item.interviewDate) ||
                '';
              const needsTiming =
                selectedStatus === 'Assessment' || selectedStatus === 'Interview';

              return (
              <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4">
                <div>
                  <p className="font-semibold">{item.applicantId?.name}</p>
                  <p className="text-sm text-slate-500">{item.applicantId?.email}</p>
                  <p className="text-sm text-violet-700">{item.jobId?.title}</p>
                </div>
                <select
                  value={selectedStatus}
                  onChange={(e) =>
                    setStatusDrafts((current) => ({
                      ...current,
                      [item._id]: e.target.value,
                    }))
                  }
                  className="rounded-xl border border-violet-200 px-3 py-2"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                {needsTiming && (
                  <input
                    type="datetime-local"
                    value={timingValue ? timingValue.slice(0, 16) : ''}
                    onChange={(e) =>
                      setTimingDrafts((current) => ({
                        ...current,
                        [item._id]: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-violet-200 px-3 py-2"
                  />
                )}
                <button
                  onClick={() => updateStatus(item._id, selectedStatus, timingValue)}
                  disabled={
                    savingStatusId === item._id ||
                    (needsTiming && !timingValue)
                  }
                  className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {savingStatusId === item._id ? 'Saving...' : 'Save Status'}
                </button>
              </div>
              );
            })}
          </div>
            </section>
          )}
        </main>
      </div>
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete job posting?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}"? Related applicant submissions will also be removed.`
            : ''
        }
        confirmLabel="Delete Job"
        isSubmitting={deleting}
        onConfirm={deleteJob}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default RecruiterDashboard;
