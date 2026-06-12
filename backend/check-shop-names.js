import mongoose from 'mongoose';
import JobPosting from './models/JobPosting.js';
import Shop from './models/Shop.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    console.log('=== 메가 관련 모든 공고 ===');
    const jobs = await JobPosting.find({ shopName: /메가/i });
    
    jobs.forEach(job => {
      console.log(`\n가게명: "${job.shopName}"`);
      console.log(`공고 ID: ${job._id}`);
      console.log(`ownerId: ${job.ownerId}`);
    });

    console.log('\n\n=== 메가 관련 모든 매장 ===');
    const shops = await Shop.find({ name: /메가/i });
    shops.forEach(shop => {
      console.log(`\n매장명: "${shop.name}"`);
      console.log(`Shop ID: ${shop._id}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('에러:', err);
    process.exit(1);
  }
}, 1000);
