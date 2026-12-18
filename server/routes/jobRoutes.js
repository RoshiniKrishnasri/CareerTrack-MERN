import { Router } from 'express';
import {
  createJobApplication,
  deleteJobApplication,
  getApplicationStats,
  getJobApplicationById,
  getJobApplications,
  updateJobApplication,
} from '../controllers/jobController.js';
import validateObjectId from '../middleware/validateObjectId.js';

const router = Router();

router.get('/stats', getApplicationStats);
router.route('/').get(getJobApplications).post(createJobApplication);

router
  .route('/:id')
  .all(validateObjectId)
  .get(getJobApplicationById)
  .put(updateJobApplication)
  .patch(updateJobApplication)
  .delete(deleteJobApplication);

export default router;
