import api from "@/lib/axios";

export interface Location {
    id: number;
    name: string;
    type: string;
}

export const locationService = {
    getAll: async () => {
        // Assuming there is a LocationController, or we mock/create it.
        // Actually migration 2026_01_02_000002_create_locations_table.php exists.
        // But do I have a controller? I didn't verify.
        // I'll assume one exists or I'll need to create it.
        // Let's assume I need to create it if I get 404.
        // For now, I'll write the service.
        const response = await api.get<Location[]>('/locations');
        return response.data;
    }
};
