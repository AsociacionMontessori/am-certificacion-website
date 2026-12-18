import { MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../contexts/ThemeContext';

const ThemeButton = ({ compact = false }) => {
  const { theme, toggleTheme } = useTheme();
  const Icon = theme === 'dark' ? SunIcon : MoonIcon;
  const label = theme === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`apple-press inline-flex shrink-0 min-h-11 focus-visible:ring-2 focus-visible:ring-blue items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 text-slate-700 shadow-sm backdrop-blur-xl hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-800 ${
        compact ? 'h-11 w-11' : 'gap-2 px-4 text-sm font-semibold'
      }`}
      aria-label={label}
      title={label}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {!compact && <span>{label}</span>}
    </button>
  );
};

export default ThemeButton;
