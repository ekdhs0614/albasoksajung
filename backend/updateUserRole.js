import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

async function updateUserRole() {
  try {
    // MongoDB 연결
    console.log('MongoDB 연결 중...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/albasoksajung');
    console.log('✅ MongoDB 연결 성공');

    // 사용자 찾기
    const email = 'alswls04161@gmail.com';
    const user = await User.findOne({ email });

    if (!user) {
      console.log(`❌ ${email} 사용자를 찾을 수 없습니다`);
      process.exit(1);
    }

    console.log(`👤 찾은 사용자: ${user.username} (${user.email})`);
    console.log(`   현재 역할: ${user.role}`);

    // 역할 변경
    user.role = 'owner';
    await user.save();

    console.log(`✅ 역할 변경 완료: ${user.role}`);
    console.log('   이제 사장님 계정입니다!');

    process.exit(0);
  } catch (error) {
    console.error('❌ 오류:', error.message);
    process.exit(1);
  }
}

updateUserRole();
