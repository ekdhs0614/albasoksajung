import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

function MyPageWorker() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [myReviews, setMyReviews] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [applications, setApplications] = useState([]);
  const [showAllCertifications, setShowAllCertifications] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState([]); // 나의 인증 현황
  const [profileImage, setProfileImage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // 브라우저 닫기/새로고침 방지
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  useEffect(() => {
    fetchMyData();
    
    // localStorage 변경 감지
    const handleStorageChange = () => {
      fetchMyData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [user?._id]);

  const fetchMyData = async () => {
    // 로컬스토리지에서 사용자별 후기 데이터 가져오기
    const userReviews = JSON.parse(localStorage.getItem(`userReviews_${user?._id}`) || '[]');
    setMyReviews(userReviews);

    // 로컬스토리지에서 사용자별 북마크 데이터 가져오기
    const userBookmarks = JSON.parse(localStorage.getItem(`userBookmarks_${user?._id}`) || '[]');
    setBookmarks(userBookmarks);

    // 로컬스토리지에서 인증 데이터 가져오기
    const userVerifications = JSON.parse(localStorage.getItem(`userShopVerifications_${user?._id}`) || '[]');
    setCertifications(userVerifications);

    // 로컬스토리지에서 지원 현황 데이터 가져오기
    const userApplications = JSON.parse(localStorage.getItem(`jobApplications_${user?._id}`) || '[]');
    setApplications(userApplications);

    // 나의 인증 현황 가져오기
    const myVerifications = JSON.parse(localStorage.getItem(`myVerificationStatus_${user?._id}`) || '[]');
    console.log('📋 나의 인증 현황:', myVerifications);
    setVerificationStatus(myVerifications);
    
    // 프로필 데이터 불러오기
    const savedProfileImage = localStorage.getItem(`userProfileImage_${user?._id}`);
    if (savedProfileImage) {
      setProfileImage(savedProfileImage);
    }
    
    const savedNickname = localStorage.getItem(`userNickname_${user?._id}`) || '';
    setNickname(savedNickname);
    
    const savedBio = localStorage.getItem(`userBio_${user?._id}`) || '';
    setBio(savedBio);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      // 로컬 스토리지에 프로필 사진 저장
      if (profileImage) {
        localStorage.setItem('userProfileImage', profileImage);
      }
      
      // 닉네임 저장
      if (nickname.trim()) {
        localStorage.setItem(`userNickname_${user?._id}`, nickname.trim());
      }
      
      alert('프로필이 성공적으로 저장되었습니다! 📸');
    } catch (error) {
      alert('저장 중 오류가 발생했습니다.');
      console.error('프로필 저장 실패:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // 거리 계산 함수 (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // 지구 반경 (미터)
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c; // 미터 단위
  };

  // 위치 인증하기
  const handleLocationVerify = (shopId, shopName, shopLat, shopLon) => {
    if (!navigator.geolocation) {
      alert('이 브라우저에서는 위치 서비스를 지원하지 않습니다.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLat = position.coords.latitude;
        const currentLon = position.coords.longitude;
        const distance = calculateDistance(currentLat, currentLon, shopLat, shopLon);

        console.log(`📍 현재 위치: ${currentLat}, ${currentLon}`);
        console.log(`🏪 매장 위치: ${shopLat}, ${shopLon}`);
        console.log(`📏 거리: ${distance.toFixed(2)}m`);

        // 100m 이내면 인증 성공
        if (distance <= 100) {
          // 기존 인증 현황 가져오기
          const myVerifications = JSON.parse(localStorage.getItem(`myVerificationStatus_${user?._id}`) || '[]');
          const existingShop = myVerifications.find(v => v.shopId === shopId);

          if (existingShop) {
            // 이미 인증 진행중인 매장
            if (existingShop.locationVerifyCount >= 3) {
              alert('이미 위치 인증을 3회 완료했습니다! ✅');
              return;
            }

            // 마지막 인증 시간 체크 (1시간 간격)
            const lastVerifyTime = existingShop.lastLocationVerifyTime;
            const now = new Date().getTime();
            const timeDiff = now - lastVerifyTime;
            const hoursDiff = timeDiff / (1000 * 60 * 60);

            if (hoursDiff < 1) {
              alert(`다음 인증까지 ${Math.ceil(60 - (timeDiff / (1000 * 60)))}분 남았습니다!`);
              return;
            }

            // 인증 횟수 증가
            existingShop.locationVerifyCount += 1;
            existingShop.lastLocationVerifyTime = now;
            existingShop.locationVerifyHistory.push({
              verifiedAt: now,
              distance: distance.toFixed(2),
              lat: currentLat,
              lon: currentLon
            });

            localStorage.setItem(`myVerificationStatus_${user?._id}`, JSON.stringify(myVerifications));
            
            // 3회 완료 시 관리자 페이지에 승인 요청
            if (existingShop.locationVerifyCount >= 3) {
              // userShopVerifications에 추가 (관리자 승인용)
              const userShopVerifications = JSON.parse(localStorage.getItem(`userShopVerifications_${user?._id}`) || '[]');
              const alreadyExists = userShopVerifications.find(v => v.shopId === shopId);
              
              if (!alreadyExists) {
                userShopVerifications.push({
                  shopId: shopId,
                  shopName: shopName,
                  shopAddress: existingShop.shopAddress,
                  verifiedAt: new Date().toISOString(),
                  status: 'pending',
                  verificationType: 'location',
                  locationVerifyCount: 3
                });
                localStorage.setItem(`userShopVerifications_${user?._id}`, JSON.stringify(userShopVerifications));
              }
              
              alert(`🎉 위치 인증 ${existingShop.locationVerifyCount}/3 완료!\n매장 인증이 완료되었습니다!\n관리자 승인 후 후기 작성이 가능합니다.`);
            } else {
              alert(`✅ 위치 인증 ${existingShop.locationVerifyCount}/3 성공!\n거리: ${distance.toFixed(2)}m`);
            }
            
            fetchMyData();
          } else {
            alert('인증 페이지에서 먼저 매장을 등록해주세요!');
          }
        } else {
          alert(`❌ 매장에서 너무 멀리 떨어져 있습니다.\n현재 거리: ${distance.toFixed(2)}m (30m 이내여야 합니다)`);
        }
      },
      (error) => {
        console.error('위치 가져오기 실패:', error);
        alert('위치 정보를 가져올 수 없습니다. GPS를 켜주세요.');
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // 통계 계산
  const calculateAverageRating = () => {
    if (myReviews.length === 0) return 0;
    const sum = myReviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / myReviews.length).toFixed(1);
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <div className="profile-section">
          <div className="profile-image-upload">
            <label htmlFor="profile-photo" className="profile-circle">
              {profileImage ? (
                <img src={profileImage} alt="프로필" className="profile-preview" />
              ) : (
                <div className="profile-placeholder">
                  📷
                  <span>사진 업로드</span>
                </div>
              )}
            </label>
            <input
              type="file"
              id="profile-photo"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
          </div>
          <div className="profile-info">
            <h1>👋 {user?.username}님, 환영합니다!</h1>
            <p className="user-role">{user?.role === 'owner' ? '👔 사장님' : '🧑‍💼 알바생'}</p>
            
            {/* 속닥속닥 닉네임 설정 */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '13px', color: '#666', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                💬 속닥속닥 닉네임
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력하세요 (최대 10자)"
                maxLength={10}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box'
                }}
              />
              <p style={{ fontSize: '12px', color: '#999', margin: '6px 0 0 0' }}>
                {nickname.trim() ? `"${nickname}" 닉네임으로 댓글 작성 가능` : '닉네임을 설정하지 않으면 익명으로 작성됩니다'}
              </p>
            </div>
            
            <div className="bio-section">
              <textarea
                className="bio-input"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="자기소개를 입력하세요... (최대 200자)"
                maxLength={200}
                rows={3}
              />
              <p className="bio-count">{bio.length}/200</p>
            </div>
          </div>
        </div>

        {/* 내 정보 더보기 섹션 */}
        <div style={{
          marginTop: '30px',
          padding: '20px',
          background: '#f9f9f9',
          borderRadius: '8px',
          border: '1px solid #e0e0e0'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>🔧 내 정보</h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#999' }}>프로필 정보 관리</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => navigate('/mypage/info')}
                style={{
                  padding: '10px 20px',
                  background: '#c9a876',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#b89968'}
                onMouseOut={(e) => e.target.style.background = '#c9a876'}
              >
                더보기 →
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('로그아웃하시겠습니까?')) {
                    logout();
                    navigate('/');
                  }
                }}
                style={{
                  padding: '10px 20px',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => e.target.style.background = '#5a6268'}
                onMouseOut={(e) => e.target.style.background = '#6c757d'}
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 통계 대시보드 섹션 */}
      {/* 통계 대시보드 섹션 */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto 30px',
        background: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'
      }}>
        <h2 style={{ marginBottom: '20px', marginTop: 0 }}>📊 나의 활동 통계</h2>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          gap: 0
        }}>
          <div style={{ flex: 1, textAlign: 'center', padding: '0 16px', borderRight: '2px solid #ddd' }}>
            <div style={{ fontSize: '36px', fontWeight: 700, color: '#c9a876' }}>{myReviews.length}</div>
            <div style={{ fontSize: '13px', color: '#999', fontWeight: 500, marginTop: '8px' }}>총 후기 수</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center', padding: '0 16px', borderRight: '2px solid #ddd' }}>
            <div style={{ fontSize: '36px', fontWeight: 700, color: '#c9a876' }}>{calculateAverageRating()}</div>
            <div style={{ fontSize: '13px', color: '#999', fontWeight: 500, marginTop: '8px' }}>평균 평점</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center', padding: '0 16px', borderRight: '2px solid #ddd' }}>
            <div style={{ fontSize: '36px', fontWeight: 700, color: '#c9a876' }}>{applications.length}</div>
            <div style={{ fontSize: '13px', color: '#999', fontWeight: 500, marginTop: '8px' }}>지원 횟수</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center', padding: '0 16px' }}>
            <div style={{ fontSize: '36px', fontWeight: 700, color: '#c9a876' }}>{certifications.length}</div>
            <div style={{ fontSize: '13px', color: '#999', fontWeight: 500, marginTop: '8px' }}>인증 매장</div>
          </div>
        </div>
      </div>

      <div className="mypage-content">
        {/* 내가 쓴 후기 */}
        <div className="mypage-section">
          <div className="section-header-with-btn">
            <h2>✍️ 내가 쓴 후기 ({myReviews.length})</h2>
            <button className="more-btn" onClick={() => navigate('/mypage/reviews')}>→</button>
          </div>
          {myReviews.length > 0 ? (
            <div className="reviews-list">
              {myReviews.map((review, index) => (
                <div key={review._id} className="review-item">
                  <div className="review-header">
                    <h3>{review.shopName}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="rating">⭐ {review.rating}/5</span>
                      <button
                        className="delete-btn"
                        onClick={() => {
                          const updated = myReviews.filter((_, i) => i !== index);
                          setMyReviews(updated);
                          localStorage.setItem(`myReviews_${user?._id}`, JSON.stringify(updated));
                        }}
                        title="삭제"
                      >✕</button>
                    </div>
                  </div>
                  <p className="review-content">{review.content}</p>
                  <div className="review-date">
                    {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">작성한 후기가 없습니다.</p>
          )}
        </div>



        {/* 인증 완료 매장 */}
        <div className="mypage-section">
          <div className="section-header-with-btn">
            <h2>📋 인증 완료 매장 ({certifications.length})</h2>
            <button className="more-btn" onClick={() => navigate('/mypage/certifications')}>→</button>
          </div>
          {certifications.length > 0 ? (
            <>
              {certifications.filter(c => c.status === 'pending').length > 0 && (
                <div>
                  <h3 className="cert-group-title">⏳ 승인 대기중</h3>
                  <div className="bookmarks-list">
                    {certifications.filter(c => c.status === 'pending').map((cert, index) => (
                      <div key={index} className="bookmark-item">
                        <div style={{ flex: 1 }}>
                          <h3>{cert.shopName}</h3>
                          <span className="category cert-pending">대기중</span>
                        </div>
                        <button 
                          className="delete-btn"
                          onClick={() => {
                            const updatedCerts = certifications.filter((_, i) => i !== index || certifications[i].status !== 'pending');
                            setCertifications(updatedCerts);
                            localStorage.setItem(`userShopVerifications_${user?._id}`, JSON.stringify(updatedCerts));
                          }}
                          title="삭제"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {certifications.filter(c => c.status === 'approved').length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <h3 className="cert-group-title">✅ 승인됨</h3>
                  <div className="bookmarks-list">
                    {certifications.filter(c => c.status === 'approved').map((cert, index) => (
                      <div key={index} className="bookmark-item">
                        <div style={{ flex: 1 }}>
                          <h3>{cert.shopName}</h3>
                          <span className="category cert-approved">승인됨</span>
                        </div>
                        <button 
                          className="delete-btn"
                          onClick={() => {
                            const updatedCerts = certifications.filter((_, i) => i !== index || certifications[i].status !== 'approved');
                            setCertifications(updatedCerts);
                            localStorage.setItem(`userShopVerifications_${user?._id}`, JSON.stringify(updatedCerts));
                          }}
                          title="삭제"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="empty-message">인증 완료 매장이 없습니다.</p>
          )}
        </div>

        {/* 지원 현황 */}
        <div className="mypage-section">
          <div className="section-header-with-btn">
            <h2>📝 지원 현황 ({applications.length})</h2>
            <button className="more-btn" onClick={() => navigate('/mypage/applications')}>→</button>
          </div>
          {applications.length > 0 ? (
            <div className="applications-list">
              {applications.map((app, index) => (
                <div key={index} className="application-item">
                  <div className="application-header">
                    <div>
                      <h3>{app.name}</h3>
                      <span className="application-status">대기중</span>
                    </div>
                    <button 
                      className="delete-btn"
                      onClick={() => {
                        const updatedApps = applications.filter((_, i) => i !== index);
                        localStorage.setItem(`myApplications_${user?._id}`, JSON.stringify(updatedApps));
                        setApplications(updatedApps);
                      }}
                      title="삭제"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="application-details">
                    <p className="application-date">
                      지원일: {new Date(app.appliedAt).toLocaleDateString('ko-KR')}
                    </p>
                    <p className="application-message">
                      {app.message.substring(0, 50)}...
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">지원한 알바가 없습니다.</p>
          )}
        </div>

        {/* 즐겨찾기 */}
        <div className="mypage-section">
          <div className="section-header-with-btn">
            <h2>⭐ 즐겨찾기 ({bookmarks.length})</h2>
            <button className="more-btn" onClick={() => navigate('/mypage/bookmarks')}>→</button>
          </div>
          {bookmarks.length > 0 ? (
            <div className="bookmarks-list">
              {bookmarks.map(shop => (
                <div key={shop._id} className="bookmark-item">
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/shops/${shop._id}`)}>
                    <h3>{shop.shopName}</h3>
                    <span className="category">{shop.category}</span>
                  </div>
                  <button 
                    className="delete-btn"
                    onClick={() => {
                      const updatedBookmarks = bookmarks.filter(b => b._id !== shop._id);
                      localStorage.setItem(`myBookmarks_${user?._id}`, JSON.stringify(updatedBookmarks));
                      setBookmarks(updatedBookmarks);
                    }}
                    title="삭제"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-message">즐겨찾기한 가게가 없습니다.</p>
          )}
        </div>

        {/* 전체 저장하기 버튼 */}
        <button 
          className="save-all-btn"
          onClick={handleSaveProfile}
          disabled={isSaving}
        >
          {isSaving ? '저장 중...' : '💾 저장하기'}
        </button>
      </div>
    </div>
  );
}

export default MyPageWorker;
