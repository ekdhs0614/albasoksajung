import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    // 메가커피 화양사거리점 공고 찾기
    const jobs = await JobPosting.find({ shopName: /메가커피.*화양/ });
    
    console.log('=== 메가커피 화양사거리점 공고 ===');
    console.log('찾은 공고 개수:', jobs.length);
    
    jobs.forEach((job, idx) => {
      console.log(`\n[공고 ${idx + 1}]`);
      console.log(`ID: ${job._id}`);
      console.log(`가게명: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log(`ownerId 타입: ${typeof job.ownerId}`);
      console.log(`ownerId 존재: ${!!job.ownerId}`);
      console.log(`지원자 수: ${job.applicants?.length || 0}`);
    });
    
    process.exit(0);
  } catch (err) {
    console.error('에러:', err);
    process.exit(1);
  }
}, 500);
