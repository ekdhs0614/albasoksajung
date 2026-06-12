import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
// Firebase 관련 import 제거 - 백엔드 API 사용
import './Auth.css';

function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [userType, setUserType] = useState('worker'); // 'worker' or 'owner'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: 'M'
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

    if (formData.password !== formData.confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      // 백엔드 API로 회원가입 요청
      const apiUrl = 'http://0.0.0.0:5000/api';
      const response = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          age: formData.age,
          gender: formData.gender,
          role: userType
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || '회원가입에 실패했습니다.');
        return;
      }

      alert('회원가입 성공!');
      
      // 로그인 상태 세팅
      login({ 
        email: data.user.email, 
        name: data.user.name, 
        role: data.user.role 
      });

      // 토큰 저장
      if (data.token) {
        localStorage.setItem('authToken', data.token);
      }
      
      navigate('/');
    } catch (err) {
      setError('회원가입 실패: ' + err.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1 className="auth-title">회원가입</h1>
        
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
            <label htmlFor="name">이름</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="이름을 입력하세요"
              required
            />
          </div>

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
            <label htmlFor="age">나이</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              placeholder="나이를 입력하세요"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">성별</label>
            <select
              id="gender"
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="M">남성</option>
              <option value="F">여성</option>
            </select>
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

          <div className="form-group">
            <label htmlFor="confirmPassword">비밀번호 확인</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="비밀번호를 다시 입력하세요"
              required
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            회원가입
          </button>
        </form>

        <div className="auth-footer">
          <p>
            이미 계정이 있으신가요?{' '}
            <span className="auth-link" onClick={() => navigate('/login')}>
              로그인
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;