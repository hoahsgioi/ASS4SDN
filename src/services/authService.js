import api from './api';

export const login = async (username, password) => {
  const { data } = await api.post('/users/login', { username, password });
  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  return data;
};

export const register = async (username, password, admin = false) => {
  const { data } = await api.post('/users/register', { username, password, admin });
  if (data.token) {
    localStorage.setItem('token', data.token);
  }
  return data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const getToken = () => localStorage.getItem('token');

// Decode JWT payload (without verification – for UI use only)
export const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

export const getCurrentUser = () => {
  const token = getToken();
  if (!token) return null;
  return decodeToken(token);
};
