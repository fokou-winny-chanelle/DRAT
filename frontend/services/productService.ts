import api from './api';

export interface Product {
    id: number;
    name: string;
    sku: string;
    description?: string;
    category_id: number;
    category?: { id: number; name: string };
    type: 'physical' | 'service';
    unit: string;
    cost_price: number;
    pricing_type: 'fixed' | 'variable';
    fixed_price?: number;
    minimum_price?: number;
    status: boolean;
    image_url?: string;
    stock_quantity?: number; // Calculated or from relationship
    low_stock_threshold?: number;
}

export interface CreateProductPayload {
    name: string;
    sku: string;
    category_id: number;
    type: 'physical' | 'service';
    unit: string;
    cost_price: number;
    pricing_type: 'fixed' | 'variable';
    fixed_price?: number;
    minimum_price?: number;
    status?: boolean;
    image?: File | null;
    low_stock_threshold?: number;
}

export interface UpdateProductPayload extends Partial<Omit<CreateProductPayload, 'image'>> {
    image?: File | null;
    _method?: 'PUT'; // For Laravel file upload spoofing
}

export const productService = {
    getAll: async (params?: { page?: number; search?: string; category_id?: number; low_stock?: boolean }) => {
        const response = await api.get('/products', { params });
        return response.data;
    },

    getById: async (id: number) => {
        const response = await api.get(`/products/${id}`);
        return response.data;
    },

    create: async (payload: CreateProductPayload) => {
        const formData = new FormData();
        Object.entries(payload).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                 formData.append(key, value as any);
            }
        });
        
        const response = await api.post('/products', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    update: async (id: number, payload: UpdateProductPayload) => {
        const formData = new FormData();
        formData.append('_method', 'PUT'); // Laravel requires this for multipart PUT
        Object.entries(payload).forEach(([key, value]) => {
             if (value !== undefined && value !== null) {
                 formData.append(key, value as any);
            }
        });

        const response = await api.post(`/products/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    delete: async (id: number) => {
        await api.delete(`/products/${id}`);
    }
};
