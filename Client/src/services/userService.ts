import { api } from './api';
import { User, APIResponse } from '../types';

export const userService = {
  getUsers: async (): Promise<APIResponse<User[]>> => {
    const response = await api.get<APIResponse<User[]>>('/users');
    return response.data;
  },

  updateUserRole: async (id: string, role: 'Admin' | 'Sales'): Promise<APIResponse<User>> => {
    const response = await api.put<APIResponse<User>>(`/users/${id}/role`, { role });
    return response.data;
  },
};
