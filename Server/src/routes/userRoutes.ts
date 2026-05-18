import { Router } from 'express';
import { getAllUsers, updateUserRole } from '../controllers/userController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();

// Secure all user routes
router.use(protect);

router.route('/')
  .get(getAllUsers); // Both roles can see users list for lead assignment dropdown

router.route('/:id/role')
  .put(restrictTo('Admin'), updateUserRole); // Only Admins can modify roles

export default router;
