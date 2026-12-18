import Job from '../models/Job.js';
import PortalApplication, {
  APPLICATION_STATUSES,
} from '../models/PortalApplication.js';

export const listOpenJobs = async (_req, res, next) => {
  try {
    const jobs = await Job.find({
      status: 'open',
      $or: [{ deadline: null }, { deadline: { $gt: new Date() } }],
    })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    return next(error);
  }
};

export const createJob = async (req, res, next) => {
  try {
    const job = await Job.create({ ...req.body, recruiterId: req.user._id });
    return res.status(201).json({ success: true, data: job });
  } catch (error) {
    return next(error);
  }
};

export const updateRecruiterJob = async (req, res, next) => {
  try {
    const allowedFields = [
      'companyName',
      'title',
      'description',
      'location',
      'employmentType',
      'salary',
      'experience',
      'deadline',
    ];
    const update = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        update[field] =
          field === 'deadline' && req.body[field]
            ? new Date(req.body[field])
            : req.body[field];
      }
    }

    if (
      update.deadline &&
      Number.isNaN(new Date(update.deadline).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application deadline.',
      });
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.jobId, recruiterId: req.user._id },
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return next(error);
  }
};

export const listRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    return next(error);
  }
};

export const deleteRecruiterJob = async (req, res, next) => {
  try {
    const job = await Job.findOne({
      _id: req.params.jobId,
      recruiterId: req.user._id,
    }).lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job posting not found.',
      });
    }

    await PortalApplication.deleteMany({ jobId: job._id });
    await Job.deleteOne({ _id: job._id, recruiterId: req.user._id });

    return res.status(200).json({
      success: true,
      message: 'Job posting deleted.',
    });
  } catch (error) {
    return next(error);
  }
};

export const applyToJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId).lean();
    if (
      !job ||
      job.status !== 'open' ||
      (job.deadline && new Date(job.deadline).getTime() <= Date.now())
    ) {
      return res.status(404).json({ success: false, message: 'Open job not found.' });
    }

    const existing = await PortalApplication.findOne({
      applicantId: req.user._id,
      jobId: job._id,
    }).lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job.',
      });
    }

    const application = await PortalApplication.create({
      applicantId: req.user._id,
      jobId: job._id,
      coverLetter: req.body.coverLetter || '',
      resumeUrl: req.body.resumeUrl || '',
      statusHistory: [{ status: 'Applied', changedAt: new Date() }],
    });

    return res.status(201).json({ success: true, data: application });
  } catch (error) {
    return next(error);
  }
};

export const listApplicantApplications = async (req, res, next) => {
  try {
    const applications = await PortalApplication.find({
      applicantId: req.user._id,
    })
      .populate('jobId')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return next(error);
  }
};

export const listRecruiterApplications = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiterId: req.user._id }).select('_id').lean();
    const jobIds = jobs.map((job) => job._id);
    const applications = await PortalApplication.find({ jobId: { $in: jobIds } })
      .populate('jobId')
      .populate('applicantId', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, assessmentDate, interviewDate } = req.body;
    if (!APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application status.',
      });
    }

    const application = await PortalApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found.' });
    }

    const job = await Job.findOne({
      _id: application.jobId,
      recruiterId: req.user._id,
    }).lean();
    if (!job) {
      return res.status(403).json({
        success: false,
        message: 'You cannot update this application.',
      });
    }

    const timingField = status === 'Assessment' ? assessmentDate : interviewDate;
    if (
      (status === 'Assessment' || status === 'Interview') &&
      (!timingField || Number.isNaN(new Date(timingField).getTime()))
    ) {
      return res.status(400).json({
        success: false,
        message: `Please provide a valid ${status.toLowerCase()} date and time.`,
      });
    }

    const previousStatus = application.status;
    application.status = status;
    if (status === 'Assessment') {
      application.assessmentDate = new Date(assessmentDate);
    }
    if (status === 'Interview') {
      application.interviewDate = new Date(interviewDate);
    }
    if (previousStatus !== status) {
      application.statusHistory.push({ status, changedAt: new Date() });
    }
    await application.save();

    const updated = await PortalApplication.findById(req.params.id)
      .populate('jobId')
      .populate('applicantId', 'name email')
      .lean();

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return next(error);
  }
};
