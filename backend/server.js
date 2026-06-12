import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import shopRoutes from './routes/shops.js';
import reviewRoutes from './routes/reviews.js';
import brandRoutes from './routes/brands.js';
import systemRoutes from './routes/system.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ CORS 설정 (모든 origin 허용)
app.use(cors({
  origin: '*',  // 모든 origin 허용
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ✅ 미들웨어
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ MongoDB 연결
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/albasoksajung';
    console.log('🔄 MongoDB 연결 시도:', mongoUri);
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log('✅ MongoDB 연결 성공');
  } catch (error) {
    console.error('❌ MongoDB 연결 실패:', error.message);
    // 재연결 시도
    console.log('🔄 5초 후 재연결 시도...');
    setTimeout(connectDB, 5000);
  }
};

connectDB();

// ✅ 라우트
app.use('/api/auth', authRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/system', systemRoutes);

// ✅ 헬스 체크
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '서버 정상 작동' });
});

// ✅ 루트 경로
app.get('/', (req, res) => {
  res.json({ message: '알바들의 속사정 API 서버' });
});

// ✅ 에러 핸들링
app.use((err, req, res, next) => {
  console.error('❌ 에러:', err);
  res.status(500).json({
    success: false,
    message: '서버 에러',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ✅ 서버 시작
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ 서버 실행 중: http://0.0.0.0:${PORT}`);
  console.log(`✅ API: http://0.0.0.0:${PORT}/api`);
});
