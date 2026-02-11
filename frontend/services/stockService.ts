import api from "@/lib/axios";
import { Product } from "./productService";

export interface Stock {
    id: number;
    product_id: number;
    location_id: number;
    quantity: number;
    location?: { name: string };
}

export interface StockMovement {
    id: number;
    product?: { name: string; sku: string };
    location?: { name: string };
    quantity: number;
    type: string;
    reason: string;
    created_at: string;
    user?: { name: string };
}

export const stockService = {
    getAll: async () => {
        const response = await api.get<Product[]>('/stocks');
        return response.data;
    },
    getMovements: async () => {
        const response = await api.get<StockMovement[]>('/stock-movements');
        return response.data;
    },
    adjust: async (data: { product_id: number; location_id: number; quantity: number; reason: string; type: string }) => {
        const response = await api.post('/stock-adjustment', data);
        return response.data;
    }
};
