import mongoose from 'mongoose';
import User from './models/User.js';
import Notification from './models/Notification.js';
import JobPosting from './models/JobPosting.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    // 모든 owner 찾기
    const owners = await User.find({ role: 'owner' });
    console.log('\n=== 모든 사장님 계정 ===');
    owners.forEach(owner => {
      console.log(`\nID: ${owner._id}`);
      console.log(`이메일: ${owner.email}`);
      console.log(`이름: ${owner.username}`);
    });

    // 메가커피 화양사거리점 공고들의 ownerId
    console.log('\n\n=== 메가커피 화양사거리점 공고 ===');
    const megaCoffeeJobs = await JobPosting.find({ shopName: /메가커피.*화양/ });
    const ownerIds = [...new Set(megaCoffeeJobs.map(j => String(j.ownerId)))];
    
    ownerIds.forEach(ownerId => {
      console.log(`\nownerId: ${ownerId}`);
      const jobs = megaCoffeeJobs.filter(j => String(j.ownerId) === ownerId);
      console.log(`공고 개수: ${jobs.length}`);
    });

    // 각 ownerId별 최근 알림
    console.log('\n\n=== 각 ownerId별 최근 알림 ===');
    for (const ownerId of ownerIds) {
      const notifs = await Notification.find({ userId: ownerId }).sort({ createdAt: -1 }).limit(3);
      console.log(`\nownerId: ${ownerId}`);
      console.log(`알림 총 개수: ${await Notification.countDocuments({ userId: ownerId })}`);
      notifs.forEach(n => {
        console.log(`  - ${n.createdAt.toISOString()}: ${n.message}`);
      });
    }

    process.exit(0);
  } catch (err) {
    console.error('에러:', err);
    process.exit(1);
  }
}, 1000);
