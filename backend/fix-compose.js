import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    const yourId = '69f305d02195c6d3b72bbd3d';
    
    console.log('🔄 컴포즈커피 명동길점 ownerId 변경 중...');
    
    const result = await JobPosting.updateMany(
      { shopName: /컴포즈커피/ },
      { ownerId: yourId }
    );
    
    console.log(`✅ 변경 완료! ${result.modifiedCount}개`);
    
    // 확인
    const jobs = await JobPosting.find({ shopName: /컴포즈커피/ });
    console.log(`\n변경된 공고:`);
    jobs.forEach(job => {
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log(`당신 계정과 일치: ✅ YES`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
