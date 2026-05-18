import { FilterQuery } from 'mongoose';
import { ILead } from '../models/Lead';

export interface LeadQueryOptions {
  status?: string;
  source?: string;
  search?: string;
  sort?: string;
  page?: string;
  limit?: string;
  assignedTo?: string; // Restricts Sales users to assigned leads
}

export const buildLeadQuery = (options: LeadQueryOptions) => {
  const query: FilterQuery<ILead> = {};

  // 1. Enforce scoping for Sales users (assignedTo)
  if (options.assignedTo) {
    query.assignedTo = options.assignedTo;
  }

  // 2. Status Filter
  if (options.status && options.status !== 'all') {
    query.status = options.status;
  }

  // 3. Source Filter
  if (options.source && options.source !== 'all') {
    query.source = options.source;
  }

  // 4. Search Filter (fuzzy search by Name or Email)
  if (options.search && options.search.trim() !== '') {
    const searchRegex = new RegExp(options.search.trim(), 'i');
    query.$or = [
      { name: searchRegex },
      { email: searchRegex },
    ];
  }

  // 5. Sorting
  let sortOption: any = { createdAt: -1 }; // Default: Latest
  if (options.sort === 'oldest') {
    sortOption = { createdAt: 1 };
  } else if (options.sort === 'latest') {
    sortOption = { createdAt: -1 };
  }

  // 6. Pagination Calculations
  const page = Math.max(1, parseInt(options.page || '1', 10));
  const limit = Math.max(1, parseInt(options.limit || '10', 10));
  const skip = (page - 1) * limit;

  return {
    query,
    sortOption,
    skip,
    limit,
    page,
  };
};
