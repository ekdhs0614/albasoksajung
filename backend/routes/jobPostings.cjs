const express = require("express");
const router = express.Router();
const JobPosting = require('../models/JobPosting.js');
const Shop = require('../models/Shop');
const { auth, ownerOnly } = require('../middleware/auth');

/**
 * GET /api/job-postings
 * 모든 구인 공고 조회 (위치 기반 검색 지원)
 */
router.get('/', async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      distance = 5000, // 기본 5km
      status = 'all',
      category,
      limit = 20,
      page = 1,
    } = req.query;

    let query = { isActive: true };

    // 상태 필터
    if (status !== 'all') {
      query.status = status;
    }

    // 카테고리 필터
    if (category) {
      query.category = category;
    }

    // 위치 기반 검색
    if (latitude && longitude) {
      query['location.coordinates'] = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
          $maxDistance: parseInt(distance),
        },
      };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const postings = await JobPosting.find(query)
      .populate('shopId', 'name category averageRating')
      .populate('ownerId', 'username')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await JobPosting.countDocuments(query);

    res.json({
      success: true,
      data: postings,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('구인 공고 조회 실패:', error);
    res.status(500).json({ success: false, message: '구인 공고 조회 실패' });
  }
});

/**
 * GET /api/job-postings/:id
 * 특정 구인 공고 상세 조회
 */
router.get('/:id', async (req, res) => {
  try {
    const posting = await JobPosting.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate('shopId')
      .populate('ownerId', 'username email');

    if (!posting) {
      return res.status(404).json({ success: false, message: '공고를 찾을 수 없습니다' });
    }

    res.json({ success: true, data: posting });
  } catch (error) {
    console.error('구인 공고 상세 조회 실패:', error);
    res.status(500).json({ success: false, message: '구인 공고 상세 조회 실패' });
  }
});

/**
 * POST /api/job-postings
 * 새로운 구인 공고 작성 (사장님만)
 */
router.post('/', auth, ownerOnly, async (req, res) => {
  try {
    const {
      shopId,
      title,
      description,
      position,
      workType,
      hourlyWage,
      workDays,
      workHours,
      location,
      expiresAt,
    } = req.body;

    // 유효성 검사
    if (!shopId || !title || !description || !position || !hourlyWage) {
      return res.status(400).json({
        success: false,
        message: '필수 정보를 입력해주세요',
      });
    }

    // 가게 소유권 확인
    const shop = await Shop.findById(shopId);
    if (!shop || shop.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '자신의 가게에만 공고를 올릴 수 있습니다',
      });
    }

    // 새 공고 생성
    const newPosting = new JobPosting({
      shopId,
      ownerId: req.user.id,
      title,
      description,
      category: shop.category,
      position,
      workType,
      hourlyWage,
      workDays,
      workHours,
      location: {
        address: location?.address,
        coordinates: {
          type: 'Point',
          coordinates: location?.coordinates || shop.location?.coordinates,
        },
      },
      expiresAt: expiresAt || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 기본 30일
    });

    await newPosting.save();

    // 가게의 jobPostings 배열에 추가
    await Shop.findByIdAndUpdate(
      shopId,
      { $push: { jobPostings: newPosting._id } },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: '구인 공고가 등록되었습니다',
      data: newPosting,
    });
  } catch (error) {
    console.error('구인 공고 작성 실패:', error);
    res.status(500).json({ success: false, message: '구인 공고 작성 실패' });
  }
});

/**
 * PUT /api/job-postings/:id
 * 구인 공고 수정 (작성자만)
 */
router.put('/:id', auth, ownerOnly, async (req, res) => {
  try {
    const posting = await JobPosting.findById(req.params.id);

    if (!posting) {
      return res.status(404).json({ success: false, message: '공고를 찾을 수 없습니다' });
    }

    if (posting.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '자신의 공고만 수정할 수 있습니다',
      });
    }

    // 수정 가능한 필드
    const updateFields = [
      'title',
      'description',
      'position',
      'workType',
      'hourlyWage',
      'workDays',
      'workHours',
      'status',
      'expiresAt',
    ];

    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        posting[field] = req.body[field];
      }
    });

    posting.updatedAt = new Date();
    await posting.save();

    res.json({
      success: true,
      message: '구인 공고가 수정되었습니다',
      data: posting,
    });
  } catch (error) {
    console.error('구인 공고 수정 실패:', error);
    res.status(500).json({ success: false, message: '구인 공고 수정 실패' });
  }
});

/**
 * DELETE /api/job-postings/:id
 * 구인 공고 삭제 (작성자만)
 */
router.delete('/:id', auth, ownerOnly, async (req, res) => {
  try {
    const posting = await JobPosting.findById(req.params.id);

    if (!posting) {
      return res.status(404).json({ success: false, message: '공고를 찾을 수 없습니다' });
    }

    if (posting.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '자신의 공고만 삭제할 수 있습니다',
      });
    }

    await JobPosting.findByIdAndDelete(req.params.id);

    // 가게의 jobPostings 배열에서 제거
    await Shop.findByIdAndUpdate(
      posting.shopId,
      { $pull: { jobPostings: req.params.id } },
      { new: true }
    );

    res.json({
      success: true,
      message: '구인 공고가 삭제되었습니다',
    });
  } catch (error) {
    console.error('구인 공고 삭제 실패:', error);
    res.status(500).json({ success: false, message: '구인 공고 삭제 실패' });
  }
});

/**
 * GET /api/job-postings/shop/:shopId
 * 특정 가게의 모든 구인 공고 조회
 */
router.get('/shop/:shopId', async (req, res) => {
  try {
    const postings = await JobPosting.find({
      shopId: req.params.shopId,
      isActive: true,
    })
      .populate('ownerId', 'username')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: postings });
  } catch (error) {
    console.error('가게 구인 공고 조회 실패:', error);
    res.status(500).json({ success: false, message: '가게 구인 공고 조회 실패' });
  }
});

module.exports = router;