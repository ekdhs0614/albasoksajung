import express from 'express';
import Review from '../models/Review.js';
import Shop from '../models/Shop.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// 후기 생성
router.post('/', auth, async (req, res) => {
  try {
    const { shopName, rating, content, keywords } = req.body;
    const userId = req.user.id;

    if (!shopName || !rating || !content) {
      return res.status(400).json({
        success: false,
        message: '필수 항목을 입력해주세요'
      });
    }

    if (content.length < 10) {
      return res.status(400).json({
        success: false,
        message: '후기는 최소 10자 이상이어야 합니다'
      });
    }

    let shop = await Shop.findOne({ name: shopName });

    if (!shop) {
      shop = new Shop({
        name: shopName,
        category: '기타',
        averageRating: rating,
        reviewCount: 1
      });
      await shop.save();
    } else {
      const totalRating = (shop.averageRating * shop.reviewCount) + rating;
      shop.reviewCount += 1;
      shop.averageRating = totalRating / shop.reviewCount;
      await shop.save();
    }

    const review = new Review({
      userId,
      shopName,
      shopId: shop._id,
      rating,
      content,
      keywords: keywords ? JSON.parse(keywords) : []
    });

    await review.save();

    const populatedReview = await review.populate('userId', 'username email');

    res.status(201).json({
      success: true,
      message: '후기가 성공적으로 등록되었습니다',
      data: populatedReview
    });
  } catch (error) {
    console.error('후기 생성 에러:', error);
    res.status(500).json({
      success: false,
      message: error.message || '후기 등록에 실패했습니다'
    });
  }
});

// 모든 후기 조회
router.get('/', async (req, res) => {
  try {
    const { userId, limit = 20, sort = '-createdAt' } = req.query;

    let query = {};
    if (userId) {
      query.userId = userId;
    }

    const reviews = await Review.find(query)
      .populate('userId', 'username email')
      .populate('shopId', 'name category averageRating')
      .sort(sort)
      .limit(parseInt(limit));

    console.log('조회된 후기:', reviews.length); // 디버깅용

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    console.error('후기 조회 에러:', error); // 에러 로그 추가
    res.status(500).json({
      success: false,
      message: '후기 조회에 실패했습니다',
      error: error.message // 에러 메시지 포함
    });
  }
});

// 특정 가게의 후기 조회
router.get('/shop/:shopId', async (req, res) => {
  try {
    const { shopId } = req.params;

    const reviews = await Review.find({ shopId })
      .populate('userId', 'username email')
      .sort('-createdAt');

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    console.error('후기 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '후기 조회에 실패했습니다'
    });
  }
});

export default router;
