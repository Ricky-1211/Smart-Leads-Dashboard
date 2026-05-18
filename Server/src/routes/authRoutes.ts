import { Router } from 'express';
import { register, login, refresh, logout, getMe } from '../controllers/authController';
import { validateRequest } from '../middlewares/validationMiddleware';
import { registerSchema, loginSchema } from '../validators/authSchemas';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
