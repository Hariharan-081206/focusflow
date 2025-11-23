export const getEnv = (key, fallback) => {
    // Try import.meta.env for Vite (standard)
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
        return import.meta.env[key];
    }
    // Try process.env
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
        return process.env[key];
    }
    // Try window.ENV
    if (typeof window !== 'undefined' && window.ENV && window.ENV[key]) {
        return window.ENV[key];
    }
    // Try globalThis.__env
    if (typeof globalThis !== 'undefined' && globalThis.__env && globalThis.__env[key]) {
        return globalThis.__env[key];
    }
    return fallback;
};

export const API_BASE = getEnv('VITE_API_BASE', 'http://localhost:5000/api');
export const SOCKET_URL = getEnv('VITE_SOCKET_URL', 'http://localhost:5000');
