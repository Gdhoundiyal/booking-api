import { Router } from 'express';
import {
  createSession,
  getAvailableSessions,
  bookSession,
  completeSession,
} from '../controllers/sessionController';

const router = Router();

// NOTE: /available must be registered before any '/:id' style routes
// so Express doesn't try to treat "available" as an :id value.
router.get('/available', getAvailableSessions);

router.post('/', createSession);
router.post('/:id/book', bookSession);
router.patch('/:id/complete', completeSession);

export default router;
