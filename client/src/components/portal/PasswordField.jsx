import { Eye, EyeOff } from 'lucide-react';

const PasswordField = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  visible,
  onToggleVisibility,
}) => (
  <div>
    {label && (
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
    )}
    <div className="relative">
      <input
        id={id}
        required
        type={visible ? 'text' : 'password'}
        minLength={8}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-violet-200 px-3 py-2.5 pr-11 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
      />
      <button
        type="button"
        onClick={onToggleVisibility}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-violet-700"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  </div>
);

export default PasswordField;
