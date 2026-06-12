import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    const yourId = '69f305d02195c6d3b72bbd3d';
    
    console.log('=== 당신(0614ekdhs@naver.com)이 소유한 공고 ===\n');
    
    const jobs = await JobPosting.find({ ownerId: yourId });
    
    console.log(`찾은 공고: ${jobs.length}개\n`);
    
    jobs.forEach(job => {
      console.log(`🏪 ${job.shopName}`);
      console.log(`   공고 ID: ${job._id}`);
      console.log('');
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
