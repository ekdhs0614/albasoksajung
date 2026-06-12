import express from 'express';
import Verification from '../models/Verification.js';
import auth from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

// 파일 업로드 설정
const uploadDir = 'uploads/verifications';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('지원하지 않는 파일 형식입니다'));
    }
  }
});

// 직원 인증 신청
router.post('/apply', auth, upload.single('verificationFile'), async (req, res) => {
  try {
    const { shopName, shopId, employeeType, position } = req.body;
    const userId = req.user.id;

    console.log('📝 인증 신청 받음:', { shopName, shopId, userId });

    if (!shopName || !employeeType) {
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({
        success: false,
        message: '필수 정보를 입력해주세요'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '인증 파일을 업로드해주세요'
      });
    }

    // 이미 pending 상태의 신청이 있는지 확인
    const existingApplication = await Verification.findOne({
      userId,
      shopName,
      status: 'pending'
    });

    if (existingApplication) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: '이미 대기 중인 신청이 있습니다'
      });
    }

    const verification = new Verification({
      userId,
      userName: req.user.username,
      userEmail: req.user.email,
      shopId,
      shopName,
      employeeType,
      position,
      verificationFile: {
        originalName: req.file.originalname,
        fileName: req.file.filename,
        filePath: req.file.path,
        fileSize: req.file.size
      }
    });

    await verification.save();

    console.log('✅ 인증 신청 DB 저장 완료:', {
      shopName: verification.shopName,
      userName: verification.userName,
      userId: verification.userId
    });

    // Socket.io 이벤트 발생 - 모든 연결된 클라이언트에게 브로드캐스트
    if (global.io) {
      // 1️⃣ 전체 브로드캐스트 (실시간 알림)
      global.io.emit('new-verification', {
        verificationId: verification._id,
        userName: verification.userName,
        shopName: verification.shopName,
        createdAt: verification.createdAt
      });

      console.log('📢 새 인증 신청 브로드캐스트:', {
        shopName: verification.shopName,
        userName: verification.userName
      });
    } else {
      console.warn('⚠️ Socket.io 미활성화 - 브로드캐스트 불가능');
    }

    res.status(201).json({
      success: true,
      message: '인증 신청이 완료되었습니다',
      data: verification
    });
  } catch (error) {
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    console.error('인증 신청 에러:', error);
    res.status(500).json({
      success: false,
      message: error.message || '인증 신청에 실패했습니다'
    });
  }
});

// 내 인증 신청 목록 조회 (알바생)
// 내 인증된 매장 가져오기
router.get('/my', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const verifications = await Verification.find({ userId, status: 'approved' })
      .select('shopName shopId shopAddress status createdAt');
    
    res.json({
      success: true,
      data: verifications
    });
  } catch (error) {
    console.error('내 인증 매장 조회 실패:', error);
    res.status(500).json({ success: false, message: '조회 실패' });
  }
});

router.get('/my-applications', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const applications = await Verification.find({ userId })
      .select('-verificationFile.filePath')
      .sort('-createdAt');

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    console.error('인증 신청 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '조회에 실패했습니다'
    });
  }
});

// 가게의 대기 중인 인증 신청 목록 (사장님)
router.get('/pending/:shopId', auth, async (req, res) => {
  try {
    const { shopId } = req.params;

    console.log('🔍 인증 신청 조회 - 가게ID:', shopId);

    // 정확한 가게ID 매칭
    const applications = await Verification.find({
      shopId,
      status: 'pending'
    })
      .select('-verificationFile.filePath')
      .sort('-createdAt');

    console.log(`📊 조회 결과: ${applications.length}건 발견`);

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    console.error('❌ 대기 중인 신청 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '조회에 실패했습니다'
    });
  }
});

// 인증 파일 조회
router.get('/file/:verificationId', auth, async (req, res) => {
  try {
    const { verificationId } = req.params;

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: '인증 정보를 찾을 수 없습니다'
      });
    }

    const filePath = verification.verificationFile.filePath;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: '파일을 찾을 수 없습니다'
      });
    }

    res.download(filePath, verification.verificationFile.originalName);
  } catch (error) {
    console.error('파일 다운로드 에러:', error);
    res.status(500).json({
      success: false,
      message: '파일 다운로드에 실패했습니다'
    });
  }
});

// 인증 파일 미리보기 (이미지만)
router.get('/preview/:verificationId', async (req, res) => {
  try {
    const { verificationId } = req.params;

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: '인증 정보를 찾을 수 없습니다'
      });
    }

    const filePath = verification.verificationFile.filePath;

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: '파일을 찾을 수 없습니다'
      });
    }

    // 이미지 파일인지 확인
    const ext = path.extname(filePath).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.gif'].includes(ext)) {
      return res.status(400).json({
        success: false,
        message: '이미지 파일만 미리보기 가능합니다'
      });
    }

    res.sendFile(path.resolve(filePath));
  } catch (error) {
    console.error('파일 미리보기 에러:', error);
    res.status(500).json({
      success: false,
      message: '미리보기에 실패했습니다'
    });
  }
});

// 인증 신청 승인
router.post('/:verificationId/approve', auth, async (req, res) => {
  try {
    const { verificationId } = req.params;
    const ownerId = req.user.id;

    const verification = await Verification.findByIdAndUpdate(
      verificationId,
      {
        status: 'approved',
        ownerId,
        approvedAt: new Date()
      },
      { new: true }
    );

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: '인증 정보를 찾을 수 없습니다'
      });
    }

    // Socket.io 이벤트 발생
    if (global.io) {
      global.io.emit('verification-updated', {
        verificationId: verification._id,
        userId: verification.userId,
        status: 'approved',
        message: `${verification.shopName}의 인증이 승인되었습니다`
      });
    }

    res.json({
      success: true,
      message: '인증이 승인되었습니다',
      data: verification
    });
  } catch (error) {
    console.error('승인 에러:', error);
    res.status(500).json({
      success: false,
      message: '승인에 실패했습니다'
    });
  }
});

// 인증 신청 거부
router.post('/:verificationId/reject', auth, async (req, res) => {
  try {
    const { verificationId } = req.params;
    const { rejectionReason } = req.body;
    const ownerId = req.user.id;

    const verification = await Verification.findByIdAndUpdate(
      verificationId,
      {
        status: 'rejected',
        ownerId,
        rejectionReason,
        rejectedAt: new Date()
      },
      { new: true }
    );

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: '인증 정보를 찾을 수 없습니다'
      });
    }

    // Socket.io 이벤트 발생
    if (global.io) {
      global.io.emit('verification-updated', {
        verificationId: verification._id,
        userId: verification.userId,
        status: 'rejected',
        message: `${verification.shopName}의 인증이 거부되었습니다`,
        reason: rejectionReason
      });
    }

    res.json({
      success: true,
      message: '거부 처리되었습니다',
      data: verification
    });
  } catch (error) {
    console.error('거부 에러:', error);
    res.status(500).json({
      success: false,
      message: '거부 처리에 실패했습니다'
    });
  }
});

// 인증 정보 조회
router.get('/:verificationId', async (req, res) => {
  try {
    const { verificationId } = req.params;

    const verification = await Verification.findById(verificationId);

    if (!verification) {
      return res.status(404).json({
        success: false,
        message: '인증 정보를 찾을 수 없습니다'
      });
    }

    res.json({
      success: true,
      data: verification
    });
  } catch (error) {
    console.error('인증 정보 조회 에러:', error);
    res.status(500).json({
      success: false,
      message: '조회에 실패했습니다'
    });
  }
});

export default router;
