import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from '../models/User.js';

dotenv.config();

const createAdminUser = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/albasoksajung';
    console.log('🔄 MongoDB 연결 시도:', mongoUri);
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB 연결 성공');

    // 이미 존재하는 관리자 계정 확인
    const existingAdmin = await User.findOne({ email: 'suymin04@gmail.com' });
    
    if (existingAdmin) {
      console.log('⚠️  관리자 계정이 이미 존재합니다.');
      
      // role을 admin으로 업데이트
      existingAdmin.role = 'admin';
      await existingAdmin.save();
      console.log('✅ 기존 계정을 관리자로 업데이트했습니다.');
    } else {
      // 새 관리자 계정 생성
      const hashedPassword = await bcrypt.hash('111111', 10);
      
      const adminUser = new User({
        email: 'suymin04@gmail.com',
        password: hashedPassword,
        name: '관리자',
        role: 'admin',
        createdAt: new Date()
      });

      await adminUser.save();
      console.log('✅ 관리자 계정 생성 완료!');
      console.log('   - 이메일: suymin04@gmail.com');
      console.log('   - 비밀번호: 111111');
      console.log('   - 권한: admin');
    }

    await mongoose.connection.close();
    console.log('🔒 MongoDB 연결 종료');
    process.exit(0);
  } catch (error) {
    console.error('❌ 관리자 계정 생성 실패:', error);
    process.exit(1);
  }
};

createAdminUser();
