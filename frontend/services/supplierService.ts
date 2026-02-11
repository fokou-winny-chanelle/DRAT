import api from "@/lib/axios";

export interface Supplier {
    id: number;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    created_at: string;
}

export const supplierService = {
    getAll: async () => {
        const response = await api.get<Supplier[]>('/suppliers');
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/suppliers', data);
        return response.data;
    },
    update: async (id: number, data: any) => {
        const response = await api.put(`/suppliers/${id}`, data);
        return response.data;
    },
    delete: async (id: number) => {
        await api.delete(`/suppliers/${id}`);
    }
};
