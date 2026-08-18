import { useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const useAxios = () => {
  const { token, logout } = useAuth();

  return useMemo(() => {
    const axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_API_BASE_URL || '',
    });

    axiosInstance.interceptors.request.use(
      (config) => {
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          logout();
        }
        return Promise.reject(error);
      }
    );

    return axiosInstance;
  }, [token, logout]);
};

export default useAxios;