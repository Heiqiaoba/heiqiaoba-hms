
import axios from 'axios';

// 默认走同域 /api：开发时由 Vite proxy 转发（proxy target 由 BACKEND_PORT / VITE_API_TARGET 决定），
// 生产时由 Nginx/Caddy 反代到后端。这样 BACKEND_PORT 覆盖才能真正生效。
// 只有前后端完全分离部署时才需要显式配置 VITE_API_URL（如 https://api.example.com/api）。
const API_URL = import.meta.env.VITE_API_URL || '/api';

export { API_URL };

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Attach the login token to requests.
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle authentication errors centrally.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            const isGuestRoute = error.config?.url?.includes('/guest/');

            if (!isGuestRoute) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                if (!window.location.pathname.includes('/login')) {
                    window.location.href = '/login';
                }
            }
        }

        return Promise.reject(error);
    }
);

export default api;
