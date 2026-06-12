const express = require('express');
const router = express.Router();
const naverApiClient = require('../utils/naverApiClient');

/**
 * GET /api/test/naver-api
 * 네이버 API 연결 테스트
 */
router.get('/naver-api', async (req, res) => {
  try {
    console.log('🧪 네이버 API 테스트 시작...');
    console.log('Client ID:', process.env.NAVER_CLIENT_ID);
    console.log('API Gateway URL:', process.env.NAVER_API_GATEWAY_URL);

    // 간단한 테스트 요청
    const response = await naverApiClient.get('/test');

    res.json({
      success: true,
      message: '네이버 API 연결 성공',
      data: response.data,
    });
  } catch (error) {
    console.error('❌ 네이버 API 테스트 실패:', error.message);
    res.status(500).json({
      success: false,
      message: '네이버 API 연결 실패',
      error: error.message,
    });
  }
});

module.exports = router;