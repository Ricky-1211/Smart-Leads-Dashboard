import { Router } from 'express';
import {
  getAllLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
} from '../controllers/leadController';
import { validateRequest } from '../middlewares/validationMiddleware';
import { createLeadSchema, updateLeadSchema } from '../validators/leadSchemas';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

// Secure all lead routes
router.use(protect);

router.route('/')
  .get(getAllLeads)
  .post(validateRequest(createLeadSchema), createLead);

router.route('/:id')
  .get(getLeadById)
  .put(validateRequest(updateLeadSchema), updateLead)
  .delete(restrictTo('Admin'), deleteLead); // Admin only delete

export default router;
