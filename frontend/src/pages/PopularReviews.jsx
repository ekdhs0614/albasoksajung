import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './ReviewsPage.css';

function PopularReviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [sortBy, setSortBy] = useState('popular');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPopularReviews();
  }, [sortBy]);

  const fetchPopularReviews = async () => {
    setLoading(true);
    try {
      const dummyReviews = [
        {
          _id: '1',
          shopName: '스타벅스 강남역점',
          rating: 5,
          content: '사장님이 정말 친절하고 일하기 좋은 환경입니다. 급여도 괜찮고 복지도 좋아요!',
          likes: 1234,
          comments: 156,
          createdAt: new Date('2025-4-5')
        },
        {
          _id: '2',
          shopName: '메가커피 홍대입구역점',
          rating: 4,
          content: '바쁜 시간대도 있지만 팀원들이 다 좋아서 일하기 편해요. 추천합니다!',
          likes: 987,
          comments: 123,
          createdAt: new Date('2025-4-4')
        },
        {
          _id: '3',
          shopName: '투썸 플레이스 강남역점',
          rating: 5,
          content: '매니저가 정말 좋은 사람이고 직원들도 다 친절해요. 일하면서 많이 배웠습니다.',
          likes: 856,
          comments: 98,
          createdAt: new Date('2025-4-3')
        },
        {
          _id: '4',
          shopName: '버거킹 서초점',
          rating: 4,
          content: '시급도 좋고 근무 환경이 깔끔해요. 알바 처음 하는 사람들도 환영합니다!',
          likes: 745,
          comments: 87,
          createdAt: new Date('2025-4-2')
        },
        {
          _id: '5',
          shopName: '빽다방 서울대점',
          rating: 5,
          content: '사장님이 직원을 정말 소중하게 대해주세요. 일하면서 행복했습니다!',
          likes: 654,
          comments: 76,
          createdAt: new Date('2025-4-1')
        }
      ];

      let sortedReviews = [...dummyReviews];
      if (sortBy === 'popular') {
        sortedReviews.sort((a, b) => b.likes - a.likes);
      } else if (sortBy === 'latest') {
        sortedReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortBy === 'rating') {
        sortedReviews.sort((a, b) => b.rating - a.rating);
      }

      setReviews(sortedReviews);
    } catch (error) {
      console.error('인기글 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reviews-page">
      <div className="reviews-header">
        <div className="sort-tabs">
          <button
            className={`sort-tab ${sortBy === 'popular' ? 'active' : ''}`}
            onClick={() => setSortBy('popular')}
          >
            인기순
          </button>
          <button
            className={`sort-tab ${sortBy === 'latest' ? 'active' : ''}`}
            onClick={() => setSortBy('latest')}
          >
            최신순
          </button>
          <button
            className={`sort-tab ${sortBy === 'rating' ? 'active' : ''}`}
            onClick={() => setSortBy('rating')}
          >
            평점순
          </button>
        </div>
        <div className="header-banner">
          🔥 인기글
        </div>
      </div>

      <div className="reviews-container">
        {loading ? (
          <div className="loading">로딩 중...</div>
        ) : reviews.length > 0 ? (
          reviews.map(review => (
            <div key={review._id} className="review-card">
              <div className="review-header-info">
                <h3 className="shop-name">{review.shopName}</h3>
                <div className="rating-stars">
                  {'⭐'.repeat(review.rating)}
                  <span className="rating-number">{review.rating}/5</span>
                </div>
                <span className="review-date">
                  {new Date(review.createdAt).toLocaleDateString('ko-KR')}
                </span>
              </div>

              <div className="review-content-box">
                <p className="review-content">{review.content}</p>
              </div>

              <div className="review-footer">
                <button className="action-btn">
                  👍 {review.likes}
                </button>
                <button className="action-btn">
                  💬 {review.comments}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p>인기글이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PopularReviews;