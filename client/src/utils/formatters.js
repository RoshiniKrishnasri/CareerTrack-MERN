import { EMPLOYMENT_TYPE_LABELS } from '../constants/applicationOptions.js';

const ISO_DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UTC_MIDNIGHT_REGEX = /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/;

export const toDateInputValue = (value) => {
  if (!value) return '';
  if (typeof value === 'string' && ISO_DATE_ONLY_REGEX.test(value)) {
    return value;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().split('T')[0];
};

export const formatDate = (value) => {
  if (!value) return '—';

  const isDateOnly =
    typeof value === 'string' &&
    (ISO_DATE_ONLY_REGEX.test(value) || UTC_MIDNIGHT_REGEX.test(value));

  const parsed =
    typeof value === 'string' && ISO_DATE_ONLY_REGEX.test(value)
      ? new Date(`${value}T00:00:00.000Z`)
      : new Date(value);

  if (Number.isNaN(parsed.getTime())) return '—';

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(isDateOnly ? { timeZone: 'UTC' } : {}),
  });
};

export const formatDateTime = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

export const getLocalTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getLocalDateOffsetString = (daysOffset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const toUtcDayMs = (dateString) => {
  const [year, month, day] = dateString.split('-').map(Number);
  return Date.UTC(year, month - 1, day);
};

export const isUpcomingInterviewDate = (value, todayString = getLocalTodayDateString()) => {
  const dateString = toDateInputValue(value);
  if (!dateString) return false;
  return dateString >= todayString;
};

export const compareInterviewDatesAsc = (aValue, bValue) => {
  const aStr = toDateInputValue(aValue);
  const bStr = toDateInputValue(bValue);
  if (aStr === bStr) return 0;
  if (!aStr) return 1;
  if (!bStr) return -1;
  return aStr.localeCompare(bStr);
};

export const getInterviewCountdown = (value, todayString = getLocalTodayDateString()) => {
  const dateString = toDateInputValue(value);
  if (!dateString) return null;

  const diffDays = Math.round(
    (toUtcDayMs(dateString) - toUtcDayMs(todayString)) / 86_400_000
  );

  if (diffDays === 0) {
    return { label: 'Today', tone: 'bg-rose-50 text-rose-700 border-rose-200' };
  }
  if (diffDays === 1) {
    return { label: 'Tomorrow', tone: 'bg-amber-50 text-amber-800 border-amber-200' };
  }
  if (diffDays > 1 && diffDays <= 7) {
    return {
      label: `In ${diffDays} days`,
      tone: 'bg-violet-50 text-violet-700 border-violet-200',
    };
  }
  if (diffDays > 7) {
    return {
      label: `In ${diffDays} days`,
      tone: 'bg-slate-100 text-slate-700 border-slate-200',
    };
  }
  return {
    label: diffDays === -1 ? 'Yesterday' : `${Math.abs(diffDays)} days ago`,
    tone: 'bg-slate-100 text-slate-600 border-slate-200',
  };
};

export const formatSalary = (value) => {
  if (value === null || value === undefined || value === '') return '';
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(numeric);
};

export const formatEmploymentType = (value) =>
  EMPLOYMENT_TYPE_LABELS[value] || value || 'Full-time';
