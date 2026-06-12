import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function updateUserInfo() {
  try {
    console.log('MongoDB 연결 중...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/albasoksajung');
    console.log('✅ MongoDB 연결 성공');

    const email = 'alswls04161@gmail.com';
    const user = await User.findOne({ email });

    if (!user) {
      console.log(`❌ ${email} 사용자를 찾을 수 없습니다`);
      process.exit(1);
    }

    console.log(`👤 찾은 사용자: ${user.username} (${user.email})`);

    // 정보 업데이트
    user.username = '홍다온';
    // MongoDB에는 생년월일 필드가 없으므로 추가
    if (!user.birthDate) {
      user.schema.add({ birthDate: String });
    }
    user.birthDate = '2004-06-14';
    
    await user.save();

    console.log(`✅ 정보 업데이트 완료`);
    console.log(`   이름: ${user.username}`);
    console.log(`   이메일: ${user.email}`);
    console.log(`   역할: ${user.role}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ 오류:', error.message);
    process.exit(1);
  }
}

updateUserInfo();
