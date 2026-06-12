import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import KakaoMap from '../components/KakaoMap';
import { globalShopsData } from '../data/globalKakaoData';
import '../styles/MapPage.css';

export default function MapPage() {
  const navigate = useNavigate();
  const [hotJobs, setHotJobs] = useState([]);

  useEffect(() => {
    // 기본 샘플 데이터
    const defaultJobs = [
      { id: 1, name: '스타벅스 강남점', category: '카페', wage: '11,000원', distance: '0.3km' },
      { id: 2, name: '이디야커피 역삼점', category: '카페', wage: '10,500원', distance: '0.5km' },
      { id: 3, name: 'CU 편의점 삼성점', category: '편의점', wage: '9,860원', distance: '0.2km' },
      { id: 4, name: '맥도날드 선릉역점', category: '패스트푸드', wage: '10,200원', distance: '0.8km' },
      { id: 5, name: '올리브영 테헤란로점', category: '드럭스토어', wage: '10,800원', distance: '0.6km' }
    ];

    const loadHotJobs = () => {
      if (globalShopsData && globalShopsData.length > 0) {
        // 실제 위치 기반 데이터에서 가져오기
        const shuffled = [...globalShopsData].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 5).map((shop, index) => {
          const shopName = shop.place_name || shop.name || '';
          return {
            id: index,
            name: shopName || defaultJobs[index].name,
            category: shop.category_name?.split('>').pop()?.trim() || '카페',
            wage: Math.floor(Math.random() * 3000 + 9860).toLocaleString() + '원',
            distance: shop.distance ? `${(shop.distance / 1000).toFixed(1)}km` : '근처'
          };
        });
        setHotJobs(selected);
      } else {
        setHotJobs(defaultJobs);
      }
    };

    // 초기 로드
    loadHotJobs();

    // 데이터 로드 대기
    const interval = setInterval(() => {
      if (globalShopsData && globalShopsData.length > 0) {
        loadHotJobs();
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="map-page-container">
      {/* 왼쪽: 전체 지도 */}
      <div className="map-section">
        <button className="map-back-btn" onClick={() => navigate(-1)}>← 돌아가기</button>
        <KakaoMap />
      </div>

      {/* 오른쪽: HOT 알바 섹션 */}
      <div className="reviews-sidebar">
        <div className="sidebar-header">
          <h2>🔥 내 주변 HOT 알바!</h2>
          <p>지금 가장 인기있는 알바</p>
        </div>
        <div className="sidebar-reviews">
          {hotJobs.map((job) => (
            <div 
              key={job.id} 
              className="review-item" 
              onClick={() => navigate(`/shop/${encodeURIComponent(job.name)}`)}
            >
              <p className="review-shop">{job.name}</p>
              <p className="review-content" style={{ color: '#c9a876', fontWeight: 600 }}>
                💰 시급 {job.wage}
              </p>
              <div className="review-meta">
                <span>📍 {job.distance}</span>
                <span>🏷️ {job.category}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
