import api from './api';

export interface PurchaseOrder {
    id: number;
    supplier_id: number;
    supplier?: { name: string };
    status: 'pending' | 'ordered' | 'received' | 'cancelled';
    total_amount: number;
    order_date: string;
    expected_date?: string;
    items?: PurchaseOrderItem[];
    created_at: string;
}

export interface PurchaseOrderItem {
    id: number;
    product_id: number;
    product?: { name: string; unit: string };
    quantity: number;
    unit_cost: number;
    total_cost: number;
}

export interface CreatePOPayload {
    supplier_id: number;
    expected_date?: string;
    items: {
        product_id: number;
        quantity: number;
        unit_cost: number;
    }[];
}

export const purchaseOrderService = {
    getAll: async (params?: { page?: number; status?: string }) => {
        const response = await api.get('/purchase-orders', { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/purchase-orders/${id}`);
        return response.data;
    },

    create: async (payload: CreatePOPayload) => {
        const response = await api.post('/purchase-orders', payload);
        return response.data;
    },

    updateStatus: async (id: number, status: string) => {
        const response = await api.patch(`/purchase-orders/${id}/status`, { status });
        return response.data;
    }
};
