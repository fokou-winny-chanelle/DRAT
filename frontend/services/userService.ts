import api from "@/lib/axios";

export interface User {
    id: number;
    name: string;
    email: string;
    role?: { id: number; name: string };
    role_id: number;
    location?: { id: number; name: string };
    location_id?: number;
    created_at: string;
}

export const userService = {
    getAll: async () => {
        const response = await api.get<User[]>('/users');
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/users', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        await api.delete(`/users/${id}`);
    }
};
