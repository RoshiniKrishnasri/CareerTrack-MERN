import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import connectDB from '../config/db.js';
import Application from '../models/Application.js';

const request = (baseUrl, method, reqPath, { body, rawBody, headers = {} } = {}) =>
  new Promise((resolve, reject) => {
    const payload =
      rawBody !== undefined
        ? rawBody
        : body !== undefined
          ? JSON.stringify(body)
          : undefined;

    const req = http.request(
      `${baseUrl}${reqPath}`,
      {
        method,
        headers: {
          ...(payload !== undefined
            ? {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
              }
            : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk.toString();
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body:
              data && res.headers['content-type']?.includes('application/json')
                ? JSON.parse(data)
                : data || null,
          });
        });
      }
    );

    req.on('error', reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });

describe('CareerTrack Backend API & Database Guards', () => {
  let server;
  let baseUrl;
  const store = new Map();

  const originalFind = Application.find;
  const originalFindById = Application.findById;
  const originalCreate = Application.create;
  const originalFindByIdAndUpdate = Application.findByIdAndUpdate;
  const originalFindByIdAndDelete = Application.findByIdAndDelete;
  const originalAggregate = Application.aggregate;
  const originalCountDocuments = Application.countDocuments;
  const originalReadyStateDescriptor = Object.getOwnPropertyDescriptor(
    mongoose.connection,
    'readyState'
  );

  const setMockReadyState = (state) => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      value: state,
      configurable: true,
    });
  };

  before(async () => {
    Application.find = (filter = {}) => {
      let sortObj = { createdAt: -1 };
      let limitCount = null;
      const chain = {
        sort(s) {
          sortObj = s;
          return chain;
        },
        limit(n) {
          limitCount = n;
          return chain;
        },
        async lean() {
          let list = Array.from(store.values()).filter((doc) => {
            if (filter.status && doc.status !== filter.status) return false;
            if (filter.employmentType && doc.employmentType !== filter.employmentType) {
              return false;
            }
            if (filter.$or) {
              const matched = filter.$or.some((clause) => {
                const [[field, pattern]] = Object.entries(clause);
                return pattern.test(doc[field] || '');
              });
              if (!matched) return false;
            }
            return true;
          });

          const [[field, dir]] = Object.entries(sortObj);
          list.sort((a, b) => {
            const av = a[field];
            const bv = b[field];
            if (av instanceof Date && bv instanceof Date) {
              return (av.getTime() - bv.getTime()) * dir;
            }
            return String(av || '').localeCompare(String(bv || '')) * dir;
          });

          if (limitCount !== null) {
            list = list.slice(0, limitCount);
          }

          return list;
        },
      };
      return chain;
    };

    Application.findById = (id) => ({
      async lean() {
        return store.get(String(id)) || null;
      },
    });

    Application.create = async (payload) => {
      const doc = new Application(payload);
      await doc.validate();
      const obj = doc.toObject();
      obj.createdAt = new Date();
      obj.updatedAt = new Date();
      store.set(String(obj._id), obj);
      return obj;
    };

    Application.findByIdAndUpdate = async (id, payload, opts = {}) => {
      const existing = store.get(String(id));
      if (!existing) return null;
      const doc = new Application({ ...existing, ...payload });
      if (opts.runValidators) {
        await doc.validate();
      }
      const obj = doc.toObject();
      obj._id = existing._id;
      obj.createdAt = existing.createdAt;
      obj.updatedAt = new Date();
      store.set(String(id), obj);
      return obj;
    };

    Application.findByIdAndDelete = async (id) => {
      const existing = store.get(String(id));
      if (!existing) return null;
      store.delete(String(id));
      return existing;
    };

    Application.aggregate = async (pipeline) => {
      const groupField = pipeline?.[0]?.$group?._id?.replace('$', '');
      const counts = new Map();
      for (const doc of store.values()) {
        const key = doc[groupField];
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      return Array.from(counts.entries()).map(([_id, count]) => ({ _id, count }));
    };

    Application.countDocuments = async () => store.size;

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  beforeEach(() => {
    store.clear();
    setMockReadyState(1);
  });

  after(async () => {
    Application.find = originalFind;
    Application.findById = originalFindById;
    Application.create = originalCreate;
    Application.findByIdAndUpdate = originalFindByIdAndUpdate;
    Application.findByIdAndDelete = originalFindByIdAndDelete;
    Application.aggregate = originalAggregate;
    Application.countDocuments = originalCountDocuments;

    if (originalReadyStateDescriptor) {
      Object.defineProperty(
        mongoose.connection,
        'readyState',
        originalReadyStateDescriptor
      );
    }

    await new Promise((resolve) => server.close(resolve));
  });

  it('validates MONGO_URI configuration before connecting to MongoDB Atlas', async () => {
    const savedMongoUri = process.env.MONGO_URI;
    const savedMongodbUri = process.env.MONGODB_URI;

    try {
      delete process.env.MONGO_URI;
      delete process.env.MONGODB_URI;
      await assert.rejects(() => connectDB(), /Missing MONGO_URI/);

      process.env.MONGO_URI = 'https://not-a-mongo-uri.example.com';
      await assert.rejects(() => connectDB(), /Invalid MONGO_URI format/);

      process.env.MONGO_URI =
        'mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER/careertrack';
      await assert.rejects(() => connectDB(), /still contains placeholder values/);
    } finally {
      if (savedMongoUri !== undefined) process.env.MONGO_URI = savedMongoUri;
      else delete process.env.MONGO_URI;

      if (savedMongodbUri !== undefined) process.env.MONGODB_URI = savedMongodbUri;
      else delete process.env.MONGODB_URI;
    }
  });

  it('redirects GET / to the portal and returns database readiness on GET /api/health', async () => {
    const rootRes = await request(baseUrl, 'GET', '/');
    assert.equal(rootRes.status, 302);
    assert.equal(rootRes.headers.location, '/portal');

    const healthUp = await request(baseUrl, 'GET', '/api/health');
    assert.equal(healthUp.status, 200);
    assert.equal(healthUp.body.database.connected, true);

    setMockReadyState(0);
    const healthDown = await request(baseUrl, 'GET', '/api/health');
    assert.equal(healthDown.status, 200);
    assert.equal(healthDown.body.database.connected, false);

    const guardRes = await request(baseUrl, 'GET', '/api/applications');
    assert.equal(guardRes.status, 503);
    assert.equal(guardRes.body.success, false);
  });

  it('enforces CORS origin policy with 403 and handles unknown routes with 404', async () => {
    const corsBlocked = await request(baseUrl, 'GET', '/api/health', {
      headers: { Origin: 'https://unauthorized.example.com' },
    });
    assert.equal(corsBlocked.status, 403);
    assert.equal(corsBlocked.body.success, false);

    const notFoundRes = await request(baseUrl, 'GET', '/api/does-not-exist');
    assert.equal(notFoundRes.status, 404);
    assert.equal(notFoundRes.body.success, false);
  });

  it('creates, retrieves, searches, filters, sorts, updates, and deletes applications', async () => {
    const createOne = await request(baseUrl, 'POST', '/api/applications', {
      body: {
        companyName: 'Stripe',
        jobRole: 'Software Developer Intern',
        employmentType: 'internship',
        salary: 9500,
        applicationDate: '2026-12-10',
        status: 'Applied',
        jobLink: 'https://stripe.com/jobs/1',
        location: 'Remote',
      },
    });
    assert.equal(createOne.status, 201);
    assert.equal(createOne.body.data.companyName, 'Stripe');
    const id1 = createOne.body.data._id;

    const createTwo = await request(baseUrl, 'POST', '/api/applications', {
      body: {
        companyName: 'Vercel',
        jobRole: 'Frontend Engineer Intern',
        employmentType: 'internship',
        applicationDate: '2026-12-15',
        status: 'Interview',
        interviewDate: '2026-12-22',
      },
    });
    assert.equal(createTwo.status, 201);
    const id2 = createTwo.body.data._id;

    const allRes = await request(baseUrl, 'GET', '/api/applications');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.count, 2);

    const searchByCompany = await request(baseUrl, 'GET', '/api/applications?search=stripe');
    assert.equal(searchByCompany.status, 200);
    assert.equal(searchByCompany.body.count, 1);

    const searchByRole = await request(baseUrl, 'GET', '/api/applications?search=frontend');
    assert.equal(searchByRole.status, 200);
    assert.equal(searchByRole.body.data[0].companyName, 'Vercel');

    const filterByStatus = await request(baseUrl, 'GET', '/api/applications?status=Interview');
    assert.equal(filterByStatus.status, 200);
    assert.equal(filterByStatus.body.count, 1);

    const sortAsc = await request(baseUrl, 'GET', '/api/applications?sort=applied_asc');
    assert.equal(sortAsc.status, 200);
    assert.equal(sortAsc.body.data[0].companyName, 'Stripe');

    const sortDesc = await request(baseUrl, 'GET', '/api/applications?sort=applied_desc');
    assert.equal(sortDesc.status, 200);
    assert.equal(sortDesc.body.data[0].companyName, 'Vercel');

    const singleRes = await request(baseUrl, 'GET', `/api/applications/${id1}`);
    assert.equal(singleRes.status, 200);
    assert.equal(singleRes.body.data.jobRole, 'Software Developer Intern');

    const statsRes = await request(baseUrl, 'GET', '/api/applications/stats');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.total, 2);
    assert.equal(statsRes.body.data.byStatus.Interview, 1);

    const updateRes = await request(baseUrl, 'PUT', `/api/applications/${id1}`, {
      body: {
        status: 'Shortlisted',
        interviewDate: '2026-12-20',
        notes: 'Technical screen booked.',
      },
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, 'Shortlisted');
    assert.equal(updateRes.body.data.notes, 'Technical screen booked.');

    const deleteRes = await request(baseUrl, 'DELETE', `/api/applications/${id2}`);
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.data.id, id2);

    const afterDelete = await request(baseUrl, 'GET', '/api/applications');
    assert.equal(afterDelete.body.count, 1);
  });

  it('rejects invalid payloads, invalid ObjectIds, and handles missing records', async () => {
    const missingRequired = await request(baseUrl, 'POST', '/api/applications', {
      body: {},
    });
    assert.equal(missingRequired.status, 400);

    const invalidSalaryBool = await request(baseUrl, 'POST', '/api/applications', {
      body: { companyName: 'Acme', jobRole: 'Dev', salary: true },
    });
    assert.equal(invalidSalaryBool.status, 400);

    const invalidSalaryNeg = await request(baseUrl, 'POST', '/api/applications', {
      body: { companyName: 'Acme', jobRole: 'Dev', salary: -50 },
    });
    assert.equal(invalidSalaryNeg.status, 400);

    const invalidUrl = await request(baseUrl, 'POST', '/api/applications', {
      body: { companyName: 'Acme', jobRole: 'Dev', jobLink: 'ftp://bad' },
    });
    assert.equal(invalidUrl.status, 400);

    const badJson = await request(baseUrl, 'POST', '/api/applications', {
      rawBody: '{invalid',
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.message, 'Invalid JSON request payload.');

    const invalidIdGet = await request(baseUrl, 'GET', '/api/applications/bad-id');
    assert.equal(invalidIdGet.status, 400);
    assert.equal(invalidIdGet.body.message, 'Invalid application ID format.');

    const invalidIdNonHex = await request(
      baseUrl,
      'DELETE',
      '/api/applications/123456789012'
    );
    assert.equal(invalidIdNonHex.status, 400);

    const missingId = '507f1f77bcf86cd799439011';
    const notFoundGet = await request(baseUrl, 'GET', `/api/applications/${missingId}`);
    assert.equal(notFoundGet.status, 404);

    const notFoundPut = await request(baseUrl, 'PUT', `/api/applications/${missingId}`, {
      body: { status: 'Offered' },
    });
    assert.equal(notFoundPut.status, 404);

    const notFoundDelete = await request(
      baseUrl,
      'DELETE',
      `/api/applications/${missingId}`
    );
    assert.equal(notFoundDelete.status, 404);
  });
});
