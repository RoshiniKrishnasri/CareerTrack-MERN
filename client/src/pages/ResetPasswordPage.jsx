import { useEffect, useState } from 'react';
import { LoaderCircle, LockKeyhole } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import PasswordField from '../components/portal/PasswordField';
import ThemeToggle from '../components/common/ThemeToggle';
import { extractApiError } from '../services/api';
import { resetPortalPassword } from '../services/portalService';
import { validatePassword } from '../utils/authValidation';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [visibleConfirmation, setVisibleConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timeout = window.setTimeout(() => navigate('/portal'), 1800);
    return () => window.clearTimeout(timeout);
  }, [message, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await resetPortalPassword(token, {
        password,
        confirmPassword,
      });
      setMessage(response.message);
    } catch (err) {
      setError(extractApiError(err, 'Unable to reset password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-100 px-4 py-10">
      <div className="mx-auto max-w-md rounded-3xl border border-violet-100 bg-white p-6 shadow-xl shadow-violet-100 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 text-white">
            <LockKeyhole className="h-5 w-5" />
          </div>
          <ThemeToggle compact />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Set a new password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Use 8 or more characters with an uppercase letter, lowercase letter, and number.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <PasswordField
            id="new-password"
            label="New Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            visible={visiblePassword}
            onToggleVisibility={() => setVisiblePassword((value) => !value)}
          />
          <PasswordField
            id="confirm-new-password"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
            visible={visibleConfirmation}
            onToggleVisibility={() => setVisibleConfirmation((value) => !value)}
          />

          {message && (
            <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {message} Redirecting to login...
            </p>
          )}
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}
          <button
            disabled={submitting || Boolean(message)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
          >
            {submitting && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {submitting ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
