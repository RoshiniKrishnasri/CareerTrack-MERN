import { useState } from 'react';
import { Briefcase, LoaderCircle, LogIn, UserPlus } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PasswordField from '../components/portal/PasswordField';
import ThemeToggle from '../components/common/ThemeToggle';
import useAuth from '../contexts/useAuth';
import { extractApiError } from '../services/api';
import { loginPortalUser, registerPortalUser } from '../services/portalService';
import { validatePassword } from '../utils/authValidation';

const PortalAuthPage = () => {
  const navigate = useNavigate();
  const { user, saveAuth } = useAuth();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('applicant');
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [visibleConfirmation, setVisibleConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={user.role === 'recruiter' ? '/recruiter' : '/applicant'} replace />;
  }

  const updateField = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    if (mode === 'register') {
      const passwordError = validatePassword(form.password);
      if (passwordError) {
        setError(passwordError);
        setSubmitting(false);
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.');
        setSubmitting(false);
        return;
      }
      if (role === 'recruiter' && !form.companyName.trim()) {
        setError('Company name is required for recruiter accounts.');
        setSubmitting(false);
        return;
      }
    }

    try {
      const auth =
        mode === 'login'
          ? await loginPortalUser({
              email: form.email,
              password: form.password,
              role,
            })
          : await registerPortalUser({
              name: form.name,
              companyName: form.companyName,
              email: form.email,
              password: form.password,
              confirmPassword: form.confirmPassword,
              role,
            });
      saveAuth(auth);
      navigate(auth.user.role === 'recruiter' ? '/recruiter' : '/applicant');
    } catch (err) {
      setError(extractApiError(err, 'Unable to authenticate.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-100 px-4 py-8 sm:py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-violet-100 bg-white p-6 shadow-xl shadow-violet-100 sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">CareerTrack Portals</h1>
              <p className="text-sm text-slate-500">Choose your account type</p>
            </div>
          </div>
          <ThemeToggle compact />
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl bg-violet-50 p-1">
          {['applicant', 'recruiter'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setRole(option);
                setError('');
              }}
              className={`rounded-lg px-3 py-2 text-sm font-semibold capitalize ${
                role === option
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-violet-700'
              }`}
            >
              {option} Portal
            </button>
          ))}
        </div>

        <div className="mb-5 grid grid-cols-2 rounded-xl border border-violet-100 p-1">
          {['login', 'register'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setMode(option);
                setError('');
              }}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                mode === option
                  ? 'bg-violet-50 text-violet-700'
                  : 'text-slate-500 hover:text-violet-700'
              }`}
            >
              {option === 'login' ? 'Login' : 'Register'}
            </button>
          ))}
        </div>

        <p className="mb-4 rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-700">
          {role === 'applicant'
            ? 'Applicant access: find jobs and track applications.'
            : 'Recruiter access: post jobs and manage applicants.'}
        </p>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <>
              <input
                required
                value={form.name}
                onChange={updateField('name')}
                placeholder="Full name"
                autoComplete="name"
                className="w-full rounded-xl border border-violet-200 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              />
              {role === 'recruiter' && (
                <input
                  required
                  value={form.companyName}
                  onChange={updateField('companyName')}
                  placeholder="Company name"
                  autoComplete="organization"
                  className="w-full rounded-xl border border-violet-200 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              )}
            </>
          )}

          <input
            required
            type="email"
            value={form.email}
            onChange={updateField('email')}
            placeholder={role === 'recruiter' ? 'Official company email' : 'Email address'}
            autoComplete="email"
            className="w-full rounded-xl border border-violet-200 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />

          <PasswordField
            id="portal-password"
            value={form.password}
            onChange={updateField('password')}
            placeholder="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            visible={visiblePassword}
            onToggleVisibility={() => setVisiblePassword((value) => !value)}
          />

          {mode === 'login' && (
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm font-medium text-violet-700 hover:text-violet-900"
              >
                Forgot Password?
              </Link>
            </div>
          )}

          {mode === 'register' && (
            <PasswordField
              id="portal-confirm-password"
              value={form.confirmPassword}
              onChange={updateField('confirmPassword')}
              placeholder="Confirm password"
              autoComplete="new-password"
              visible={visibleConfirmation}
              onToggleVisibility={() => setVisibleConfirmation((value) => !value)}
            />
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}

          <button
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 font-semibold text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : mode === 'login' ? (
              <LogIn className="h-4 w-4" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? `Login to ${role === 'applicant' ? 'Applicant' : 'Recruiter'} Portal`
                : `Register as ${role === 'applicant' ? 'Applicant' : 'Recruiter'}`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PortalAuthPage;
