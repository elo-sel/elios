import axios from 'axios';

const STORAGE_KEY = 'elo_user';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

// Injeta os dados do usuário (do localStorage) como headers em cada requisição
api.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const user = JSON.parse(stored);
                config.headers['x-user-id'] = user.id;
                config.headers['x-user-role'] = user.role;
                if (user.tenantId) {
                    config.headers['x-user-tenant-id'] = user.tenantId;
                }
            }
        } catch (e) {
            // Ignora erro de parse
        }
    }
    return config;
});

export default api;
