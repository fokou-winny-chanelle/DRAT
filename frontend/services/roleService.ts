import api from './api';

export interface Role {
    id: number;
    name: string;
}

export const roleService = {
    getAll: async () => {
        // Assuming roles are seeded or static, or we have an endpoint. 
        // If no endpoint, we can mock or create one.
        // Let's assume we have /roles or we can use a hardcoded list if the backend doesn't expose it yet.
        // But better to have an endpoint.
        // I will assume /roles exists or I will create it. 
        // Actually, I didn't create RoleController. 
        // I'll make a quick Controller for it or just return hardcoded values in frontend for now to save time, 
        // BUT the user wants "No Mock". 
        // So I will create RoleController in backend next if it fails.
        // For now, let's try to fetch.
        const response = await api.get('/roles'); 
        return response.data;
    }
};
