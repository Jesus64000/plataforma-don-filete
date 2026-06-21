import axios from 'axios';

// En producción se usa la variable de entorno, en desarrollo se detecta la IP automáticamente
const currentHost = window.location.hostname;
export const SERVER_URL = import.meta.env.VITE_API_URL || `http://${currentHost}:3001`;
const API_URL = `${SERVER_URL}/api`;
export const BASE_URL = SERVER_URL; // Alias para compatibilidad

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// INTERCEPTOR PARA EL TOKEN (Autenticación Automática)
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('don_filete_token');
    if (token) {
        // Asegurarse de que no haya comillas extra si se guardó mal JSON.stringify
        const cleanToken = token.replace(/^"(.*)"$/, '$1'); 
        config.headers.Authorization = `Br ${cleanToken}`.replace('Br ', 'Bearer ');
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// NUEVO: INTERCEPTOR DE RESPUESTA (Autocierre de Sesión si token falla)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Ignorar redirección si el error viene del login (es normal que falle por contraseña)
        const isLoginRequest = error.config && error.config.url && error.config.url.includes('/auth/login');

        if (!isLoginRequest && error.response && (error.response.status === 401 || error.response.status === 403)) {
            console.warn("Sesión invalidada: " + error.message);
            localStorage.removeItem('don_filete_token');
            localStorage.removeItem('don_filete_user');
            // Forzar recarga completa para limpiar estados de React
            if (!window.location.search.includes('session_expired')) {
                window.location.href = '/?session_expired=true';
            }
        }
        return Promise.reject(error);
    }
);

export const getProducts = async () => {
    try {
        const response = await api.get('/products'); 
        return response.data;
    } catch (error) {
        console.error("Error fetching products:", error);
        throw error;
    }
};

export const getCategories = async () => {
    try {
        const response = await api.get('/categories');
        return response.data;
    } catch (error) {
        console.error("Error fetching categories:", error);
        throw error;
    }
};