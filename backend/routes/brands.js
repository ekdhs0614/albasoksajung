import express from 'express';
import Brand from '../models/Brand.js';

const router = express.Router();

// 모든 브랜드 조회
router.get('/', async (req, res) => {
  try {
    const brands = await Brand.find({ isActive: true })
      .sort({ reviewCount: -1 });
    
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 특정 브랜드 상세 조회
router.get('/:id', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    
    if (!brand) {
      return res.status(404).json({ message: '브랜드를 찾을 수 없습니다.' });
    }
    
    res.json(brand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;