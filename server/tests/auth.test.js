import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import { after, before, beforeEach, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import app from '../app.js';
import { signAuthToken } from '../middleware/auth.js';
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

describe('CareerTrack Portal Authentication', () => {
  let server;
  let baseUrl;
  let sequence = 0;
  const store = new Map();

  const originalFindOne = User.findOne;
  const originalFindById = User.findById;
  const originalCreate = User.create;
  const originalReadyStateDescriptor = Object.getOwnPropertyDescriptor(
    mongoose.connection,
    'readyState'
  );

  const makeQuery = (value) => {
    const query = {
      select() {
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

  const makeUser = async (payload) => {
    const user = {
      _id: new mongoose.Types.ObjectId(),
      name: payload.name,
      email: payload.email,
      role: payload.role,
      companyName: payload.companyName || '',
      emailVerified: payload.emailVerified !== false,
      isActive: payload.isActive !== false,
      passwordChangedAt: null,
      resetPasswordTokenHash: undefined,
      resetPasswordExpires: undefined,
      password: await bcrypt.hash(payload.password, 12),
      async comparePassword(candidate) {
        return bcrypt.compare(candidate, this.password);
      },
      async save() {
        if (!this.password.startsWith('$2')) {
          this.password = await bcrypt.hash(this.password, 12);
        }
        store.set(this.email, this);
        return this;
      },
    };
    store.set(user.email, user);
    return user;
  };

  before(async () => {
    process.env.EMAIL_TRANSPORT = 'json';
    process.env.JWT_SECRET = 'auth-test-secret';

    User.findOne = (filter) =>
      makeQuery(
        filter.resetPasswordTokenHash
          ? Array.from(store.values()).find(
              (user) =>
                user.resetPasswordTokenHash === filter.resetPasswordTokenHash &&
                user.resetPasswordExpires > filter.resetPasswordExpires.$gt
            )
          : store.get(filter.email)
      );

    User.findById = (id) =>
      makeQuery(
        Array.from(store.values()).find((user) => String(user._id) === String(id))
      );

    User.create = async (payload) => makeUser(payload);

    Object.defineProperty(mongoose.connection, 'readyState', {
      value: 1,
      configurable: true,
    });

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  beforeEach(() => {
    store.clear();
    sequence += 1;
  });

  after(async () => {
    User.findOne = originalFindOne;
    User.findById = originalFindById;
    User.create = originalCreate;
    if (originalReadyStateDescriptor) {
      Object.defineProperty(
        mongoose.connection,
        'readyState',
        originalReadyStateDescriptor
      );
    }
    await new Promise((resolve) => server.close(resolve));
  });

  it('registers applicants and recruiters with role-specific fields', async () => {
    const applicant = await request(baseUrl, 'POST', '/api/auth/register', {
      body: {
        name: 'Applicant User',
        email: `applicant-${sequence}@example.com`,
        password: 'Applicant1',
        confirmPassword: 'Applicant1',
        role: 'applicant',
      },
    });
    assert.equal(applicant.status, 201);
    assert.equal(applicant.body.data.user.role, 'applicant');

    const recruiter = await request(baseUrl, 'POST', '/api/auth/register', {
      body: {
        name: 'Recruiter User',
        companyName: 'Frigga Cloud',
        email: `recruiter-${sequence}@example.com`,
        password: 'Recruiter1',
        confirmPassword: 'Recruiter1',
        role: 'recruiter',
      },
    });
    assert.equal(recruiter.status, 201);
    assert.equal(recruiter.body.data.user.role, 'recruiter');
    assert.equal(recruiter.body.data.user.companyName, 'Frigga Cloud');
  });

  it('logs in only when email, password, and role match', async () => {
    const email = `login-${sequence}@example.com`;
    await makeUser({
      name: 'Applicant',
      email,
      password: 'Applicant1',
      role: 'applicant',
    });

    const success = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email, password: 'Applicant1', role: 'applicant' },
    });
    assert.equal(success.status, 200);

    const wrongPassword = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email, password: 'WrongPass1', role: 'applicant' },
    });
    assert.equal(wrongPassword.status, 401);
    assert.equal(wrongPassword.body.message, 'Invalid email or password.');

    const roleMismatch = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email, password: 'Applicant1', role: 'recruiter' },
    });
    assert.equal(roleMismatch.status, 401);

    const unregistered = await request(baseUrl, 'POST', '/api/auth/login', {
      body: {
        email: `missing-${sequence}@example.com`,
        password: 'Applicant1',
        role: 'applicant',
      },
    });
    assert.equal(unregistered.status, 401);
    assert.equal(unregistered.body.message, 'Invalid email or password.');

    const disabledEmail = `disabled-${sequence}@example.com`;
    await makeUser({
      name: 'Disabled User',
      email: disabledEmail,
      password: 'Applicant1',
      role: 'applicant',
      isActive: false,
    });
    const disabled = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email: disabledEmail, password: 'Applicant1', role: 'applicant' },
    });
    assert.equal(disabled.status, 401);

    const unverifiedEmail = `unverified-${sequence}@example.com`;
    await makeUser({
      name: 'Unverified User',
      email: unverifiedEmail,
      password: 'Applicant1',
      role: 'applicant',
      emailVerified: false,
    });
    const unverified = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email: unverifiedEmail, password: 'Applicant1', role: 'applicant' },
    });
    assert.equal(unverified.status, 401);
  });

  it('rejects weak passwords and mismatched confirmations', async () => {
    const weak = await request(baseUrl, 'POST', '/api/auth/register', {
      body: {
        name: 'Weak Password',
        email: `weak-${sequence}@example.com`,
        password: 'lowercase1',
        confirmPassword: 'lowercase1',
        role: 'applicant',
      },
    });
    assert.equal(weak.status, 400);

    const mismatch = await request(baseUrl, 'POST', '/api/auth/register', {
      body: {
        name: 'Mismatch',
        email: `mismatch-${sequence}@example.com`,
        password: 'Applicant1',
        confirmPassword: 'Applicant2',
        role: 'applicant',
      },
    });
    assert.equal(mismatch.status, 400);
  });

  it('returns a generic password recovery response for registered and unknown emails', async () => {
    const email = `forgot-${sequence}@example.com`;
    await makeUser({
      name: 'Forgot User',
      email,
      password: 'Applicant1',
      role: 'applicant',
    });

    const registered = await request(baseUrl, 'POST', '/api/auth/forgot-password', {
      body: { email },
    });
    const unknown = await request(baseUrl, 'POST', '/api/auth/forgot-password', {
      body: { email: `missing-${sequence}@example.com` },
    });

    assert.equal(registered.status, 200);
    assert.equal(unknown.status, 200);
    assert.equal(registered.body.message, unknown.body.message);
    assert.ok(store.get(email).resetPasswordTokenHash);
  });

  it('resets a password once, rejects expiry, and invalidates existing sessions', async () => {
    const email = `reset-${sequence}@example.com`;
    const user = await makeUser({
      name: 'Reset User',
      email,
      password: 'OldPassword1',
      role: 'applicant',
    });
    const token = 'secure-reset-token';
    user.resetPasswordTokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    const reset = await request(
      baseUrl,
      'POST',
      `/api/auth/reset-password/${token}`,
      {
        body: { password: 'NewPassword1', confirmPassword: 'NewPassword1' },
      }
    );
    assert.equal(reset.status, 200);
    assert.equal(await user.comparePassword('NewPassword1'), true);
    assert.equal(user.resetPasswordTokenHash, undefined);

    const reused = await request(
      baseUrl,
      'POST',
      `/api/auth/reset-password/${token}`,
      {
        body: { password: 'AnotherPassword1', confirmPassword: 'AnotherPassword1' },
      }
    );
    assert.equal(reused.status, 400);

    const expiredToken = 'expired-reset-token';
    user.resetPasswordTokenHash = crypto
      .createHash('sha256')
      .update(expiredToken)
      .digest('hex');
    user.resetPasswordExpires = new Date(Date.now() - 1000);
    const expired = await request(
      baseUrl,
      'POST',
      `/api/auth/reset-password/${expiredToken}`,
      {
        body: { password: 'AnotherPassword1', confirmPassword: 'AnotherPassword1' },
      }
    );
    assert.equal(expired.status, 400);

    const oldSession = signAuthToken(user);
    user.passwordChangedAt = new Date(Date.now() + 1000);
    const session = await request(baseUrl, 'GET', '/api/auth/me', {
      headers: { Authorization: `Bearer ${oldSession}` },
    });
    assert.equal(session.status, 401);
  });

  it('denies cross-role portal routes at the backend', async () => {
    const applicant = await makeUser({
      name: 'Applicant',
      email: `applicant-role-${sequence}@example.com`,
      password: 'Applicant1',
      role: 'applicant',
    });
    const recruiter = await makeUser({
      name: 'Recruiter',
      email: `recruiter-role-${sequence}@example.com`,
      password: 'Recruiter1',
      role: 'recruiter',
      companyName: 'Frigga Cloud',
    });

    const recruiterOnApplicantRoute = await request(
      baseUrl,
      'GET',
      '/api/portal/applications/mine',
      { headers: { Authorization: `Bearer ${signAuthToken(recruiter)}` } }
    );
    const applicantOnRecruiterRoute = await request(
      baseUrl,
      'GET',
      '/api/portal/applications/recruiter',
      { headers: { Authorization: `Bearer ${signAuthToken(applicant)}` } }
    );

    assert.equal(recruiterOnApplicantRoute.status, 403);
    assert.equal(applicantOnRecruiterRoute.status, 403);
  });

  it('rate limits login after 10 requests', async () => {
    const email = `ratelimit-login-${sequence}@example.com`;
    await makeUser({
      name: 'Rate Limit User',
      email,
      password: 'Applicant1',
      role: 'applicant',
    });

    for (let i = 0; i < 10; i++) {
      const res = await request(baseUrl, 'POST', '/api/auth/login', {
        body: { email, password: 'Applicant1', role: 'applicant' },
        headers: { 'x-test-key': `login-${sequence}` },
      });
      assert.notEqual(res.status, 429, `Request ${i + 1} should not be rate limited`);
    }

    const limited = await request(baseUrl, 'POST', '/api/auth/login', {
      body: { email, password: 'Applicant1', role: 'applicant' },
      headers: { 'x-test-key': `login-${sequence}` },
    });
    assert.equal(limited.status, 429);
    assert.equal(limited.body.success, false);
    assert.equal(limited.body.message, 'Too many requests. Please try again later.');
  });

  it('rate limits forgot-password after 5 requests', async () => {
    const email = `ratelimit-forgot-${sequence}@example.com`;
    await makeUser({
      name: 'Rate Limit Forgot',
      email,
      password: 'Applicant1',
      role: 'applicant',
    });

    for (let i = 0; i < 5; i++) {
      const res = await request(baseUrl, 'POST', '/api/auth/forgot-password', {
        body: { email },
        headers: { 'x-test-key': `forgot-${sequence}` },
      });
      assert.notEqual(res.status, 429, `Request ${i + 1} should not be rate limited`);
    }

    const limited = await request(baseUrl, 'POST', '/api/auth/forgot-password', {
      body: { email },
      headers: { 'x-test-key': `forgot-${sequence}` },
    });
    assert.equal(limited.status, 429);
    assert.equal(limited.body.success, false);
    assert.equal(limited.body.message, 'Too many requests. Please try again later.');
  });
});