import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './HonestReviews.css';

function HonestReviews() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchShop, setSearchShop] = useState('');

  // 예시 후기 데이터
  const sampleReview = {
    _id: 'sample-001',
    shopName: '스타벅스 강남역점',
    category: '카페',
    rating: 4,
    content: '시급이 12,000원으로 괜찮은 편입니다. 매니저분이 친절하고 직원들과의 분위기도 좋습니다. 다만 주말에는 손님이 많아서 바쁜 편이고, 서빙과 계산을 동시에 해야 할 때가 있어서 체력이 필요합니다. 교육도 충실하게 해주시고, 복지도 직원 음료 무료 제공 등 좋은 편입니다. 대학생이나 직장인 부업으로 추천합니다!',
    author: '익명',
    createdAt: new Date().toISOString(),
    likes: 24
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, selectedCategory, searchShop]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const mockReviews = [sampleReview];
      
      try {
        const response = await api.get('/reviews');
        if (response.data.data) {
          setReviews([...mockReviews, ...response.data.data]);
        } else {
          setReviews(mockReviews);
        }
      } catch (error) {
        console.warn('API 호출 실패, 예시 데이터만 표시:', error);
        setReviews(mockReviews);
      }
    } catch (error) {
      console.error('후기 조회 실패:', error);
      setReviews([sampleReview]);
    } finally {
      setLoading(false);
    }
  };

  const filterReviews = () => {
    let filtered = reviews;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(review => review.category === selectedCategory);
    }

    if (searchShop.trim()) {
      filtered = filtered.filter(review =>
        review.shopName.toLowerCase().includes(searchShop.toLowerCase())
      );
    }

    setFilteredReviews(filtered);
  };

  const categories = [
    { value: 'all', label: '전체' },
    { value: '카페', label: '☕ 카페' },
    { value: '음식점', label: '🍽️ 음식점' },
    { value: '편의점', label: '🏪 편의점' },
    { value: '베이커리', label: '🥐 베이커리' },
    { value: '패스트푸드', label: '🍔 패스트푸드' },
    { value: '소매점', label: '🛍️ 소매점' },
    { value: '기타', label: '📌 기타' }
  ];

  return (
    <div className="honest-reviews-wrapper">
      {/* 좌측 필터 */}
      <aside className="reviews-sidebar">
        <div className="filter-section">
          <h3>필터</h3>
          
          {/* 업종 필터 */}
          <div className="filter-group">
            <label>업종 선택</label>
            <div className="category-buttons">
              {categories.map(cat => (
                <button
                  key={cat.value}
                  className={`category-btn ${selectedCategory === cat.value ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 가게명 검색 */}
          <div className="filter-group">
            <label>가게명 검색</label>
            <input
              type="text"
              placeholder="가게명을 입력하세요"
              value={searchShop}
              onChange={(e) => setSearchShop(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </aside>

      {/* 우측 후기 목록 */}
      <main className="reviews-main">
        <section className="reviews-section">
          <div className="reviews-header">
            <h2>후기 보기</h2>
            <p className="reviews-count">총 {filteredReviews.length}개의 후기</p>
          </div>

          {loading ? (
            <div className="loading">로딩 중...</div>
          ) : filteredReviews.length > 0 ? (
            <div className="reviews-list">
              {filteredReviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="review-info">
                      <h4 className="shop-name">{review.shopName}</h4>
                      <span className="category-badge">{review.category}</span>
                    </div>
                    <div className="review-rating">
                      {'⭐'.repeat(review.rating)}
                      <span className="rating-text">{review.rating}/5</span>
                    </div>
                  </div>

                  <p className="review-content">{review.content}</p>

                  <div className="review-footer">
                    <span className="review-author">작성자: {review.author}</span>
                    <span className="review-date">
                      {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                    <span className="review-likes">👍 {review.likes || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>해당하는 후기가 없습니다</p>
              {isAuthenticated && (
                <button
                  className="write-review-btn"
                  onClick={() => navigate('/review/new')}
                >
                  ✍️ 첫 후기 작성하기
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default HonestReviews;