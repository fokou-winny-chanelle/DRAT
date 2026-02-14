import api from './api';

export interface StockMovement {
    id: number;
    product_id: number;
    product?: { name: string; sku: string };
    type: 'in' | 'out' | 'transfer' | 'audit';
    quantity: number;
    reason?: string;
    reference_id?: number; // PO ID or Sales ID
    created_at: string;
    user?: { name: string };
    location_id?: number;
    location?: { name: string };
}

export interface StockAdjustmentPayload {
    product_id: number;
    type: 'in' | 'out';
    quantity: number;
    reason: string;
    location_id?: number;
}

export const stockService = {
    getMovements: async (params?: { page?: number; product_id?: number; type?: string }) => {
        const response = await api.get('/stock-movements', { params });
        return response.data;
    },

    adjust: async (payload: StockAdjustmentPayload) => {
        const response = await api.post('/stock-adjustments', payload);
        return response.data;
    }
};
