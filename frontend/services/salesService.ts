import api from "@/lib/axios";

export interface SaleItem {
    id: number;
    product_id: number;
    product?: { name: string; sku: string };
    quantity: number;
    unit_price: number;
    subtotal: number;
}

export interface Sale {
    id: number;
    receipt_number: string;
    store_id: number;
    store?: { name: string };
    user_id: number;
    user?: { name: string };
    total_amount: number;
    payment_method: string;
    status: string;
    sale_date: string;
    items: SaleItem[];
}

export const salesService = {
    getAll: async () => {
        const response = await api.get<Sale[]>('/sales');
        return response.data;
    },
    create: async (data: { 
        store_id: number; 
        payment_method: string; 
        items: { product_id: number; quantity: number }[] 
    }) => {
        const response = await api.post('/sales', data);
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<Sale>(`/sales/${id}`);
        return response.data;
    }
};
