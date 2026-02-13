import api from './api';

export interface User {
    id: number;
    name: string;
    email: string;
    role_id: number;
    location_id?: number | null;
    role?: { id: number; name: string };
    location?: { id: number; name: string };
    created_at: string;
}

export interface CreateUserPayload {
    name: string;
    email: string;
    password: string;
    role_id: number;
    location_id?: number | null;
}

export interface UpdateUserPayload extends Partial<CreateUserPayload> {}

export const userService = {
    getAll: async (params?: { page?: number; search?: string; role_id?: number }) => {
        const response = await api.get('/users', { params });
        return response.data;
    },
    
    getById: async (id: number) => {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    create: async (payload: CreateUserPayload) => {
        const response = await api.post('/users', payload);
        return response.data;
    },

    update: async (id: number, payload: UpdateUserPayload) => {
        const response = await api.put(`/users/${id}`, payload);
        return response.data;
    },

    delete: async (id: number) => {
        await api.delete(`/users/${id}`);
    }
};
