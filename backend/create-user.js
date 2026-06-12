import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

async function createUser() {
  try {
    await mongoose.connect('mongodb://localhost:27017/albasoksajung');
    console.log('✅ MongoDB 연결');

    const hashedPassword = await bcrypt.hash('111111', 10);
    
    const user = new User({
      username: '시은',
      email: 'sieun1911@gmail.com',
      password: hashedPassword,
      age: 20,
      gender: 'F',
      role: 'worker'
    });

    await user.save();
    console.log('✅ 계정 생성 완료:', user.email);
    process.exit(0);
  } catch (err) {
    console.error('❌ 오류:', err.message);
    process.exit(1);
  }
}

createUser();
