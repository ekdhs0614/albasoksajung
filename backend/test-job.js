import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    const jobs = await JobPosting.find().limit(3);
    console.log('=== DB 공고 확인 ===');
    jobs.forEach(job => {
      console.log(`ID: ${job._id} (type: ${typeof job._id})`);
      console.log(`가게: ${job.shopName}`);
      console.log(`ownerId: ${job.ownerId}`);
      console.log('---');
    });
    process.exit(0);
  } catch (err) {
    console.error('에러:', err);
    process.exit(1);
  }
}, 500);
