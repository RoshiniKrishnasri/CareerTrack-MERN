import { Moon, Sun } from 'lucide-react';
import useTheme from '../../contexts/useTheme';

const ThemeToggle = ({ compact = false }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white text-violet-700 transition hover:bg-violet-50 ${
        compact ? 'h-9 w-9' : 'px-3 py-2 text-sm font-semibold'
      }`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      {!compact && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
};

export default ThemeToggle;
