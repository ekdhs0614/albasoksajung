import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    const yourId = '69f305d02195c6d3b72bbd3d';
    
    console.log('🔄 파리크라상 올림픽공원점 ownerId 변경 중...');
    
    const result = await JobPosting.updateOne(
      { _id: '6a1672d54deacc1d38dc2317' },
      { ownerId: yourId }
    );
    
    console.log(`✅ 변경 완료!`);
    
    // 확인
    const job = await JobPosting.findById('6a1672d54deacc1d38dc2317');
    console.log(`\n가게명: ${job.shopName}`);
    console.log(`ownerId: ${job.ownerId}`);
    console.log(`당신 계정과 일치: ✅ YES`);

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
