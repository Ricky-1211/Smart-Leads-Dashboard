import { api } from './api';
import { AuthData, APIResponse } from '../types';

export const authService = {
  login: async (credentials: any): Promise<APIResponse<AuthData>> => {
    const response = await api.post<APIResponse<AuthData>>('/auth/login', credentials);
    return response.data;
  },

  register: async (userData: any): Promise<APIResponse<AuthData>> => {
    const response = await api.post<APIResponse<AuthData>>('/auth/register', userData);
    return response.data;
  },

  logout: async (): Promise<APIResponse<null>> => {
    const response = await api.post<APIResponse<null>>('/auth/logout');
    return response.data;
  },

  getMe: async (): Promise<APIResponse<{ user: any }>> => {
    const response = await api.get<APIResponse<{ user: any }>>('/auth/me');
    return response.data;
  },
};
