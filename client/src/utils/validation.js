import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../constants/applicationOptions.js';

export const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const isValidDateInput = (value) => {
  if (!value) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

export const validateApplicationForm = (form) => {
  const errors = {};
  const company = (form.companyName || '').trim();
  const role = (form.jobRole || '').trim();
  const link = (form.jobLink || '').trim();
  const location = (form.location || '').trim();
  const description = (form.jobDescription || '').trim();
  const notes = (form.notes || '').trim();

  if (!company) {
    errors.companyName = 'Company name is required.';
  } else if (company.length > 120) {
    errors.companyName = 'Company name cannot exceed 120 characters.';
  }

  if (!role) {
    errors.jobRole = 'Job role is required.';
  } else if (role.length > 120) {
    errors.jobRole = 'Job role cannot exceed 120 characters.';
  }

  if (!EMPLOYMENT_TYPES.includes(form.employmentType)) {
    errors.employmentType = 'Please select a valid employment type.';
  }

  if (!APPLICATION_STATUSES.includes(form.status)) {
    errors.status = 'Please select a valid application status.';
  }

  if (!isValidDateInput(form.applicationDate)) {
    errors.applicationDate = 'Please provide a valid application date.';
  }

  if (form.interviewDate && !isValidDateInput(form.interviewDate)) {
    errors.interviewDate = 'Please provide a valid interview date.';
  }

  if (form.salary !== '' && form.salary !== null && form.salary !== undefined) {
    const parsedSalary = Number(form.salary);
    if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
      errors.salary = 'Salary must be a valid non-negative number.';
    }
  }

  if (link && !isValidHttpUrl(link)) {
    errors.jobLink = 'Job link must be a valid URL starting with http:// or https://.';
  } else if (link.length > 500) {
    errors.jobLink = 'Job link cannot exceed 500 characters.';
  }

  if (location.length > 120) {
    errors.location = 'Location cannot exceed 120 characters.';
  }

  if (description.length > 5000) {
    errors.jobDescription = 'Job description cannot exceed 5000 characters.';
  }

  if (notes.length > 2000) {
    errors.notes = 'Notes cannot exceed 2000 characters.';
  }

  return errors;
};
