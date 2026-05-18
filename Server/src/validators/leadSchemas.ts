import { z } from 'zod';

// MongoDB ObjectId regex helper
const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createLeadSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Lead name is required',
    }).min(2, 'Name must be at least 2 characters'),
    email: z.string({
      required_error: 'Lead email is required',
    }).email('Invalid email address'),
    status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']).optional(),
    source: z.enum(['Website', 'Instagram', 'Referral'], {
      required_error: 'Lead source is required',
    }),
    notes: z.string().optional(),
    assignedTo: z.string().regex(objectIdRegex, 'Invalid User ID').nullable().optional(),
  }),
});

export const updateLeadSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    email: z.string().email('Invalid email address').optional(),
    status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']).optional(),
    source: z.enum(['Website', 'Instagram', 'Referral']).optional(),
    notes: z.string().optional(),
    assignedTo: z.string().regex(objectIdRegex, 'Invalid User ID').nullable().optional(),
  }),
});
