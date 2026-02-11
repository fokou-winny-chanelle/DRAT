import api from "@/lib/axios";

export interface PurchaseOrderItem {
    id: number;
    product_id: number;
    product?: { name: string; sku: string };
    quantity_ordered: number;
    quantity_received: number;
    unit_cost: number;
}

export interface PurchaseOrder {
    id: number;
    supplier_id: number;
    supplier?: { name: string };
    status: 'pending' | 'partial' | 'completed' | 'cancelled';
    order_date: string;
    expected_date?: string;
    total_amount: number;
    notes?: string;
    items: PurchaseOrderItem[];
}

export const procurementService = {
    getAll: async () => {
        const response = await api.get<PurchaseOrder[]>('/purchase-orders');
        return response.data;
    },
    getOne: async (id: number) => {
        const response = await api.get<PurchaseOrder>(`/purchase-orders/${id}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/purchase-orders', data);
        return response.data;
    },
    receive: async (id: number, items: { id: number, received_now: number }[]) => {
        const response = await api.post(`/purchase-orders/${id}/receive`, { items });
        return response.data;
    }
};
