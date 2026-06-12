import express from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// ✅ 테스트 계정 자동 생성 함수
const ensureTestAccount = async () => {
  try {
    const testEmail = 'alswls04161@gmail.com';
    const existingUser = await User.findOne({ email: testEmail });
    
    if (!existingUser) {
      console.log('🔄 테스트 계정 생성 중...');
      const hashedPassword = await bcryptjs.hash('111111', 10);
      
      const testUser = new User({
        username: '테스트 사용자',
        email: testEmail,
        password: hashedPassword,
        role: 'worker'
      });
      
      await testUser.save();
      console.log('✅ 테스트 계정 생성 완료:', testEmail);
    } else {
      console.log('✅ 테스트 계정 이미 존재:', testEmail);
    }
  } catch (error) {
    console.error('❌ 테스트 계정 생성 실패:', error.message);
  }
};

// 라우터 초기화 시 테스트 계정 생성
ensureTestAccount();

// ✅ 회원가입
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, gender, role } = req.body;

    console.log('📝 회원가입 요청:', { name, email, age, gender, role });

    if (!name || !email || !password || !age || !gender || !role) {
      return res.status(400).json({
        success: false,
        message: '모든 필드를 입력해주세요'
      });
    }

    const existingUser = await User.findOne({ 
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '이미 존재하는 사용자입니다'
      });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const user = new User({
      username: name,
      email: email.toLowerCase(),
      password: hashedPassword,
      age: parseInt(age),
      gender: gender,
      role: role === 'worker' ? 'worker' : role === 'owner' ? 'owner' : 'worker'
    });

    await user.save();

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ 회원가입 성공:', email);

    res.status(201).json({
      success: true,
      message: '회원가입 성공',
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        age: user.age,
        gender: user.gender,
        role: user.role
      }
    });
  } catch (error) {
    console.error('❌ 회원가입 에러:', error);
    res.status(500).json({
      success: false,
      message: '회원가입에 실패했습니다',
      error: error.message
    });
  }
});

// ✅ 로그인
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    console.log('🔐 로그인 요청:', { email, role });

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: '이메일, 비밀번호, 역할을 모두 입력해주세요'
      });
    }

    // 역할 확인
    const dbRole = role === 'worker' ? 'worker' : role === 'owner' ? 'owner' : 'worker';

    // 이메일로만 사용자 검색 (역할은 별도 체크)
    const user = await User.findOne({ 
      email: email.toLowerCase()
    });

    if (!user) {
      console.log('❌ 사용자 없음:', { email });
      return res.status(401).json({
        success: false,
        message: '존재하지 않는 사용자입니다'
      });
    }

    // 역할 체크 (선택적)
    console.log('🔍 DB 역할:', user.role, '요청 역할:', dbRole);

    // 비밀번호 비교
    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      console.log('❌ 비밀번호 불일치:', email);
      return res.status(401).json({
        success: false,
        message: '비밀번호가 일치하지 않습니다'
      });
    }

    // JWT 토큰 생성
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    console.log('✅ 로그인 성공:', email);

    res.json({
      success: true,
      message: '로그인 성공',
      token,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        age: user.age,
        gender: user.gender,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('❌ 로그인 에러:', error);
    res.status(500).json({
      success: false,
      message: '로그인에 실패했습니다',
      error: error.message
    });
  }
});

export default router;