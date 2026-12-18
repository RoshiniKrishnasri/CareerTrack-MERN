import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractApiError } from '../src/services/api.js';
import {
  compareInterviewDatesAsc,
  formatDate,
  getInterviewCountdown,
  isUpcomingInterviewDate,
} from '../src/utils/formatters.js';
import {
  isValidHttpUrl,
  validateApplicationForm,
} from '../src/utils/validation.js';
import { validatePassword } from '../src/utils/authValidation.js';

describe('CareerTrack Frontend Validation, Error Extraction & Date Helpers', () => {
  it('validates secure password requirements', () => {
    assert.equal(validatePassword('short'), 'Password must be at least 8 characters.');
    assert.equal(
      validatePassword('lowercase1'),
      'Password must contain an uppercase letter, a lowercase letter, and a number.'
    );
    assert.equal(validatePassword('SecurePass1'), '');
  });

  it('validates form submissions and rejects invalid inputs', () => {
    const emptyErrors = validateApplicationForm({
      companyName: '   ',
      jobRole: '',
      employmentType: 'invalid',
      status: 'Pending',
      applicationDate: '',
      interviewDate: 'not-a-date',
      salary: '-50',
      jobLink: 'ftp://example.com/job',
    });

    assert.equal(emptyErrors.companyName, 'Company name is required.');
    assert.equal(emptyErrors.jobRole, 'Job role is required.');
    assert.equal(emptyErrors.employmentType, 'Please select a valid employment type.');
    assert.equal(emptyErrors.status, 'Please select a valid application status.');
    assert.equal(emptyErrors.applicationDate, 'Please provide a valid application date.');
    assert.equal(emptyErrors.interviewDate, 'Please provide a valid interview date.');
    assert.equal(emptyErrors.salary, 'Salary must be a valid non-negative number.');
    assert.equal(
      emptyErrors.jobLink,
      'Job link must be a valid URL starting with http:// or https://.'
    );

    assert.equal(isValidHttpUrl('https://stripe.com/jobs'), true);
    assert.equal(isValidHttpUrl('not-a-url'), false);

    const validErrors = validateApplicationForm({
      companyName: 'Stripe',
      jobRole: 'Software Developer Intern',
      employmentType: 'internship',
      status: 'Applied',
      applicationDate: '2026-12-17',
      interviewDate: '2026-12-22',
      salary: '9000',
      jobLink: 'https://stripe.com/jobs/intern',
      location: 'Remote',
      jobDescription: 'Backend payments engineering.',
      notes: 'Prepared portfolio.',
    });

    assert.deepEqual(validErrors, {});
  });

  it('formats API, gateway (502), timeout, and network errors cleanly', () => {
    assert.equal(
      extractApiError({
        response: { status: 400, data: { message: 'Company name is required.' } },
      }),
      'Company name is required.'
    );

    assert.equal(
      extractApiError({
        response: {
          status: 503,
          data: { message: 'Database connection is unavailable.' },
        },
      }),
      'Database connection is unavailable.'
    );

    assert.match(
      extractApiError({ response: { status: 502, data: '' } }),
      /Cannot reach the CareerTrack backend API \(HTTP 502\)/
    );

    assert.equal(
      extractApiError({ code: 'ECONNABORTED' }),
      'Request timed out while contacting the server.'
    );

    assert.match(
      extractApiError({ message: 'Network Error' }),
      /Cannot reach the CareerTrack backend API/
    );
  });

  it('handles UTC date formatting, upcoming detection, and chronological order', () => {
    assert.equal(formatDate('2026-12-17T00:00:00.000Z'), 'Dec 17, 2026');
    assert.equal(
      isUpcomingInterviewDate('2026-12-17T00:00:00.000Z', '2026-12-17'),
      true
    );
    assert.equal(
      isUpcomingInterviewDate('2026-12-16T00:00:00.000Z', '2026-12-17'),
      false
    );
    assert.equal(
      getInterviewCountdown('2026-12-17T00:00:00.000Z', '2026-12-17')?.label,
      'Today'
    );
    assert.equal(
      getInterviewCountdown('2026-12-18T00:00:00.000Z', '2026-12-17')?.label,
      'Tomorrow'
    );

    const ordered = [
      '2026-12-28T00:00:00.000Z',
      '2026-12-18T00:00:00.000Z',
      '2026-12-21T00:00:00.000Z',
    ].sort(compareInterviewDatesAsc);

    assert.deepEqual(ordered, [
      '2026-12-18T00:00:00.000Z',
      '2026-12-21T00:00:00.000Z',
      '2026-12-28T00:00:00.000Z',
    ]);
  });
});
