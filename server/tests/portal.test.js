import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import { signAuthToken } from '../middleware/auth.js';
import Job from '../models/Job.js';
import PortalApplication from '../models/PortalApplication.js';
import User from '../models/User.js';

const request = (baseUrl, method, reqPath, { body, headers = {} } = {}) =>
  new Promise((resolve, reject) => {
    const payload = body === undefined ? undefined : JSON.stringify(body);
    const req = http.request(
      `${baseUrl}${reqPath}`,
      {
        method,
        headers: {
          ...(payload === undefined
            ? {}
            : {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk.toString();
        });
        res.on('end', () =>
          resolve({
            status: res.statusCode,
            body: data ? JSON.parse(data) : null,
          })
        );
      }
    );
    req.on('error', reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });

const makeQuery = (value) => {
  const query = {
    select() {
      return query;
    },
    populate() {
      return query;
    },
    sort() {
      return query;
    },
    lean() {
      return Promise.resolve(value);
    },
    then(resolve, reject) {
      return Promise.resolve(value).then(resolve, reject);
    },
  };
  return query;
};

describe('CareerTrack Recruiter/Applicant Portal Workflows', () => {
  let server;
  let baseUrl;
  const jobs = new Map();
  const applications = new Map();
  const users = new Map();

  const originalJobFind = Job.find;
  const originalJobFindById = Job.findById;
  const originalJobFindOne = Job.findOne;
  const originalJobFindOneAndUpdate = Job.findOneAndUpdate;
  const originalJobCreate = Job.create;
  const originalJobDeleteOne = Job.deleteOne;
  const originalApplicationFind = PortalApplication.find;
  const originalApplicationFindOne = PortalApplication.findOne;
  const originalApplicationFindById = PortalApplication.findById;
  const originalApplicationCreate = PortalApplication.create;
  const originalApplicationDeleteMany = PortalApplication.deleteMany;
  const originalUserFindById = User.findById;
  const originalReadyStateDescriptor = Object.getOwnPropertyDescriptor(
    mongoose.connection,
    'readyState'
  );

  const recruiter = {
    _id: new mongoose.Types.ObjectId(),
    name: 'Recruiter',
    email: 'recruiter@example.com',
    role: 'recruiter',
    isActive: true,
    emailVerified: true,
    passwordChangedAt: null,
  };
  const applicant = {
    _id: new mongoose.Types.ObjectId(),
    name: 'Applicant',
    email: 'applicant@example.com',
    role: 'applicant',
    isActive: true,
    emailVerified: true,
    passwordChangedAt: null,
  };

  const authHeaders = (user) => ({
    Authorization: `Bearer ${signAuthToken(user)}`,
  });

  const makeJob = (payload) => ({
    _id: new mongoose.Types.ObjectId(),
    recruiterId: payload.recruiterId,
    companyName: payload.companyName,
    title: payload.title,
    description: payload.description,
    location: payload.location,
    employmentType: payload.employmentType || 'full-time',
    salary: payload.salary || '',
    experience: payload.experience || '',
    deadline: payload.deadline ? new Date(payload.deadline) : null,
    status: payload.status || 'open',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const makeApplication = (payload) => {
    const application = {
      _id: new mongoose.Types.ObjectId(),
      applicantId: payload.applicantId,
      jobId: payload.jobId,
      coverLetter: payload.coverLetter || '',
      resumeUrl: payload.resumeUrl || '',
      status: 'Applied',
      assessmentDate: null,
      interviewDate: null,
      statusHistory: payload.statusHistory || [],
      createdAt: new Date(),
      updatedAt: new Date(),
      async save() {
        this.updatedAt = new Date();
        applications.set(String(this._id), this);
        return this;
      },
    };
    applications.set(String(application._id), application);
    return application;
  };

  before(async () => {
    process.env.JWT_SECRET = 'portal-test-secret';

    User.findById = (id) =>
      makeQuery(
        Array.from(users.values()).find((user) => String(user._id) === String(id))
      );

    Job.find = (filter = {}) => {
      let list = Array.from(jobs.values()).filter((job) => {
        if (filter.recruiterId && String(job.recruiterId) !== String(filter.recruiterId)) {
          return false;
        }
        if (filter.status && job.status !== filter.status) return false;
        if (filter.$or) {
          return filter.$or.some((clause) => {
            if (clause.deadline === null) return job.deadline === null;
            if (clause.deadline?.$gt) {
              return job.deadline && job.deadline > clause.deadline.$gt;
            }
            return false;
          });
        }
        return true;
      });
      const query = {
        select() {
          return query;
        },
        sort() {
          return query;
        },
        lean() {
          return Promise.resolve(list);
        },
      };
      return query;
    };

    Job.findById = (id) =>
      makeQuery(jobs.get(String(id)));

    Job.findOne = (filter) =>
      makeQuery(
        Array.from(jobs.values()).find(
          (job) =>
            (!filter._id || String(job._id) === String(filter._id)) &&
            (!filter.recruiterId ||
              String(job.recruiterId) === String(filter.recruiterId))
        )
      );

    Job.findOneAndUpdate = (filter, update) => {
      const existing = Array.from(jobs.values()).find(
        (job) =>
          String(job._id) === String(filter._id) &&
          String(job.recruiterId) === String(filter.recruiterId)
      );
      if (!existing) return makeQuery(null);
      Object.assign(existing, update.$set, { updatedAt: new Date() });
      return makeQuery(existing);
    };

    Job.create = async (payload) => {
      const job = makeJob(payload);
      jobs.set(String(job._id), job);
      return job;
    };

    Job.deleteOne = async (filter) => {
      const existing = Array.from(jobs.values()).find(
        (job) =>
          String(job._id) === String(filter._id) &&
          String(job.recruiterId) === String(filter.recruiterId)
      );
      if (!existing) return { deletedCount: 0 };
      jobs.delete(String(existing._id));
      return { deletedCount: 1 };
    };

    PortalApplication.find = (filter = {}) => {
      let list = Array.from(applications.values()).filter((application) => {
        if (
          filter.applicantId &&
          String(application.applicantId) !== String(filter.applicantId)
        ) {
          return false;
        }
        if (filter.jobId?.$in) {
          const ids = filter.jobId.$in.map(String);
          if (!ids.includes(String(application.jobId))) return false;
        }
        return true;
      });
      const query = {
        populate() {
          return query;
        },
        sort() {
          return query;
        },
        lean() {
          return Promise.resolve(list);
        },
      };
      return query;
    };

    PortalApplication.findOne = (filter) =>
      makeQuery(
        Array.from(applications.values()).find(
          (application) =>
            String(application.applicantId) === String(filter.applicantId) &&
            String(application.jobId) === String(filter.jobId)
        )
      );

    PortalApplication.findById = (id) =>
      makeQuery(applications.get(String(id)));

    PortalApplication.create = async (payload) => makeApplication(payload);

    PortalApplication.deleteMany = async (filter) => {
      let deletedCount = 0;
      for (const [id, application] of applications) {
        if (String(application.jobId) === String(filter.jobId)) {
          applications.delete(id);
          deletedCount += 1;
        }
      }
      return { deletedCount };
    };

    Object.defineProperty(mongoose.connection, 'readyState', {
      value: 1,
      configurable: true,
    });

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => {
    jobs.clear();
    applications.clear();
    users.clear();
    users.set(String(recruiter._id), recruiter);
    users.set(String(applicant._id), applicant);
  });

  after(async () => {
    Job.find = originalJobFind;
    Job.findById = originalJobFindById;
    Job.findOne = originalJobFindOne;
    Job.findOneAndUpdate = originalJobFindOneAndUpdate;
    Job.create = originalJobCreate;
    Job.deleteOne = originalJobDeleteOne;
    PortalApplication.find = originalApplicationFind;
    PortalApplication.findOne = originalApplicationFindOne;
    PortalApplication.findById = originalApplicationFindById;
    PortalApplication.create = originalApplicationCreate;
    PortalApplication.deleteMany = originalApplicationDeleteMany;
    User.findById = originalUserFindById;

    if (originalReadyStateDescriptor) {
      Object.defineProperty(
        mongoose.connection,
        'readyState',
        originalReadyStateDescriptor
      );
    }
    await new Promise((resolve) => server.close(resolve));
  });

  it('creates, edits, and deletes recruiter-owned job postings', async () => {
    const created = await request(baseUrl, 'POST', '/api/portal/jobs', {
      body: {
        companyName: 'Frigga Cloud',
        title: 'Frontend Developer',
        description: 'Build React applications.',
        location: 'Remote',
        employmentType: 'full-time',
        salary: '₹6–10 LPA',
        experience: '0–3 years',
      },
      headers: authHeaders(recruiter),
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.title, 'Frontend Developer');

    const jobId = created.body.data._id;
    const updated = await request(baseUrl, 'PATCH', `/api/portal/jobs/${jobId}`, {
      body: {
        title: 'Senior Frontend Developer',
        deadline: '2027-01-31T23:59:00.000Z',
      },
      headers: authHeaders(recruiter),
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.title, 'Senior Frontend Developer');

    const deleted = await request(baseUrl, 'DELETE', `/api/portal/jobs/${jobId}`, {
      headers: authHeaders(recruiter),
    });
    assert.equal(deleted.status, 200);
    assert.equal(jobs.has(String(jobId)), false);
  });

  it('allows applicant apply, status timing, and role authorization', async () => {
    const job = makeJob({
      recruiterId: recruiter._id,
      companyName: 'Frigga Cloud',
      title: 'React Developer',
      description: 'Build React applications.',
      location: 'Hyderabad',
      deadline: '2027-01-31T23:59:00.000Z',
    });
    jobs.set(String(job._id), job);

    const applied = await request(
      baseUrl,
      'POST',
      `/api/portal/jobs/${job._id}/apply`,
      {
        body: {},
        headers: authHeaders(applicant),
      }
    );
    assert.equal(applied.status, 201);
    assert.equal(applied.body.data.status, 'Applied');

    const duplicate = await request(
      baseUrl,
      'POST',
      `/api/portal/jobs/${job._id}/apply`,
      {
        body: {},
        headers: authHeaders(applicant),
      }
    );
    assert.equal(duplicate.status, 409);

    const applicationId = applied.body.data._id;
    const assessment = await request(
      baseUrl,
      'PATCH',
      `/api/portal/applications/${applicationId}/status`,
      {
        body: {
          status: 'Assessment',
          assessmentDate: '2027-01-15T10:30:00.000Z',
        },
        headers: authHeaders(recruiter),
      }
    );
    assert.equal(assessment.status, 200);
    assert.equal(assessment.body.data.status, 'Assessment');
    assert.deepEqual(
      assessment.body.data.statusHistory.map((entry) => entry.status),
      ['Applied', 'Assessment']
    );

    const applicantDenied = await request(
      baseUrl,
      'PATCH',
      `/api/portal/applications/${applicationId}/status`,
      {
        body: { status: 'Offered' },
        headers: authHeaders(applicant),
      }
    );
    assert.equal(applicantDenied.status, 403);

    const recruiterDenied = await request(
      baseUrl,
      'POST',
      `/api/portal/jobs/${job._id}/apply`,
      {
        body: {},
        headers: authHeaders(recruiter),
      }
    );
    assert.equal(recruiterDenied.status, 403);
  });

  it('rejects expired deadlines and removes applications on job deletion', async () => {
    const expiredJob = makeJob({
      recruiterId: recruiter._id,
      companyName: 'Frigga Cloud',
      title: 'Expired Role',
      description: 'Expired test role.',
      location: 'Remote',
      deadline: '2020-01-01T00:00:00.000Z',
    });
    jobs.set(String(expiredJob._id), expiredJob);

    const expired = await request(
      baseUrl,
      'POST',
      `/api/portal/jobs/${expiredJob._id}/apply`,
      {
        body: {},
        headers: authHeaders(applicant),
      }
    );
    assert.equal(expired.status, 404);

    const application = makeApplication({
      applicantId: applicant._id,
      jobId: expiredJob._id,
      statusHistory: [{ status: 'Applied', changedAt: new Date() }],
    });
    const deleted = await request(
      baseUrl,
      'DELETE',
      `/api/portal/jobs/${expiredJob._id}`,
      { headers: authHeaders(recruiter) }
    );
    assert.equal(deleted.status, 200);
    assert.equal(applications.has(String(application._id)), false);
  });
});
