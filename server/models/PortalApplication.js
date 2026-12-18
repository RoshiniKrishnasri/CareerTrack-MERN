import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Assessment',
  'Offered',
  'Rejected',
];

const portalApplicationSchema = new mongoose.Schema(
  {
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    coverLetter: {
      type: String,
      trim: true,
      default: '',
      maxlength: 3000,
    },
    resumeUrl: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Applied',
      index: true,
    },
    assessmentDate: {
      type: Date,
      default: null,
    },
    interviewDate: {
      type: Date,
      default: null,
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: APPLICATION_STATUSES,
          required: true,
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

portalApplicationSchema.index({ applicantId: 1, jobId: 1 }, { unique: true });

const PortalApplication = mongoose.model(
  'PortalApplication',
  portalApplicationSchema
);

export default PortalApplication;
