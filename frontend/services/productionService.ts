import api from "@/lib/axios";

export interface ProductionItem {
    id: number;
    product_id: number;
    product?: { name: string; sku: string };
    quantity_requested: number;
    quantity_approved: number;
}

export interface ProductionRequest {
    id: number;
    production_location_id: number;
    production_location?: { name: string };
    store_id: number;
    store?: { name: string };
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    notes?: string;
    created_at: string;
    items: ProductionItem[];
}

export const productionService = {
    getAll: async () => {
        const response = await api.get<ProductionRequest[]>('/production');
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/production', data);
        return response.data;
    },
    approve: async (id: number, items: { item_id: number; quantity_approved: number }[]) => {
        const response = await api.post(`/production/${id}/approve`, { items });
        return response.data;
    },
    complete: async (id: number) => {
        const response = await api.post(`/production/${id}/complete`);
        return response.data;
    }
};
