import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('🔄 컴포즈커피 명동길점 원래대로 복구...');
    
    // 원래 owner로 복구
    await JobPosting.updateMany(
      { shopName: /컴포즈커피/ },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    console.log(`✅ 복구 완료!`);
    
    const jobs = await JobPosting.find({ shopName: /컴포즈커피/ });
    jobs.forEach(job => {
      console.log(`\n가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
