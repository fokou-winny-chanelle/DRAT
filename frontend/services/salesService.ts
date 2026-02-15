import api from './api';

export interface Sale {
    id: number;
    invoice_number: string;
    total_amount: number;
    payment_method: 'cash' | 'card' | 'transfer';
    status: 'completed' | 'pending' | 'cancelled';
    created_at: string;
    items?: SaleItem[];
}

export interface SaleItem {
    product_id: number;
    quantity: number;
    unit_price: number;
    total_price: number;
    product_name?: string;
}

export interface CreateSalePayload {
    items: {
        product_id: number;
        quantity: number;
        unit_price: number;
    }[];
    payment_method: 'cash' | 'card' | 'transfer';
    total_amount: number; // For validation
}

export const salesService = {
    create: async (payload: CreateSalePayload) => {
        const response = await api.post('/sales', payload);
        return response.data;
    },
    
    getRecent: async () => {
        const response = await api.get('/sales/recent');
        return response.data;
    }
};
