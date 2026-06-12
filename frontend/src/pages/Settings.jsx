import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Settings.css';

function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('account');
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState(null);
  const [nickname, setNickname] = useState(user?.username || '');
  const [isEditingNickname, setIsEditingNickname] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  // 페이지 로드 시 저장된 프로필 사진 불러오기
  useEffect(() => {
    const savedProfileImage = localStorage.getItem('profileImage');
    if (savedProfileImage) {
      setProfilePreview(savedProfileImage);
    }
  }, []);

  const handleDeleteAccount = () => {
    if (window.confirm('정말로 계정을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      alert('계정 삭제 기능은 준비 중입니다.');
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('파일 크기는 5MB 이하여야 합니다.');
        return;
      }
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfilePreview(null);
  };

  const handleNicknameChange = () => {
    if (nickname.trim().length < 2) {
      alert('닉네임은 최소 2자 이상이어야 합니다.');
      return;
    }
    alert('닉네임이 변경되었습니다: ' + nickname);
    setIsEditingNickname(false);
  };

  const handleSaveSettings = () => {
    if (profileImage) {
      localStorage.setItem('profileImage', profilePreview);
      alert('설정이 저장되었습니다! 📸');
    } else {
      alert('변경 사항이 없습니다.');
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    alert('테마가 ' + (newTheme === 'light' ? '라이트' : '다크') + ' 모드로 변경되었습니다.');
  };

  return (
    <div className="settings-page">
      <div className="settings-container">
        <div className="settings-header">
          <h1>⚙️ 설정</h1>
          <p>계정 및 앱 설정을 관리하세요</p>
        </div>

        <div className="settings-content">
          <div className="settings-tabs">
            <button
              className={'tab-btn ' + (activeTab === 'account' ? 'active' : '')}
              onClick={() => setActiveTab('account')}
            >
              계정 설정
            </button>
            <button
              className={'tab-btn ' + (activeTab === 'notification' ? 'active' : '')}
              onClick={() => setActiveTab('notification')}
            >
              알림 설정
            </button>
            <button
              className={'tab-btn ' + (activeTab === 'privacy' ? 'active' : '')}
              onClick={() => setActiveTab('privacy')}
            >
              개인정보
            </button>
          </div>

          <div className="settings-panel">
            {activeTab === 'account' && (
              <div className="settings-section">
                <h2>프로필 설정</h2>
                
                <div className="settings-item profile-image-section">
                  <div className="item-info">
                    <label>프로필 사진</label>
                    <p>JPG, PNG 파일 (최대 5MB)</p>
                  </div>
                  <div className="profile-image-controls">
                    <div className="profile-image-preview">
                      {profilePreview ? (
                        <img src={profilePreview} alt="프로필" />
                      ) : (
                        <div className="no-image">👤</div>
                      )}
                    </div>
                    <div className="profile-image-buttons">
                      {profileImage ? (
                        <>
                          <button className="btn-text-danger" onClick={handleRemoveImage}>
                            삭제
                          </button>
                          <button className="btn-primary" onClick={handleSaveSettings}>
                            저장
                          </button>
                        </>
                      ) : (
                        <>
                          <label htmlFor="profile-upload" className="btn-secondary">
                            {profilePreview ? '변경' : '변경'}
                          </label>
                          <input
                            id="profile-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/jpg"
                            onChange={handleImageChange}
                            style={{ display: 'none' }}
                          />
                          {profilePreview && (
                            <button className="btn-text-danger" onClick={handleRemoveImage}>
                              삭제
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="settings-item">
                  <div className="item-info">
                    <label>닉네임</label>
                    {isEditingNickname ? (
                      <input
                        type="text"
                        className="nickname-input"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="닉네임 입력"
                        maxLength={20}
                      />
                    ) : (
                      <p>{nickname || '닉네임을 설정하세요'}</p>
                    )}
                  </div>
                  {isEditingNickname ? (
                    <div className="nickname-buttons">
                      <button className="btn-primary" onClick={handleNicknameChange}>
                        저장
                      </button>
                      <button className="btn-secondary" onClick={() => setIsEditingNickname(false)}>
                        취소
                      </button>
                    </div>
                  ) : (
                    <button className="btn-secondary" onClick={() => setIsEditingNickname(true)}>
                      변경
                    </button>
                  )}
                </div>

                <hr className="settings-divider" />

                <h2>계정 정보</h2>
                <div className="settings-item">
                  <div className="item-info">
                    <label>이메일</label>
                    <p>{user?.email || '이메일 없음'}</p>
                  </div>
                  <button className="btn-secondary">변경</button>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>비밀번호</label>
                    <p>••••••••</p>
                  </div>
                  <button className="btn-secondary">변경</button>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>계정 유형</label>
                    <p>{user?.role === 'owner' ? '사장님' : '알바생'}</p>
                  </div>
                </div>

                <hr className="settings-divider" />

                <h2>계정 관리</h2>
                <div className="settings-item">
                  <div className="item-info">
                    <label>계정 삭제</label>
                    <p className="warning-text">계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다.</p>
                  </div>
                  <button className="btn-danger" onClick={handleDeleteAccount}>
                    계정 삭제
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'notification' && (
              <div className="settings-section">
                <h2>알림 설정</h2>
                <div className="settings-item">
                  <div className="item-info">
                    <label>푸시 알림</label>
                    <p>새로운 후기, 댓글, 좋아요 알림 받기</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>이메일 알림</label>
                    <p>중요한 업데이트를 이메일로 받기</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>마케팅 알림</label>
                    <p>이벤트 및 프로모션 정보 받기</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div className="settings-section">
                <h2>테마 설정</h2>
                <div className="theme-selector">
                  <div 
                    className={'theme-option ' + (theme === 'light' ? 'active' : '')}
                    onClick={() => handleThemeChange('light')}
                  >
                    <div className="theme-preview light-theme">
                      <div className="theme-bar"></div>
                      <div className="theme-content"></div>
                    </div>
                    <div className="theme-info">
                      <h4>☀️ 라이트 모드</h4>
                      <p>밝은 화면</p>
                    </div>
                  </div>
                  <div 
                    className={'theme-option ' + (theme === 'dark' ? 'active' : '')}
                    onClick={() => handleThemeChange('dark')}
                  >
                    <div className="theme-preview dark-theme">
                      <div className="theme-bar"></div>
                      <div className="theme-content"></div>
                    </div>
                    <div className="theme-info">
                      <h4>🌙 다크 모드</h4>
                      <p>어두운 화면</p>
                    </div>
                  </div>
                </div>

                <hr className="settings-divider" />

                <h2>개인정보 설정</h2>
                <div className="settings-item">
                  <div className="item-info">
                    <label>프로필 공개</label>
                    <p>다른 사용자에게 내 프로필 보이기</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>후기 공개</label>
                    <p>내가 작성한 후기를 다른 사용자에게 보이기</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="settings-item">
                  <div className="item-info">
                    <label>데이터 수집</label>
                    <p>앱 개선을 위한 사용 데이터 수집 허용</p>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider"></span>
                  </label>
                </div>

                <hr className="settings-divider" />

                <h2>법적 정보</h2>
                <div className="settings-item">
                  <button className="btn-text">이용약관</button>
                </div>
                <div className="settings-item">
                  <button className="btn-text">개인정보처리방침</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
