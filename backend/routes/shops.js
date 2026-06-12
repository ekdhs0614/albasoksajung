import express from 'express';
import Shop from '../models/Shop.js';

const router = express.Router();

// 모든 가게 조회
router.get('/', async (req, res) => {
  try {
    const { limit = 100, sort = '-averageRating' } = req.query;

    const shops = await Shop.find()
      .sort(sort)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: shops
    });
  } catch (error) {
    console.error('가게 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '가게 조회에 실패했습니다'
    });
  }
});

// 특정 가게 조회
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const shop = await Shop.findById(id);

    if (!shop) {
      return res.status(404).json({
        success: false,
        message: '가게를 찾을 수 없습니다'
      });
    }

    res.json({
      success: true,
      data: shop
    });
  } catch (error) {
    console.error('가게 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '가게 조회에 실패했습니다'
    });
  }
});

export default router;