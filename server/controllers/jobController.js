import Application, {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
} from '../models/Application.js';

const ALLOWED_FIELDS = [
  'companyName',
  'jobRole',
  'jobDescription',
  'location',
  'employmentType',
  'salary',
  'applicationDate',
  'status',
  'interviewDate',
  'jobLink',
  'notes',
];

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  applied_desc: { applicationDate: -1, createdAt: -1 },
  applied_asc: { applicationDate: 1, createdAt: -1 },
  '-applicationDate': { applicationDate: -1, createdAt: -1 },
  applicationDate: { applicationDate: 1, createdAt: -1 },
  desc: { applicationDate: -1, createdAt: -1 },
  asc: { applicationDate: 1, createdAt: -1 },
  company_asc: { companyName: 1, createdAt: -1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickApplicationPayload = (body) => {
  const safeBody = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const payload = {};

  for (const field of ALLOWED_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(safeBody, field) || safeBody[field] === undefined) {
      continue;
    }

    const value = safeBody[field];

    if (field === 'salary') {
      if (value === '' || value === null) {
        payload.salary = null;
      } else if (typeof value === 'boolean' || typeof value === 'object') {
        payload.salary = NaN;
      } else {
        payload.salary = Number(value);
      }
    } else if (field === 'interviewDate') {
      payload.interviewDate = value === '' ? null : value;
    } else if (field === 'applicationDate') {
      if (value !== '') {
        payload.applicationDate = value;
      }
    } else {
      payload[field] = value;
    }
  }

  return payload;
};

/**
 * GET /api/applications
 * Lists job applications from MongoDB with optional filtering, search, and sorting.
 */
export const getJobApplications = async (req, res, next) => {
  try {
    const { status, employmentType, search, sort = 'newest', order } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      if (!APPLICATION_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter: ${status}`,
        });
      }
      filter.status = status;
    }

    if (employmentType && employmentType !== 'All') {
      const normalizedType = employmentType.toLowerCase();
      if (!EMPLOYMENT_TYPES.includes(normalizedType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid employmentType filter: ${employmentType}`,
        });
      }
      filter.employmentType = normalizedType;
    }

    if (search && search.trim()) {
      const pattern = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { companyName: pattern },
        { jobRole: pattern },
        { location: pattern },
        { jobDescription: pattern },
        { notes: pattern },
      ];
    }

    let sortCriteria = SORT_OPTIONS[sort];
    if (sort === 'applicationDate' && order === 'desc') {
      sortCriteria = { applicationDate: -1, createdAt: -1 };
    }
    if (!sortCriteria) {
      return res.status(400).json({
        success: false,
        message: `Invalid sort parameter: ${sort}`,
      });
    }

    const applications = await Application.find(filter).sort(sortCriteria).lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/stats
 * Aggregates real application metrics directly from MongoDB.
 */
export const getApplicationStats = async (_req, res, next) => {
  try {
    const [
      statusRows,
      employmentTypeRows,
      total,
      recentApplications,
      recentActivity,
    ] = await Promise.all([
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $group: { _id: '$employmentType', count: { $sum: 1 } } },
      ]),
      Application.countDocuments(),
      Application.find().sort({ createdAt: -1 }).limit(5).lean(),
      Application.find().sort({ updatedAt: -1 }).limit(6).lean(),
    ]);

    const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
    for (const row of statusRows) {
      if (row._id in byStatus) {
        byStatus[row._id] = row.count;
      }
    }

    const byEmploymentType = Object.fromEntries(EMPLOYMENT_TYPES.map((t) => [t, 0]));
    for (const row of employmentTypeRows) {
      if (row._id in byEmploymentType) {
        byEmploymentType[row._id] = row.count;
      }
    }

    const progressed =
      byStatus.Shortlisted +
      byStatus.Interview +
      byStatus.Assessment +
      byStatus.Offered;

    const interviewRate = total > 0 ? Math.round((progressed / total) * 100) : 0;

    return res.status(200).json({
      success: true,
      data: {
        total,
        byStatus,
        byEmploymentType,
        interviewRate,
        recentApplications,
        recentActivity,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:id
 */
export const getJobApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id).lean();

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/applications
 */
export const createJobApplication = async (req, res, next) => {
  try {
    const payload = pickApplicationPayload(req.body);
    const created = await Application.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Job application created.',
      data: created,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/applications/:id
 * PATCH /api/applications/:id
 */
export const updateJobApplication = async (req, res, next) => {
  try {
    const payload = pickApplicationPayload(req.body);

    if (Object.keys(payload).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Provide at least one valid field to update.',
      });
    }

    const updated = await Application.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: 'after',
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Job application updated.',
      data: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/applications/:id
 */
export const deleteJobApplication = async (req, res, next) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Job application not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Job application deleted.',
      data: { id: deleted._id },
    });
  } catch (error) {
    return next(error);
  }
};
