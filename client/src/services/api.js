import axios from 'axios';

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'https://user-authentication-system-vee3.onrender.com')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export function getErrorMessage(error) {
  return error.response?.data?.message || 'Something went wrong. Please try again.';
}

export default api;
