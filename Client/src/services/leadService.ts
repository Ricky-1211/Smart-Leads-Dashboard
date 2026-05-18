import { api } from './api';
import { Lead, APIResponse, QueryFilters } from '../types';

export const leadService = {
  getLeads: async (filters: QueryFilters): Promise<APIResponse<Lead[]>> => {
    const params = new URLSearchParams();
    
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.source && filters.source !== 'all') params.append('source', filters.source);
    if (filters.search) params.append('search', filters.search);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await api.get<APIResponse<Lead[]>>(`/leads?${params.toString()}`);
    return response.data;
  },

  getLeadById: async (id: string): Promise<APIResponse<Lead>> => {
    const response = await api.get<APIResponse<Lead>>(`/leads/${id}`);
    return response.data;
  },

  createLead: async (leadData: Partial<Lead>): Promise<APIResponse<Lead>> => {
    const response = await api.post<APIResponse<Lead>>('/leads', leadData);
    return response.data;
  },

  updateLead: async (id: string, leadData: Partial<Lead>): Promise<APIResponse<Lead>> => {
    const response = await api.put<APIResponse<Lead>>(`/leads/${id}`, leadData);
    return response.data;
  },

  deleteLead: async (id: string): Promise<APIResponse<{ id: string }>> => {
    const response = await api.delete<APIResponse<{ id: string }>>(`/leads/${id}`);
    return response.data;
  },
};
