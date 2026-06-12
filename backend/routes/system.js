import express from 'express';
import { exec } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 서버 재시작 API
router.post('/restart', async (req, res) => {
  try {
    console.log('🔄 서버 재시작 요청 받음');
    
    // 재시작 스크립트 실행
    const scriptPath = path.join(__dirname, '../../start-all.sh');
    
    exec(`bash ${scriptPath}`, (error, stdout, stderr) => {
      if (error) {
        console.error('재시작 실패:', error);
        return;
      }
      console.log('재시작 스크립트 실행:', stdout);
    });
    
    // 즉시 응답 반환 (재시작 전에)
    res.json({ 
      success: true, 
      message: '서버가 재시작됩니다. 잠시 후 다시 접속해주세요.' 
    });
    
  } catch (error) {
    console.error('재시작 오류:', error);
    res.status(500).json({ 
      success: false, 
      message: '서버 재시작 중 오류가 발생했습니다.' 
    });
  }
});

// 서버 상태 확인 API
router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

export default router;
