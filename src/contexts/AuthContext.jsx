import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'auth_user';

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        setCurrentUser(JSON.parse(raw));
      }
    } catch {}
  }, []);

  const login = async (email, password) => {
    // 데모용 간단 인증: 어떤 값이든 로그인 허용
    const user = {
      id: Date.now().toString(),
      email,
      role: email && email.toLowerCase() === 'gun1984@naver.com' ? 'admin' : 'user',
      isApproved: true
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    setCurrentUser(user);
  };

  const logout = async () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setCurrentUser(null);
  };

  const isAdmin = useMemo(() => {
    if (!currentUser?.email) return false;
    return currentUser.role === 'admin' || currentUser.email.toLowerCase() === 'gun1984@naver.com';
  }, [currentUser]);

  const value = useMemo(() => ({ currentUser, isAdmin, login, logout }), [currentUser, isAdmin]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};


