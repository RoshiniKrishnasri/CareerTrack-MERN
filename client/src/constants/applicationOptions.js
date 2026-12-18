export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Assessment',
  'Offered',
  'Rejected',
];

export const EMPLOYMENT_TYPES = [
  'full-time',
  'internship',
  'part-time',
  'contract',
];

export const EMPLOYMENT_TYPE_LABELS = {
  'full-time': 'Full-time',
  internship: 'Internship',
  'part-time': 'Part-time',
  contract: 'Contract',
};

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-violet-50 text-violet-700 border-violet-200',
    dot: 'bg-violet-500',
    bar: 'bg-violet-500',
  },
  Shortlisted: {
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
    bar: 'bg-purple-500',
  },
  Interview: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    bar: 'bg-amber-500',
  },
  Assessment: {
    badge: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    dot: 'bg-fuchsia-500',
    bar: 'bg-fuchsia-500',
  },
  Offered: {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
  Rejected: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
};
