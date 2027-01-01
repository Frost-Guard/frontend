import axios from "axios";

export const TOKEN_KEY = "fg_token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// || "https://frostguard-backend.vercel.app"

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (res) => res,
    (error) => {
        if(error.response?.status === 401) {
            localStorage.removeItem(TOKEN_KEY);
        }
        return Promise.reject(error);
    }
);