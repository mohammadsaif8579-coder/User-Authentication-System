import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://user-authentication-system-vee3.onrender.com',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export function getErrorMessage(error) {
  return error.response?.data?.message || 'Something went wrong. Please try again.';
}

export default api;
