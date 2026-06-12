import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getShopByName, getReviewsByShopName } from '../data/globalKakaoData';
import { useAuth } from '../context/AuthContext';
import '../styles/ShopDetail.css';

export default function ShopDetail() {
  const { shopName } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const mapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [shopInfo, setShopInfo] = useState(null);
  const [shopReviews, setShopReviews] = useState([]);

  const decodedShopName = decodeURIComponent(shopName);
  const [jobs, setJobs] = useState([]);
  
  // 사장님 계정인지 확인
  const isOwner = user?.role === 'owner';

  // 전역 데이터에서 가게 정보 및 후기 가져오기
  useEffect(() => {
    const loadShopData = async () => {
      const interval = setInterval(() => {
        const shop = getShopByName(decodedShopName);
        const reviews = getReviewsByShopName(decodedShopName);
        
        if (shop) {
          const avgRating = reviews.length > 0 
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) 
            : 4.0;

          setShopInfo({
            name: shop.name,
            address: shop.address,
            category: shop.category,
            rating: avgRating,
            reviewCount: reviews.length,
            phone: shop.phone || '정보 없음',
            hours: '매일 09:00 - 22:00',
            latitude: shop.latitude,
            longitude: shop.longitude,
            kakaoPlaceUrl: shop.kakaoPlaceUrl,
            hasJobPosting: shop.hasJobPosting,
            jobPosting: shop.jobPosting
          });
          
          // 구인공고 생성 (실제 데이터 기반)
          if (shop.hasJobPosting && shop.jobPosting) {
            const jobCount = shop.jobPosting.hasMultiple ? (2 + Math.floor(Math.random() * 2)) : 1;
            const generatedJobs = [];
            
            const positions = ['홀서빙/주방보조', '주말 알바', '오픈/마감 스텝'];
            for (let i = 0; i < jobCount; i++) {
              generatedJobs.push({
                id: i + 1,
                status: Math.random() < 0.3 ? '급구' : '모집중',
                position: positions[i % positions.length],
                wage: `시급 ${shop.jobPosting.hourlyWage.toLocaleString()}원`,
                time: shop.jobPosting.workTime,
                description: i === 0 ? '친절하고 성실한 분 구합니다. 초보 가능!' : i === 1 ? '주말 근무 가능하신 분 환영합니다.' : '오픈 또는 마감 시간대 근무'
              });
            }
            setJobs(generatedJobs);
          } else {
            setJobs([]);
          }
          
          setShopReviews(reviews);
          clearInterval(interval);
        }
      }, 500);

      // 타임아웃 (5초 후에도 못 찾으면 기본값 설정 안 함)
      setTimeout(() => {
        clearInterval(interval);
      }, 5000);
    };

    loadShopData();
  }, [decodedShopName]);

  // 카카오 지도 초기화
  useEffect(() => {
    if (!shopInfo || !mapRef.current) return;
    if (!window.kakao || !window.kakao.maps) {
      console.error('❌ 카카오 지도 API가 로드되지 않았습니다');
      setMapLoaded(true);
      return;
    }

    try {
      console.log('🗺️ 지도 초기화:', shopInfo.name, '위도:', shopInfo.latitude, '경도:', shopInfo.longitude);
      // 매장 위치로 지도 중심 설정
      const centerPosition = new window.kakao.maps.LatLng(shopInfo.latitude, shopInfo.longitude);

      const mapOptions = {
        center: centerPosition,
        level: 3, // 확대 수준
      };

      const map = new window.kakao.maps.Map(mapRef.current, mapOptions);

      // 매장 위치에 마커 추가 (커스텀 마커)
      const markerContent = `
        <div style="
          width:32px;
          height:32px;
          background:linear-gradient(135deg,#ff5252 0%,#ff1744 100%);
          border:3px solid white;
          border-radius:50%;
          display:flex;
          align-items:center;
          justify-content:center;
          box-shadow:0 2px 8px rgba(255,23,68,0.4);
          font-size:18px;
        ">📍</div>
      `;

      const customMarker = new window.kakao.maps.CustomOverlay({
        position: centerPosition,
        content: markerContent,
        yAnchor: 0.5
      });

      customMarker.setMap(map);

      // 매장 이름 인포윈도우
      const infoWindow = new window.kakao.maps.InfoWindow({
        content: `<div style="padding:10px;font-size:14px;font-weight:bold;">${shopInfo.name}</div>`,
      });
      
      const marker = new window.kakao.maps.Marker({
        position: centerPosition,
        map: map,
      });
      
      infoWindow.open(map, marker);

      setMapLoaded(true);
    } catch (error) {
      console.error('❌ 지도 초기화 실패:', error);
      setMapLoaded(true);
    }
  }, [shopInfo]);

  if (!shopInfo) {
    return (
      <div className="shop-detail-container">
        <div className="shop-detail-wrapper">
          <p style={{ textAlign: 'center', padding: '50px' }}>가게 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shop-detail-container">
      <div className="shop-detail-wrapper">
        {/* 헤더 */}
        <div className="detail-header">
          <button onClick={() => navigate(-1)} className="back-button">
            ← 돌아가기
          </button>
        </div>

        {/* 매장 기본 정보 + 지도 */}
        <section className="shop-info-map-wrapper">
          {/* 왼쪽: 매장 기본 정보 */}
          <div className="shop-info-card">
            <h1 className="shop-title">{shopInfo.name}</h1>
            <div className="shop-rating-section">
              <span className="shop-rating">⭐ {shopInfo.rating}</span>
              <span className="shop-review-count">후기 {shopInfo.reviewCount}개</span>
            </div>
            
            <div className="shop-details">
              <div className="detail-item">
                <span className="detail-icon">📍</span>
                <span className="detail-text">{shopInfo.address}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">📞</span>
                <span className="detail-text">{shopInfo.phone}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🕒</span>
                <span className="detail-text">{shopInfo.hours}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🏪</span>
                <span className="detail-text">{shopInfo.category}</span>
              </div>
            </div>

            {/* 지원하기 버튼 - 알바생만 표시 */}
            {!isOwner && (
              <button className="apply-to-job-btn" onClick={() => navigate(`/job/apply/select/${encodeURIComponent(shopInfo.name)}`)}>
                ✍️ 지원하기
              </button>
            )}
          </div>

          {/* 오른쪽: 지도 */}
          <div className="shop-map-card">
            <div ref={mapRef} className="kakao-map" style={{ width: '100%', height: '100%' }}></div>
            {!mapLoaded && (
              <div className="map-loading">
                <p>지도 로드 중...</p>
              </div>
            )}
          </div>
        </section>

        {/* 등록된 후기 */}
        <section className="reviews-section">
          <h2 className="section-title">📝 등록된 후기 ({shopReviews.length})</h2>
          {shopReviews.length > 0 ? (
            <>
              <div className="reviews-list">
                {shopReviews.slice(0, 5).map((review) => (
                  <div key={review.id} className="review-card">
                    <div className="review-header">
                      <div className="review-rating">{'⭐'.repeat(Math.floor(review.rating))}</div>
                      <span className="review-date">{new Date(review.createdAt).toLocaleDateString('ko-KR')}</span>
                    </div>
                    <p className="review-text">{review.content}</p>
                    <div className="review-keywords">
                      {review.keywords.map((keyword, idx) => (
                        <span 
                          key={idx} 
                          className="keyword"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/reviews?keyword=${encodeURIComponent(keyword)}`);
                          }}
                          style={{ cursor: 'pointer' }}
                          title={`#${keyword} 키워드로 검색`}
                        >
                          #{keyword}
                        </span>
                      ))}
                    </div>
                    <span className="review-author">- {review.author}</span>
                  </div>
                ))}
              </div>
              <button className="more-btn" onClick={() => navigate(`/reviews?shopName=${encodeURIComponent(shopInfo.name)}`)}>
                더 많은 후기 보기 →
              </button>
            </>
          ) : (
            <p style={{ textAlign: 'center', color: '#999', padding: '30px' }}>아직 등록된 후기가 없습니다.</p>
          )}
        </section>

        {/* 공고 중인 알바 */}
        <section className="jobs-section">
          <h2 className="section-title">💼 공고 중인 알바 ({jobs.length})</h2>
          <div className="jobs-list">
            {jobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-header">
                  <div className={`job-status ${job.status === '급구' ? 'urgent' : ''}`}>
                    {job.status}
                  </div>
                  <h3 className="job-position">{job.position}</h3>
                </div>
                <div className="job-details">
                  <p className="job-wage">💰 {job.wage}</p>
                  <p className="job-time">⏰ {job.time}</p>
                  <p className="job-description">{job.description}</p>
                </div>
                {!isOwner && (
                  <button className="job-apply-btn" onClick={() => navigate(`/job/apply/${encodeURIComponent(shopInfo.name)}/${job.position.includes('홀') ? 'serving' : job.position.includes('주말') ? 'weekend' : 'opening-closing'}`)}>지원하기</button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
