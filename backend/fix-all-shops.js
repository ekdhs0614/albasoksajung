import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    const yourId = '69f305d02195c6d3b72bbd3d';
    
    console.log('🔄 컴포즈커피, 메가커피 ownerId 복구 중...\n');
    
    // 컴포즈커피
    const composeResult = await JobPosting.updateMany(
      { shopName: /컴포즈커피/ },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    console.log(`✅ 컴포즈커피 ${composeResult.modifiedCount}개 복구`);
    
    // 메가MGC커피 (당신 소유는 유지, 다른 건 복구)
    await JobPosting.updateMany(
      { shopName: "메가MGC커피 화양사거리점", ownerId: yourId },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    await JobPosting.updateMany(
      { shopName: "메가MGC커피 화양사거리점", _id: { $ne: '6a15286176da7f1a49d805db' } },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    console.log(`✅ 메가커피 복구 완료`);
    
    // 확인
    console.log('\n=== 최종 상태 ===\n');
    
    const jobs = await JobPosting.find();
    jobs.forEach(job => {
      console.log(`🏪 ${job.shopName} → ownerId: ${job.ownerId}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
