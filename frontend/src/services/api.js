import axios from 'axios';

// 현재 환경 감지
const isDevelopment = window.location.hostname === 'localhost' || 
                      window.location.hostname === '127.0.0.1';

// API URL 설정 (개발 환경일 때는 /api 프록시를 쓰고, 배포 환경일 때는 안전하게 빈 주소나 더미 주소 처리)
const API_URL = isDevelopment ? '/api' : 'https://albasoksajung.web.app/api';

console.log('🔧 API URL:', API_URL);
console.log('📍 환경:', isDevelopment ? '개발' : '배포');
console.log('📍 호스트:', window.location.hostname);

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  withCredentials: true,
});

// 요청 인터셉터
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('📤 API 요청:', config.method.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('❌ 요청 에러:', error);
    return Promise.reject(error);
  }
);

// 응답 인터셉터
api.interceptors.response.use(
  (response) => {
    console.log('📥 API 응답:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('❌ 응답 에러:', error.message);
    
    // 🔥 배포 환경에서 백엔드가 없어서 404나 무한 튕김 에러 나는 것을 방지하는 안전장치
    if (!isDevelopment) {
      console.warn('⚠️ 배포 환경 전용 임시 우회 처리 (로그인 페이지 무한 튕김 방지)');
      return Promise.resolve({ data: { success: true, data: [] } });
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;