import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('🔄 ownerId 원래대로 복구 중...');
    
    // 원래 상태로 복구
    // ID: 6a15286176da7f1a49d805db → 69f305d02195c6d3b72bbd3d (유지)
    // ID: 6a152c3dfa6ab8a845a29764 → 69f2e591b207688ac7f1e6a7 (복구)
    // ID: 6a152c7bfa6ab8a845a29774 → 69f2e591b207688ac7f1e6a7 (복구)
    
    await JobPosting.updateOne(
      { _id: '6a152c3dfa6ab8a845a29764' },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    await JobPosting.updateOne(
      { _id: '6a152c7bfa6ab8a845a29774' },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    console.log(`✅ 복구 완료!`);
    
    // 확인
    const updated = await JobPosting.find({ shopName: "메가MGC커피 화양사거리점" });
    console.log(`\n=== 복구된 공고 목록 ===`);
    updated.forEach(job => {
      console.log(`\n공고 ID: ${job._id}`);
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
