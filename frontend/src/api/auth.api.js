import api from './axios';

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const demoLogin = () => api.post('/auth/demo');
export const logout = (refreshToken) => api.post('/auth/logout', { refreshToken });
export const getMe = () => api.get('/auth/me');
export const refreshToken = (token) => api.post('/auth/refresh', { refreshToken: token });
export const getHealth = () => api.get('/health');

