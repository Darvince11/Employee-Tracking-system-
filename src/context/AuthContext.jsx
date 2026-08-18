import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { decodeJwtPayload } from '../utils/jwt';

const AuthContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const readStoredUser = () => {
  try {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readStoredUser());
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const storedUser = readStoredUser();
      if (storedUser) {
        setUser(storedUser);
      } else {
        const payload = decodeJwtPayload(token);
        if (payload) {
          setUser({
            id: payload.userId || payload.id,
            role: payload.role,
            employeeId: payload.employeeId,
            email: payload.email,
            firstName: payload.firstName,
            lastName: payload.lastName,
            department: payload.department
          });
        } else {
          console.error('Invalid token format in localStorage');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setToken(null);
          setUser(null);
        }
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, [token]);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, { email, password });
      const payload = response.data?.data || response.data || {};
      const authToken = payload?.token || payload?.accessToken || payload?.jwt || payload?.authToken;
      const authUser = payload?.user || payload?.data?.user || payload?.profile || null;

      if (!authToken) {
        return { success: false, message: 'No authentication token was returned by the server.' };
      }

      localStorage.setItem('token', authToken);
      if (authUser) {
        localStorage.setItem('user', JSON.stringify(authUser));
      }
      setToken(authToken);
      setUser(authUser || null);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const logout = async () => {
    try {
      if (token) {
        await axios.post(`${API_BASE_URL}/api/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);