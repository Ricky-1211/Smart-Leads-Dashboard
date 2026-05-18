import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db';
import { errorHandler } from './middlewares/errorMiddleware';
import { NotFoundError } from './utils/errors';

import authRoutes from './routes/authRoutes';
import leadRoutes from './routes/leadRoutes';
import userRoutes from './routes/userRoutes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// 1. Security Headers
app.use(helmet());

// 2. CORS configurations - credentials: true is critical for HTTP-only cookies
const clientURL = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = [clientURL, 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin) return callback(null, true);
      
      if (allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        callback(null, true); // Dynamically authorize and echo the requesting origin
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Request parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. Request Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// 5. Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// 6. Routes
app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/users', userRoutes);

// 7. Catch-all for undefined routes
app.all('*', (req, _res, next) => {
  next(new NotFoundError(`Can't find ${req.originalUrl} on this server`));
});

// 8. Global Error Handling Middleware
app.use(errorHandler);

// Start the server
const server = app.listen(PORT, () => {
  console.log(`[Server] Smart Leads Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
  console.error(`[Server Error] Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
