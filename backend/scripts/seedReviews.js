import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Review from '../models/Review.js';
import Shop from '../models/Shop.js';
import User from '../models/User.js';

dotenv.config();

const seedReviews = async () => {
  try {
    // MongoDB 연결
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/albasoksajung', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('✓ MongoDB 연결 성공');

    // 테스트 사용자 찾기 또는 생성
    let testUser = await User.findOne({ email: 'test@example.com' });
    if (!testUser) {
      testUser = new User({
        username: '테스트사용자',
        email: 'test@example.com',
        password: 'test123',
        role: 'USER'
      });
      await testUser.save();
      console.log('✓ 테스트 사용자 생성');
    }

    // 더미 후기 데이터
    const dummyReviews = [
      {
        userId: testUser._id,
        shopName: '을지대학교 성남캠퍼스',
        rating: 5,
        content: '너무 좋아요 여기 와우~~',
        keywords: ['급여 칼입금', '터치 없음', '업무 강도 낮음', '휴게시간 보장']
      },
      {
        userId: testUser._id,
        shopName: '씨유 종각센트로폴리스점',
        rating: 3.5,
        content: '손님이 많아서 시간이 빨리 가는 거 말고 다 별로예요',
        keywords: ['유동적 스케줄', '텃세 없음', '급여 지연', '연령대 비슷']
      }
    ];

    // 기존 후기 삭제
    await Review.deleteMany({});
    await Shop.deleteMany({});
    console.log('✓ 기존 데이터 삭제');

    // 후기 생성
    for (const reviewData of dummyReviews) {
      // 가게 생성
      const shop = new Shop({
        name: reviewData.shopName,
        category: '기타',
        averageRating: reviewData.rating,
        reviewCount: 1
      });
      await shop.save();

      // 후기 생성
      const review = new Review({
        userId: reviewData.userId,
        shopName: reviewData.shopName,
        shopId: shop._id,
        rating: reviewData.rating,
        content: reviewData.content,
        keywords: reviewData.keywords
      });
      await review.save();

      console.log(`✓ 후기 생성: ${reviewData.shopName} (${reviewData.rating}점)`);
    }

    console.log('
✅ 모든 후기가 성공적으로 생성되었습니다!');
    process.exit(0);
  } catch (error) {
    console.error('❌ 에러:', error.message);
    process.exit(1);
  }
};

seedReviews();