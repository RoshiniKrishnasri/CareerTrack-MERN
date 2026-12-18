import { useState } from 'react';
import { ArrowLeft, LoaderCircle, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/common/ThemeToggle';
import { extractApiError } from '../services/api';
import { requestPasswordReset } from '../services/portalService';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const response = await requestPasswordReset(email);
      setMessage(response.message);
    } catch (err) {
      setError(extractApiError(err, 'Unable to process password recovery.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-100 px-4 py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-violet-100 bg-white p-6 shadow-xl shadow-violet-100 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/portal" className="inline-flex items-center gap-1 text-sm font-medium text-violet-700">
            <ArrowLeft className="h-4 w-4" /> Back to login
          </Link>
          <ThemeToggle compact />
        </div>
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-white">
          <Mail className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Forgot your password?</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Enter your registered email address. If an eligible account exists, we will send a secure reset link.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Registered email address"
            autoComplete="email"
            className="w-full rounded-xl border border-violet-200 px-3 py-2.5 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
          />
          {message && (
            <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}
          <button
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
          >
            {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
