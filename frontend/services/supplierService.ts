import api from './api';

export interface Supplier {
    id: number;
    name: string;
    contact_person?: string;
    contact_email?: string;
    contact_phone?: string;
    address?: string;
    created_at: string;
}

export interface CreateSupplierPayload {
    name: string;
    contact_person?: string;
    contact_email?: string;
    contact_phone?: string;
    address?: string;
}

export interface UpdateSupplierPayload extends Partial<CreateSupplierPayload> {}

export const supplierService = {
    getAll: async (params?: { page?: number; search?: string; all?: boolean }) => {
        const response = await api.get('/suppliers', { params });
        return response.data;
    },

    create: async (payload: CreateSupplierPayload) => {
        const response = await api.post('/suppliers', payload);
        return response.data;
    },

    update: async (id: number, payload: UpdateSupplierPayload) => {
        const response = await api.put(`/suppliers/${id}`, payload);
        return response.data;
    },

    delete: async (id: number) => {
        await api.delete(`/suppliers/${id}`);
    }
};
