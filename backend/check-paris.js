import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('=== 파리크라상 올림픽공원점 공고 ===\n');
    
    const jobs = await JobPosting.find({ shopName: /파리크라상.*올림픽/ });
    
    console.log(`찾은 공고: ${jobs.length}개\n`);
    
    jobs.forEach(job => {
      console.log(`공고 ID: ${job._id}`);
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log(`당신의 ID(69f305d02195c6d3b72bbd3d)와 일치: ${String(job.ownerId) === '69f305d02195c6d3b72bbd3d' ? '✅ YES' : '❌ NO'}`);
      console.log('---\n');
    });

    process.exit(0);
  } catch (err) {
    console.error('❌ 에러:', err);
    process.exit(1);
  }
}, 1000);
