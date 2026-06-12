import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/JobApplication.css';

export default function JobApplication() {
  const { jobId, shopName } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const decodedShopName = shopName ? decodeURIComponent(shopName) : '';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    experience: '',
    message: ''
  });
  const [profilePhoto, setProfilePhoto] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('파일 크기는 5MB 이하여야 합니다.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    // 사용자 정보 자동 입력
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.username || '',
        email: user.email || '',
        phone: '010-9128-9437'
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.message.trim()) {
      alert('한 마디를 입력해주세요!');
      return;
    }

    setIsSubmitting(true);
    try {
      // 지원 데이터 저장
      const applicationData = {
        jobId,
        userId: user?._id,
        ...formData,
        appliedAt: new Date().toISOString()
      };

      // 로컬스토리지에 저장
      const key = `jobApplications_${user?._id}`;
      const existingApplications = JSON.parse(localStorage.getItem(key) || '[]');
      existingApplications.push(applicationData);
      localStorage.setItem(key, JSON.stringify(existingApplications));

      navigate('/application/complete', { state: { shopName: decodedShopName } });
    } catch (error) {
      console.error('지원 실패:', error);
      alert('지원 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="job-application-container">
      <div className="application-wrapper">
        <div className="application-header">
          <div className="header-top">
            <button className="back-btn" onClick={() => navigate('/jobs')}>
              ← 돌아가기
            </button>
            {shopName && (
              <button className="info-btn" onClick={() => navigate(`/shop/${shopName}`)}>
                📍 가게정보
              </button>
            )}
          </div>
          <h1>💼 알바 지원</h1>
          {decodedShopName && <p className="shop-name-text">{decodedShopName}</p>}
          <p>성실하게 작성해주세요!</p>
        </div>

        <form onSubmit={handleSubmit} className="application-form">
          {/* 사진 업로드 섹션 */}
          <section className="form-section">
            <h2>📷 사진 업로드</h2>
            <p className="section-subtitle" style={{ color: '#ff6b6b', fontWeight: 600 }}>
              (실제 얼굴 사진을 넣어주세요.)
            </p>
            
            <div className="form-group">
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px'
              }}>
                <label 
                  htmlFor="profile-photo"
                  style={{
                    width: '150px',
                    height: '150px',
                    border: '3px dashed #c9a876',
                    borderRadius: '50%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    background: profilePhoto ? 'transparent' : '#f9f9f9',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {profilePhoto ? (
                    <img 
                      src={profilePhoto} 
                      alt="프로필 사진" 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover' 
                      }} 
                    />
                  ) : (
                    <>
                      <span style={{ fontSize: '40px', marginBottom: '8px' }}>📷</span>
                      <span style={{ fontSize: '13px', color: '#999' }}>사진 업로드</span>
                    </>
                  )}
                </label>
                <input
                  type="file"
                  id="profile-photo"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
                {profilePhoto && (
                  <button 
                    type="button"
                    onClick={() => setProfilePhoto(null)}
                    style={{
                      padding: '6px 12px',
                      background: '#ff6b6b',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    사진 삭제
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* 개인 정보 섹션 */}
          <section className="form-section">
            <h2>👤 기본 정보</h2>
            
            <div className="form-group">
              <label>이름</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled
                className="form-input disabled"
              />
            </div>

            <div className="form-group">
              <label>이메일</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled
                className="form-input disabled"
              />
            </div>

            <div className="form-group">
              <label>연락처</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled
                className="form-input disabled"
              />
            </div>
          </section>

          {/* 경력 정보 섹션 */}
          <section className="form-section">
            <h2>📋 경력 정보</h2>
            
            <div className="form-group">
              <label>이전 경력</label>
              <textarea
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                placeholder="이전에 근무했던 곳이나 경력을 입력해주세요 (선택사항)"
                className="form-textarea"
                rows="4"
              />
            </div>
          </section>

          {/* 한 마디 섹션 */}
          <section className="form-section">
            <h2>💬 사장님께 한 마디</h2>
            <p className="section-subtitle">지원하면서 하고싶은 말을 자유롭게 써주세요!</p>
            
            <div className="form-group">
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="예: 성실하게 일하겠습니다. 근무 시간은 유연하게 조정 가능합니다..."
                className="form-textarea"
                rows="6"
                required
              />
              <span className="char-count">{formData.message.length}/500</span>
            </div>
          </section>

          {/* 제출 버튼 */}
          <button 
            type="submit" 
            className="submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? '지원 중...' : '🚀 지원하기'}
          </button>
        </form>
      </div>
    </div>
  );
}
