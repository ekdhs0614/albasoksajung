import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API_URL from '../config/api';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [userType, setUserType] = useState('worker');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    console.log('🔵 로그인 시도:', formData.email, userType);

    try {
      // 백엔드 API로 로그인 요청
      console.log('🔵 API URL:', API_URL);
      
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: userType
        })
      });

      console.log('🔵 응답 상태:', response.status);
      const data = await response.json();
      console.log('🔵 응답 데이터:', data);

      if (!response.ok) {
        setError(data.message || '로그인에 실패했습니다.');
        return;
      }

      // 로그인한 유저 정보를 우리 앱 상태(Context)에 세팅합니다.
      const userData = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role
      };

      // 토큰 저장
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }

      login(userData);
      navigate('/');
    } catch (err) {
      setError('로그인에 실패했습니다: ' + err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1 className="auth-title">로그인</h1>
        
        {/* 회원 유형 선택 */}
        <div className="user-type-selector">
          <button
            type="button"
            className={`user-type-btn ${userType === 'worker' ? 'active' : ''}`}
            onClick={() => setUserType('worker')}
          >
            🧑‍💼 알바생
          </button>
          <button
            type="button"
            className={`user-type-btn ${userType === 'owner' ? 'active' : ''}`}
            onClick={() => setUserType('owner')}
          >
            👔 사장님
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">이메일</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="이메일을 입력하세요"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">비밀번호</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            로그인
          </button>
        </form>

        <div className="auth-footer">
          <p>
            계정이 없으신가요?{' '}
            <span className="auth-link" onClick={() => navigate('/register')}>
              회원가입
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
