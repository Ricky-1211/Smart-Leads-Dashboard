import { Request, Response, NextFunction } from 'express';
import { Lead } from '../models/Lead';
import { buildLeadQuery } from '../utils/queryBuilder';
import { NotFoundError, ForbiddenError } from '../utils/errors';
import { asyncHandler } from '../utils/asyncHandler';

export const getAllLeads = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not identified'));
  }

  // 1. If user is Sales, scope lead results to their assigned leads
  const scopeAssignedTo = req.user.role === 'Sales' ? req.user._id.toString() : undefined;

  // 2. Build filter query, pagination offsets, and sorting
  const { query, sortOption, skip, limit, page } = buildLeadQuery({
    ...req.query,
    assignedTo: scopeAssignedTo,
  });

  // 3. Execute query with count & populate
  const total = await Lead.countDocuments(query);
  const leads = await Lead.find(query)
    .sort(sortOption)
    .skip(skip)
    .limit(limit)
    .populate('assignedTo', 'name email role');

  const pages = Math.ceil(total / limit);

  res.status(200).json({
    success: true,
    message: 'Leads fetched successfully',
    data: leads,
    meta: {
      total,
      page,
      pages,
      limit,
    },
  });
});

export const getLeadById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not identified'));
  }

  const lead = await Lead.findById(req.params.id).populate('assignedTo', 'name email role');
  
  if (!lead) {
    return next(new NotFoundError('Lead not found'));
  }

  // Enforcement: Sales can only view assigned leads
  if (req.user.role === 'Sales' && (!lead.assignedTo || lead.assignedTo._id.toString() !== req.user._id.toString())) {
    return next(new ForbiddenError('You do not have access to view this lead'));
  }

  res.status(200).json({
    success: true,
    message: 'Lead fetched successfully',
    data: lead,
  });
});

export const createLead = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not identified'));
  }

  const { name, email, status, source, notes, assignedTo } = req.body;

  // Set the default assignment for Sales users to themselves
  let targetAssignedTo = assignedTo;
  if (req.user.role === 'Sales') {
    targetAssignedTo = req.user._id.toString();
  }

  const lead = await Lead.create({
    name,
    email,
    status: status || 'New',
    source,
    notes,
    assignedTo: targetAssignedTo || null,
  });

  const populatedLead = await lead.populate('assignedTo', 'name email role');

  res.status(201).json({
    success: true,
    message: 'Lead created successfully',
    data: populatedLead,
  });
});

export const updateLead = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ForbiddenError('User not identified'));
  }

  let lead = await Lead.findById(req.params.id);

  if (!lead) {
    return next(new NotFoundError('Lead not found'));
  }

  // Enforcement: Sales can only update assigned leads
  if (req.user.role === 'Sales' && (!lead.assignedTo || lead.assignedTo.toString() !== req.user._id.toString())) {
    return next(new ForbiddenError('You do not have permission to modify this lead'));
  }

  // Enforcement: Sales users cannot reassign leads to someone else or modify assignment
  const updateData = { ...req.body };
  if (req.user.role === 'Sales') {
    delete updateData.assignedTo; // Prevent reassignment
  }

  lead = await Lead.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('assignedTo', 'name email role');

  res.status(200).json({
    success: true,
    message: 'Lead updated successfully',
    data: lead,
  });
});

export const deleteLead = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  // Only Admins can delete leads (already reinforced in routing middlewares, but added here as double security)
  if (req.user?.role !== 'Admin') {
    return next(new ForbiddenError('Only administrators can delete leads'));
  }

  const lead = await Lead.findByIdAndDelete(req.params.id);

  if (!lead) {
    return next(new NotFoundError('Lead not found'));
  }

  res.status(200).json({
    success: true,
    message: 'Lead deleted successfully',
    data: { id: req.params.id },
  });
});
