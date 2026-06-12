import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import './ReviewsPage.css';

function ScamReviews() {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [sortBy, setSortBy] = useState('latest');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScamReviews();
  }, [sortBy]);

  const fetchScamReviews = async () => {
    setLoading(true);
    try {
      const dummyReviews = [
        {
          _id: '1',
          shopName: 'GS25 광화문역점',
          rating: 1,
          content: '봉투는 100원인데 왜 그냥 달라고 하지? 100원이 없나? 거지들 왤케 많아.',
          likes: 234,
          comments: 45,
          createdAt: new Date('2025-4-5')
        },
        {
          _id: '2',
          shopName: '투썸 플레이스 강남역점',
          rating: 1,
          content: '제발 매장 포크나 나이프 훔쳐가지 좀 마라. 포크 살 돈도 없어서 케이크 어케 사먹냐. 매장에서 포크나이프 개수 다 세어 놓는데 맨날 휴지통 뒤져야 해서 힘들어죽겠다.',
          likes: 567,
          comments: 89,
          createdAt: new Date('2025-4-4')
        },
        {
          _id: '3',
          shopName: '메가커피 홍대입구역점',
          rating: 2,
          content: '뜨거운 차를 시켰는데 티백만 담긴 빈 컵 다시 가져와서 뜨거운 물 채워달라는 건 무슨 사고지. 그럼 음료 한 잔을 공짜로 더 달라는 거랑 똑같은 소리 아닌가.',
          likes: 892,
          comments: 156,
          createdAt: new Date('2025-4-3')
        },
        {
          _id: '4',
          shopName: '버거킹 서초점',
          rating: 1,
          content: '손님이 음식을 물에 빠뜨려서 환불해달라고 했어요. 명백히 손님 잘못인데 자꾸 우리 책임이라고 우기는 진상 손님이었어요.',
          likes: 445,
          comments: 72,
          createdAt: new Date('2025-4-2')
        },
        {
          _id: '5',
          shopName: '빽다방 서울대점',
          rating: 1,
          content: '손님이 주문한 음료를 다 마신 후에 맛이 이상하다고 환불을 요청했어요. 진짜 황당한 진상 손님이었습니다.',
          likes: 678,
          comments: 123,
          createdAt: new Date('2025-4-1')
        }
      ];

      let sortedReviews = [...dummyReviews];
      if (sortBy === 'latest') {
        sortedReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      } else if (sortBy === 'popular') {
        sortedReviews.sort((a, b) => b.likes - a.likes);
      } else if (sortBy === 'rating') {
        sortedReviews.sort((a, b) => a.rating - b.rating);
      }

      setReviews(sortedReviews);
    } catch (error) {
      console.error('진상썰 조회 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reviews-page">
      <div className="reviews-header">
        <div className="sort-tabs">
          <button
            className={`sort-tab ${sortBy === 'latest' ? 'active' : ''}`}
            onClick={() => setSortBy('latest')}
          >
            최신순
          </button>
          <button
            className={`sort-tab ${sortBy === 'popular' ? 'active' : ''}`}
            onClick={() => setSortBy('popular')}
          >
            인기순
          </button>
          <button
            className={`sort-tab ${sortBy === 'rating' ? 'active' : ''}`}
            onClick={() => setSortBy('rating')}
          >
            평점순
          </button>
        </div>
        <div className="header-banner">
          👿 진상썰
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
            <p>진상썰이 없습니다</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ScamReviews;