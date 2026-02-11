import api from "@/lib/axios";

export interface Category {
    id: number;
    name: string;
    description?: string;
}

export const categoryService = {
    getAll: async () => {
        const response = await api.get<Category[]>('/categories');
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/categories', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/categories/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        await api.delete(`/categories/${id}`);
    }
};
