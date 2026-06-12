import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 저장된 로그인 정보 확인
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    const loginTime = localStorage.getItem('loginTime');

    if (savedUser && savedToken && loginTime) {
      const now = Date.now();
      const oneDayInMs = 24 * 60 * 60 * 1000; // 24시간
      
      // 로그인한 지 24시간이 지났는지 확인
      if (now - parseInt(loginTime) < oneDayInMs) {
        console.log('🔄 저장된 로그인 정보 복원...');
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      } else {
        console.log('⏰ 로그인 시간 만료 (24시간 경과)');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('loginTime');
        setIsAuthenticated(false);
      }
    } else {
      console.log('🔒 로그인 필요');
      setIsAuthenticated(false);
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    console.log('🔐 로그인 처리:', userData.username);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('loginTime', Date.now().toString());
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    console.log('🚪 로그아웃 처리');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('loginTime');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}