import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notifications] = useState([
    { id: 1, message: '새로운 알바 공고가 올라왔습니다', time: '5분 전' },
    { id: 2, message: '후기에 좋아요가 달렸습니다', time: '1시간 전' },
    { id: 3, message: '지원한 가게에서 연락이 왔습니다', time: '3시간 전' }
  ]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleProfileClick = () => {
    if (user?.role === 'owner') {
      navigate('/mypage/owner');
    } else {
      navigate('/mypage/worker');
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isReviewPage = () => {
    return location.pathname.includes('reviews') || location.pathname.includes('review');
  };

  const isMyPage = () => {
    return location.pathname.includes('mypage');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* 로고 */}
        <div className="navbar-logo" onClick={() => navigate('/')}>
          <span className="logo-icon">🏢</span>
          <span className="logo-text">알바들의 속사정</span>
        </div>

        {/* 네비게이션 메뉴 */}
        <div className="navbar-menu">
          <a 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => navigate('/')}
          >
            홈
          </a>
          <a 
            className={`nav-link ${isActive('/jobs') || location.pathname.startsWith('/jobs/') ? 'active' : ''}`}
            onClick={() => navigate('/jobs')}
          >
            알바 공고
          </a>

          {/* 후기 드롭다운 */}
          <div className="dropdown-wrapper">
            <a 
              className={`nav-link dropdown-toggle ${isReviewPage() ? 'active' : ''}`}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              후기
            </a>
            {dropdownOpen && (
              <div className="dropdown-menu">
                <a 
                  className="dropdown-item"
                  onClick={() => {
                    navigate('/review/new');
                    setDropdownOpen(false);
                  }}
                >
                  후기 작성
                </a>
                <a 
                  className="dropdown-item"
                  onClick={() => {
                    navigate('/reviews');
                    setDropdownOpen(false);
                  }}
                >
                  후기 보기
                </a>
              </div>
            )}
          </div>

          {/* 인증 메뉴 - 알바생만 */}
          {user?.role !== 'owner' && (
            <a 
              className="nav-link"
              onClick={() => navigate('/verify')}
              style={{ cursor: 'pointer' }}
            >
              인증
            </a>
          )}
        </div>

        {/* 오른쪽 메뉴 */}
        <div className="navbar-right">
          {user ? (
            <>
              <a 
                className={`nav-link profile-icon ${isMyPage() ? 'active' : ''}`}
                onClick={handleProfileClick}
                title="프로필"
              >
                👤
              </a>
              
              {/* 알림 아이콘 */}
              <div 
                className="notification-wrapper"
                onMouseEnter={() => setNotificationOpen(true)}
                onMouseLeave={() => setNotificationOpen(false)}
              >
                <a 
                  className="nav-link notification-icon"
                  onClick={() => navigate('/notifications')}
                  title="알림"
                  style={{ position: 'relative' }}
                >
                  🔔
                  {notifications.length > 0 && (
                    <span className="notification-badge">{notifications.length}</span>
                  )}
                </a>
                
                {/* 알림 팝업 */}
                {notificationOpen && (
                  <div className="notification-dropdown">
                    <div style={{
                      padding: '16px',
                      borderBottom: '1px solid #f0f0f0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <h3 style={{ margin: 0, fontSize: '16px', color: '#333', fontWeight: 700 }}>알림</h3>
                      <button 
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          cursor: 'pointer',
                          fontSize: '18px'
                        }}
                        onClick={() => setNotificationOpen(false)}
                      >
                        ✕
                      </button>
                    </div>
                    <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <div key={notif.id} className="notification-item">
                            <p className="notification-message">{notif.message}</p>
                            <p className="notification-time">{notif.time}</p>
                          </div>
                        ))
                      ) : (
                        <p style={{ textAlign: 'center', color: '#999', padding: '20px' }}>
                          알림이 없습니다
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <a 
                className={`nav-link settings-icon ${location.pathname === '/settings' ? 'active' : ''}`}
                onClick={() => navigate('/settings')}
                title="설정"
              >
                ⚙️
              </a>
              
              {/* 고객센터 메뉴 */}
              <a 
                className="nav-link"
                onClick={() => navigate('/support')}
                style={{ cursor: 'pointer' }}
              >
                고객센터
              </a>
            </>
          ) : (
            <>
              <a 
                className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                onClick={() => navigate('/login')}
              >
                로그인
              </a>
              
              {/* 고객센터 메뉴 - 로그아웃 상태 */}
              <a 
                className="nav-link"
                onClick={() => navigate('/support')}
                style={{ cursor: 'pointer' }}
              >
                고객센터
              </a>
              <a 
                className={`nav-link ${isActive('/register') ? 'active' : ''}`}
                onClick={() => navigate('/register')}
              >
                회원가입
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
