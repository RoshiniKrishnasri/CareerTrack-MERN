import { useEffect, useMemo, useState } from 'react';
import { fetchCurrentUser } from '../services/portalService';
import AuthContext from './authStore';

const STORAGE_KEY = 'careertrack.portal.auth';

const readStoredAuth = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);
  const [loading, setLoading] = useState(Boolean(auth?.token));

  useEffect(() => {
    let active = true;
    if (!auth?.token) return undefined;

    fetchCurrentUser()
      .then((user) => {
        if (active) setAuth((current) => ({ ...current, user }));
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(STORAGE_KEY);
          setAuth(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [auth?.token]);

  const saveAuth = (nextAuth) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  };

  const value = useMemo(
    () => ({ ...auth, loading, saveAuth, logout }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

