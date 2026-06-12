const axios = require('axios');

/**
 * 네이버 API Gateway를 통한 API 호출
 * X-NCP-APIGW-API-KEY-ID와 X-NCP-APIGW-API-KEY를 사용
 */
const naverApiClient = axios.create({
  baseURL: process.env.NAVER_API_GATEWAY_URL || 'https://api.ncloud-biz.com',
  headers: {
    'X-NCP-APIGW-API-KEY-ID': process.env.NAVER_CLIENT_ID,
    'X-NCP-APIGW-API-KEY': process.env.NAVER_CLIENT_SECRET,
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터
naverApiClient.interceptors.request.use(
  (config) => {
    console.log('🔄 네이버 API 요청:', config.url);
    return config;
  },
  (error) => {
    console.error('❌ 네이버 API 요청 에러:', error);
    return Promise.reject(error);
  }
);

// 응답 인터셉터
naverApiClient.interceptors.response.use(
  (response) => {
    console.log('✅ 네이버 API 응답:', response.status);
    return response;
  },
  (error) => {
    console.error('❌ 네이버 API 응답 에러:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

module.exports = naverApiClient;