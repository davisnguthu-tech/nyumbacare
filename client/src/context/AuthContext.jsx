
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('nyumbacare_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('nyumbacare_token');
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }, [token]);

  async function login(email, password) {
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { accessToken, user: loggedInUser } = response.data;

      // Save the token immediately.
      localStorage.setItem('nyumbacare_token', accessToken);

      // Update Axios immediately before navigating to the dashboard.
      api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;

      localStorage.setItem(
        'nyumbacare_user',
        JSON.stringify(loggedInUser),
      );

      setToken(accessToken);
      setUser(loggedInUser);

      return loggedInUser;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem('nyumbacare_token');
    localStorage.removeItem('nyumbacare_user');

    // Remove the token immediately.
    delete api.defaults.headers.common.Authorization;

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
