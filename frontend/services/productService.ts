import api from "@/lib/axios";

export interface Product {
    id: number;
    name: string;
    sku: string;
    category_id: number;
    category?: { id: number, name: string };
    type: 'physical' | 'service';
    unit: string;
    cost_price: number;
    pricing_type: 'fixed' | 'variable';
    fixed_price?: number;
    minimum_price?: number;
    status: boolean; // 1 = Active, 0 = Inactive
    alert_threshold: number;
    image_url?: string;
    description?: string;
    stock?: number; // Calculated field from backend or separate call?
}

export const productService = {
    getAll: async () => {
        const response = await api.get<Product[]>('/products');
        return response.data;
    },
    create: async (data: FormData) => {
        const response = await api.post('/products', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    update: async (id: number, data: FormData | any) => {
        // If data is FormData, use post with _method=PUT to handle files in Laravel
        if (data instanceof FormData) {
            data.append('_method', 'PUT');
            const response = await api.post(`/products/${id}`, data, {
                 headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        } else {
             const response = await api.put(`/products/${id}`, data);
             return response.data;
        }
    },
    delete: async (id: number) => {
        await api.delete(`/products/${id}`);
    }
};
