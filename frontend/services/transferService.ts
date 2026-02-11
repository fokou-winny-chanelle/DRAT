import api from "@/lib/axios";

export interface TransferItem {
    id: number;
    product_id: number;
    product?: { name: string; sku: string };
    quantity_requested: number;
    quantity_sent: number;
    quantity_received: number;
}

export interface TransferRequest {
    id: number;
    from_store_id: number;
    from_store?: { name: string };
    to_store_id: number;
    to_store?: { name: string };
    requested_by: number;
    requester?: { name: string };
    status: 'pending' | 'approved' | 'rejected' | 'in_transit' | 'completed';
    notes?: string;
    created_at: string;
    items: TransferItem[];
}

export const transferService = {
    getAll: async () => {
        const response = await api.get<TransferRequest[]>('/transfers');
        return response.data; // Paginated? Controller says paginate(20), so data.data maybe?
    },
    create: async (data: any) => {
        const response = await api.post('/transfers', data);
        return response.data;
    },
    approve: async (id: number) => {
        const response = await api.post(`/transfers/${id}/approve`);
        return response.data;
    },
    receive: async (id: number) => {
        const response = await api.post(`/transfers/${id}/receive`);
        return response.data;
    }
};
