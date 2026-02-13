import api from './api';

export interface Location {
    id: number;
    name: string;
    type: string;
}

export const locationService = {
    getAll: async () => {
        const response = await api.get('/locations');
        return response.data;
    }
};
