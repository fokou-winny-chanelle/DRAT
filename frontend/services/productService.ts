import api from "@/lib/axios";

export interface Product {
    id: number;
    name: string;
    sku: string;
    price: number;
    cost: number;
    stock: number;
    category_id: number;
    category?: { name: string };
    image_url?: string;
    alert_threshold?: number;
}

export const productService = {
    getAll: async () => {
        const response = await api.get<Product[]>('/products');
        return response.data;
    },
    // Search?
};
