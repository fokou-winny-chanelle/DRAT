import api from "@/lib/axios";

export const reportService = {
    getDashboardStats: async () => {
        // Mapped to api/reports/dashboard
        const response = await api.get('/reports/dashboard');
        return response.data;
    }
};
