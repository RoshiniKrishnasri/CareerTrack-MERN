import { Router } from 'express';
import {
  applyToJob,
  createJob,
  deleteRecruiterJob,
  listApplicantApplications,
  listOpenJobs,
  listRecruiterApplications,
  listRecruiterJobs,
  updateApplicationStatus,
  updateRecruiterJob,
} from '../controllers/portalController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/jobs', listOpenJobs);
router.post('/jobs', authenticate, requireRole('recruiter'), createJob);
router.get('/jobs/mine', authenticate, requireRole('recruiter'), listRecruiterJobs);
router.patch(
  '/jobs/:jobId',
  authenticate,
  requireRole('recruiter'),
  updateRecruiterJob
);
router.delete(
  '/jobs/:jobId',
  authenticate,
  requireRole('recruiter'),
  deleteRecruiterJob
);
router.post(
  '/jobs/:jobId/apply',
  authenticate,
  requireRole('applicant'),
  applyToJob
);
router.get(
  '/applications/mine',
  authenticate,
  requireRole('applicant'),
  listApplicantApplications
);
router.get(
  '/applications/recruiter',
  authenticate,
  requireRole('recruiter'),
  listRecruiterApplications
);
router.patch(
  '/applications/:id/status',
  authenticate,
  requireRole('recruiter'),
  updateApplicationStatus
);

export default router;
