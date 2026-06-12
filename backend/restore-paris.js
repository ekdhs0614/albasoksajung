import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('🔄 파리크라상 올림픽공원점 원래대로 복구...');
    
    // 원래 owner로 복구
    await JobPosting.updateOne(
      { _id: '6a1672d54deacc1d38dc2317' },
      { ownerId: '69f2e591b207688ac7f1e6a7' }
    );
    
    console.log(`✅ 복구 완료!`);
    
    const job = await JobPosting.findById('6a1672d54deacc1d38dc2317');
    console.log(`\n가게명: ${job.shopName}`);
    console.log(`ownerId: ${job.ownerId}`);

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
