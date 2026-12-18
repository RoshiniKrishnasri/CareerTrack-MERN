const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  accentClass = 'bg-violet-50 text-violet-600',
}) => (
  <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-xs transition hover:border-violet-200 hover:shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      </div>
      {Icon && (
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClass}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
    {subtitle && <p className="mt-2.5 text-xs text-slate-500">{subtitle}</p>}
  </div>
);

export default StatCard;
