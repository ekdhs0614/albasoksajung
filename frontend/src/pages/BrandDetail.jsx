import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ReviewCard from '../components/ReviewCard';
import '../styles/BrandDetail.css';

export default function BrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [brand, setBrand] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBrandDetail();
  }, [id]);

  const fetchBrandDetail = async () => {
    try {
      setLoading(true);
      const [brandRes, statsRes] = await Promise.all([
        api.get(`/brands/${id}`),
        api.get(`/brands/${id}/stats`)
      ]);
      setBrand(brandRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('브랜드 상세 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!brand) {
    return <div className="error">브랜드를 찾을 수 없습니다.</div>;
  }

  return (
    <div className="brand-detail-container">
      <button className="back-btn" onClick={() => navigate('/brands')}>
        ← 돌아가기
      </button>

      <div className="brand-detail-header">
        <div className="brand-logo-large">{brand.logo}</div>
        <div className="brand-detail-info">
          <h1>{brand.name}</h1>
          <p className="brand-description">{brand.description}</p>
          <div className="brand-detail-stats">
            <div className="stat-item">
              <span className="stat-label">평점</span>
              <span className="stat-value">⭐ {stats?.averageRating || 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">리뷰</span>
              <span className="stat-value">📝 {stats?.totalReviews || 0}개</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">지점</span>
              <span className="stat-value">🏪 {stats?.totalShops || 0}개</span>
            </div>
          </div>
        </div>
      </div>

      <div className="brand-shops-section">
        <h2>🏪 {brand.name} 지점</h2>
        <div className="shops-list">
          {brand.shops && brand.shops.length > 0 ? (
            brand.shops.map(shop => (
              <div key={shop._id} className="shop-item">
                <h3>{shop.name}</h3>
                <p className="shop-location">{shop.location || '위치 정보 없음'}</p>
                <div className="shop-rating">
                  ⭐ {shop.averageRating?.toFixed(1) || 0} ({shop.reviewCount || 0}개 리뷰)
                </div>
              </div>
            ))
          ) : (
            <p className="no-shops">등록된 지점이 없습니다.</p>
          )}
        </div>
      </div>

      <div className="brand-reviews-section">
        <h2>📝 {brand.name} 리뷰</h2>
        <div className="reviews-list">
          {brand.shops && brand.shops.length > 0 && brand.shops[0].reviews ? (
            brand.shops[0].reviews.map(review => (
              <ReviewCard key={review._id} review={review} />
            ))
          ) : (
            <p className="no-reviews">아직 리뷰가 없습니다.</p>
          )}
        </div>
      </div>
    </div>
  );
}