import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('🔄 메가MGC커피 화양사거리점 공고의 ownerId 변경 중...');
    
    const yourOwnerId = '69f305d02195c6d3b72bbd3d'; // 0614ekdhs@naver.com
    
    // 모든 "메가MGC커피 화양사거리점" 공고의 ownerId를 당신 계정으로 변경
    const result = await JobPosting.updateMany(
      { shopName: "메가MGC커피 화양사거리점" },
      { ownerId: yourOwnerId }
    );
    
    console.log(`✅ 변경 완료!`);
    console.log(`   - 수정된 공고: ${result.modifiedCount}개`);
    
    // 변경 확인
    const updated = await JobPosting.find({ shopName: "메가MGC커피 화양사거리점" });
    console.log(`\n=== 변경된 공고 목록 ===`);
    updated.forEach(job => {
      console.log(`\n공고 ID: ${job._id}`);
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log(`(당신의 사장님 ID: 69f305d02195c6d3b72bbd3d와 일치: ${String(job.ownerId) === yourOwnerId ? '✅ YES' : '❌ NO'})`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
