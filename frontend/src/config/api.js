/**
 * API Configuration
 * Vite 환경변수 사용
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('🔧 API URL:', API_URL);

export default API_URL;
