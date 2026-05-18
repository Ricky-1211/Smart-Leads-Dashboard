import { Schema, model, Document, Types } from 'mongoose';
import { IUser } from './User';

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Lost';
export type LeadSource = 'Website' | 'Instagram' | 'Referral';

export interface ILead extends Document {
  name: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  notes?: string;
  assignedTo?: Types.ObjectId | IUser | null;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    name: {
      type: String,
      required: [true, 'Lead name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Lead email is required'],
      lowercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['New', 'Contacted', 'Qualified', 'Lost'],
        message: '{VALUE} is not a valid status',
      },
      default: 'New',
      index: true,
    },
    source: {
      type: String,
      enum: {
        values: ['Website', 'Instagram', 'Referral'],
        message: '{VALUE} is not a valid source',
      },
      required: [true, 'Lead source is required'],
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound text index for powerful name/email backend search
leadSchema.index({ name: 'text', email: 'text' });

export const Lead = model<ILead>('Lead', leadSchema);
