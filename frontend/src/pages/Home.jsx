import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import KakaoMap from '../components/KakaoMap';
import { globalReviewsData, getLatestReviews } from '../data/globalKakaoData';
import { communityPosts } from '../data/communityData';
import '../styles/Home.css';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [latestReviews, setLatestReviews] = useState([]);
  const [latestCommunityPosts, setLatestCommunityPosts] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  // 사장님 여부 확인
  const isOwner = user?.role === 'owner';
  const communityTitle = isOwner ? '🏢 쫑알쫑알' : '💬 속닥속닥';
  const communityRoute = isOwner ? '/owner-community' : '/community';

  // 커뮤니티 게시글에서 최신 3개 가져오기
  useEffect(() => {
    const storageKey = isOwner ? 'ownerCommunityPosts' : 'communityPosts';
    const posts = JSON.parse(localStorage.getItem(storageKey) || '[]');
    
    if (posts.length === 0 && !isOwner) {
      // 알바생 커뮤니티는 기본 데이터 사용
      const sorted = [...communityPosts].sort((a, b) => b.createdAt - a.createdAt);
      setLatestCommunityPosts(sorted.slice(0, 3));
    } else if (posts.length > 0) {
      const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt);
      setLatestCommunityPosts(sorted.slice(0, 3));
    }
  }, [isOwner]);

  // 전역 데이터에서 최신 후기 가져오기 (무한 루프 제거 버전)
  useEffect(() => {
    if (globalReviewsData && globalReviewsData.length > 0) {
      setLatestReviews(getLatestReviews(3));
    } else {
      setLatestReviews([]); // 가짜 데이터 캐시 방지 및 청소
    }
  }, []);

  // 사용자 위치 가져오기
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => {
          // 위치 권한 거부 시 기본값 (서울 시청)
          setUserLocation({ lat: 37.5665, lng: 126.9780 });
        }
      );
    }
  }, []);

  // 추천 공고 가져오기 (빈 상태 - 공고가 없음)
  useEffect(() => {
    // 추천 공고 기능은 백엔드 API 통합 후 활성화
    setRecommendedJobs([]);
  }, []);

  const categories = [
    { id: 1, name: '음식점', icon: '🍽️', color: '#c9a876' },
    { id: 2, name: '카페', icon: '☕', color: '#c9a876' },
    { id: 3, name: '편의점', icon: '🏪', color: '#c9a876' },
    { id: 4, name: '베이커리', icon: '🥐', color: '#c9a876' },
    { id: 5, name: '패스트푸드', icon: '🍔', color: '#c9a876' },
    { id: 6, name: '소매점', icon: '🛍️', color: '#c9a876' },
    { id: 7, name: '배달·배송', icon: '🚴', color: '#c9a876' },
    { id: 8, name: '돌봄', icon: '👶', color: '#c9a876' },
    { id: 9, name: '기타', icon: '⭐', color: '#c9a876' }
  ];

  return (
    <div className="home-container">
      {/* 상단 배너 섹션 */}
      <section className="banner-section">
        <div className="banner-content">
          <h1>당신의 알바를 응원합니다</h1>
          <p>어떤 알바 후기를 찾고 계시나요?</p>
          <div className="search-box">
            <input 
              type="text" 
              placeholder="어떤 알바 후기를 찾고 계시나요?" 
              className="search-input"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.target.value.trim()) {
                  navigate(`/reviews?shopName=${encodeURIComponent(e.target.value.trim())}`);
                }
              }}
            />
          </div>
        </div>
      </section>

      {/* 중단 섹션 - 지도 + 속닥속닥 */}
      <section className="middle-section">
        <div className="middle-container">
          {/* 왼쪽: 카카오 지도 */}
          <div className="map-section" onClick={() => navigate('/map')} style={{ cursor: 'pointer' }}>
            <KakaoMap />
          </div>

          {/* 오른쪽: 커뮤니티 + 업종선택 */}
          <div className="right-section">
            {/* 커뮤니티 (알바생: 속닥속닥, 사장님: 쫑알쫑알) */}
            <div className="community-box">
              <div className="box-header">
                <h3>{communityTitle}</h3>
                <a href={communityRoute} className="more-link">더보기 →</a>
              </div>
              <div className="community-items">
                {latestCommunityPosts.length > 0 ? (
                  latestCommunityPosts.map((post) => (
                    <div 
                      key={post.id} 
                      className="community-item"
                      onClick={() => navigate(`${communityRoute}/${post.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <p className="item-text">{post.content}</p>
                      <div className="item-stats">
                        <span>👍 {post.likes}</span>
                        <span>💬 {post.comments}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999' }}>
                    <p>아직 게시글이 없습니다</p>
                  </div>
                )}
              </div>
            </div>

            {/* 업종선택 */}
            <div className="category-box">
              <h3>업종 선택</h3>
              <div className="category-grid">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    className="category-btn"
                    onClick={() => {
                      console.log('Navigating to /jobs with category:', category.name);
                      navigate(`/jobs?category=${encodeURIComponent(category.name)}`);
                    }}
                    style={{ '--category-color': category.color }}
                  >
                    <div className="category-icon">{category.icon}</div>
                    <span className="category-name">{category.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 하단 섹션 - 최신 후기 (3순위 방어 조건문 적용) */}
      <section className="latest-section">
        <div className="latest-container">
          <div className="section-header">
            <h2>🔥 따끈따끈 최신 후기</h2>
            <a href="/reviews" className="more-link">더보기 →</a>
          </div>

          <div className="reviews-grid">
            {latestReviews.length > 0 ? (
              latestReviews.map((review) => (
                <div 
                  key={review._id} 
                  className="review-card"
                  onClick={() => navigate(`/reviews/${review._id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-header">
                    <h4>{review.shopName}</h4>
                    <div className="rating">
                      {'⭐'.repeat(Math.floor(review.rating))}
                      <span>{review.rating}/5</span>
                    </div>
                  </div>
                  <p className="card-content">{review.content.substring(0, 60)}...</p>
                  <div className="card-keywords">
                    {review.keywords.slice(0, 2).map((keyword, idx) => (
                      <span key={idx} className="keyword">#{keyword}</span>
                    ))}
                  </div>
                  <div className="card-footer">
                    <span className="date">{review.createdAt.toLocaleDateString('ko-KR')}</span>
                    <div className="stats">
                      <span>👍 {review.likes}</span>
                      <span>💬 {review.comments}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: '#999', width: '100%' }}>
                <p>📝 아직 후기가 없습니다</p>
                <p style={{ fontSize: '14px', marginTop: '8px' }}>첫 번째 후기를 작성해보세요!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 추천 공고 섹션 */}
      <section className="recommend-section">
        <div className="latest-container">
          <div className="section-header">
            <h2>🔥 내 주변 공고</h2>
            <a href="/jobs" className="more-link">더보기 →</a>
          </div>

          <div className="recommend-grid">
            {recommendedJobs.length > 0 ? (
              recommendedJobs.map((job) => (
                <div 
                  key={job._id || job.id} 
                  className="recommend-card"
                  onClick={() => navigate(`/job/apply/${job._id || job.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="card-badge">
                    {job.status === '급구' ? '🔥 급구' : '📋 모집중'}
                  </div>
                  <h4 className="card-title">{job.shopName}</h4>
                  <div className="card-pay">
                    <span className="pay-label">시급</span>
                    <span className="pay-value">{job.hourlyWage?.toLocaleString() || '미정'}원</span>
                  </div>
                  <div className="card-time">
                    <span>⏰ {job.workTime || '미정'}</span>
                  </div>
                  <div className="card-distance">
                    <span>📍 {(job.distance * 111).toFixed(1)}km</span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px 20px', 
                color: '#999', 
                gridColumn: '1 / -1',
                width: '100%'
              }}>
                <p>📋 아직 등록된 공고가 없습니다</p>
                <p style={{ fontSize: '14px', marginTop: '8px' }}>공고를 작성해주세요!</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}