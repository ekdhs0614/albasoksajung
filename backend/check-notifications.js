import mongoose from 'mongoose';
import Notification from './models/Notification.js';

mongoose.connect('mongodb://localhost:27017/albasoksajung');

setTimeout(async () => {
  try {
    // 메가커피 화양사거리점 ownerId들
    const ownerIds = ['69f305d02195c6d3b72bbd3d', '69f2e591b207688ac7f1e6a7'];
    
    console.log('=== 메가커피 알림 확인 ===');
    
    for (const ownerId of ownerIds) {
      const notifications = await Notification.find({ userId: ownerId });
      console.log(`\nownerId: ${ownerId}`);
      console.log(`알림 개수: ${notifications.length}`);
      
      if (notifications.length > 0) {
        notifications.slice(0, 3).forEach(notif => {
          console.log(`  - [${notif.type}] ${notif.message}`);
          console.log(`    생성일: ${notif.createdAt}`);
        });
      }
    }
    
    process.exit(0);
  } catch (err) {
    console.error('에러:', err);
    process.exit(1);
  }
}, 500);
