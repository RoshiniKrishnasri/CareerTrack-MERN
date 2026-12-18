import mongoose from 'mongoose';

const EMPLOYMENT_TYPES = ['full-time', 'internship', 'part-time', 'contract'];

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    employmentType: {
      type: String,
      enum: EMPLOYMENT_TYPES,
      default: 'full-time',
    },
    salary: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    experience: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
      index: true,
    },
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, createdAt: -1 });

const Job = mongoose.model('Job', jobSchema);

export { EMPLOYMENT_TYPES };
export default Job;
