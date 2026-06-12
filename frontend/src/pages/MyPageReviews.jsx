import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './MyPage.css';

export default function MyPageReviews() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const savedReviews = JSON.parse(localStorage.getItem(`myReviews_${user?._id}`) || '[]');
    setReviews(savedReviews);
  }, [user]);

  const handleDelete = (reviewId) => {
    const updatedReviews = reviews.filter(r => r._id !== reviewId);
    localStorage.setItem(`myReviews_${user?._id}`, JSON.stringify(updatedReviews));
    setReviews(updatedReviews);
  };

  return (
    <div className="mypage-container">
      <div className="mypage-header">
        <h1>✍️ 내가 쓴 후기</h1>
        <p>작성한 모든 후기를 확인하세요</p>
      </div>

      <div className="mypage-content" style={{ gridTemplateColumns: '1fr' }}>
        <div className="mypage-section">
          <button onClick={() => navigate('/mypage/worker')} style={{ marginBottom: '20px', padding: '10px 20px', background: '#c9a876', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            ← 돌아가기
          </button>

          {reviews.length > 0 ? (
            <div className="reviews-list" style={{ maxHeight: 'none' }}>
              {reviews.map(review => (
                <div key={review._id} className="review-item" style={{ position: 'relative' }}>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(review._id)}
                    style={{ position: 'absolute', top: '10px', right: '10px' }}
                  >
                    ✕
                  </button>
                  <div className="review-header">
                    <h3>{review.shopName}</h3>
                    <span className="rating">⭐ {review.rating}/5</span>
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
      </div>
    </div>
  );
}
