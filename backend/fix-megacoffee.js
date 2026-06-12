import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('🔄 메가커피 공고명 변경 중...');
    
    // "메가커피 화양사거리점" → "메가MGC커피 화양사거리점"
    const result = await JobPosting.updateMany(
      { shopName: "메가커피 화양사거리점" },
      { shopName: "메가MGC커피 화양사거리점" }
    );
    
    console.log(`✅ 변경 완료!`);
    console.log(`   - 수정된 공고: ${result.modifiedCount}개`);
    
    // 변경 확인
    const updated = await JobPosting.find({ shopName: /메가/i });
    console.log(`\n=== 변경된 공고 목록 ===`);
    updated.forEach(job => {
      console.log(`ID: ${job._id}`);
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log('---');
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
