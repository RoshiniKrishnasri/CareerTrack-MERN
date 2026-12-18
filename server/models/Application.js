import mongoose from 'mongoose';

export const EMPLOYMENT_TYPES = [
  'full-time',
  'internship',
  'part-time',
  'contract',
];

export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Assessment',
  'Offered',
  'Rejected',
];

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const applicationSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      minlength: [1, 'Company name cannot be empty.'],
      maxlength: [120, 'Company name cannot exceed 120 characters.'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required.'],
      trim: true,
      minlength: [1, 'Job role cannot be empty.'],
      maxlength: [120, 'Job role cannot exceed 120 characters.'],
    },
    jobDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Job description cannot exceed 5000 characters.'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters.'],
    },
    employmentType: {
      type: String,
      trim: true,
      lowercase: true,
      enum: {
        values: EMPLOYMENT_TYPES,
        message:
          'Employment type must be one of: full-time, internship, part-time, or contract.',
      },
      default: 'full-time',
    },
    salary: {
      type: Number,
      default: null,
      min: [0, 'Salary cannot be a negative number.'],
      validate: {
        validator: (value) => value === null || Number.isFinite(value),
        message: 'Salary must be a valid finite number.',
      },
    },
    applicationDate: {
      type: Date,
      required: [true, 'Application date is required.'],
      default: Date.now,
    },
    status: {
      type: String,
      trim: true,
      enum: {
        values: APPLICATION_STATUSES,
        message:
          'Status must be one of: Applied, Shortlisted, Interview, Assessment, Offered, or Rejected.',
      },
      default: 'Applied',
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    jobLink: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Job link cannot exceed 500 characters.'],
      validate: {
        validator: isValidHttpUrl,
        message: 'Job link must be a valid URL starting with http:// or https://.',
      },
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Notes cannot exceed 2000 characters.'],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ status: 1, createdAt: -1 });
applicationSchema.index({ applicationDate: -1 });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
