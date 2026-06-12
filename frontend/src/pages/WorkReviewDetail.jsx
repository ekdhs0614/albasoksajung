import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { globalReviewsData } from '../data/globalKakaoData';
import '../styles/WorkReviewDetail.css';

export default function WorkReviewDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 전역 데이터에서 후기 찾기
    if (globalReviewsData && globalReviewsData.length > 0) {
      const foundReview = globalReviewsData.find(r => r._id === id);
      setReview(foundReview || null);
    }
    setLoading(false);
  }, [id]);

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>로딩 중...</div>;
  }

  if (!review) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>후기를 찾을 수 없습니다.</p>
        <button onClick={() => navigate('/reviews')} style={{ marginTop: '20px', padding: '10px 20px' }}>
          후기 목록으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="review-detail-container">
      <div className="review-detail-content">
        <button onClick={() => navigate(-1)} className="back-btn">← 돌아가기</button>
        
        <div className="review-header">
          <h1>{review.shopName}</h1>
          <div className="rating">
            {'⭐'.repeat(review.rating)} {review.rating}.0
          </div>
        </div>

        <div className="review-info">
          <p><strong>작성자:</strong> {review.author || '익명'}</p>
          <p><strong>작성일:</strong> {review.createdAt ? new Date(review.createdAt).toLocaleDateString('ko-KR') : '미정'}</p>
        </div>

        <div className="review-content">
          <h3>후기 내용</h3>
          <p>{review.content}</p>
        </div>

        {review.keywords && review.keywords.length > 0 && (
          <div className="keywords">
            <h3>주요 키워드</h3>
            <div className="keyword-list">
              {review.keywords.map((keyword, idx) => (
                <span key={idx} className="keyword-tag">{keyword}</span>
              ))}
            </div>
          </div>
        )}

        {review.qnas && review.qnas.length > 0 && (
          <div className="qna-section">
            <h3>Q&A ({review.qnas.length})</h3>
            <div className="qna-list">
              {review.qnas.map((qna) => (
                <div key={qna.id} className="qna-item">
                  <div className="question">
                    <strong>Q:</strong> {qna.question}
                  </div>
                  {qna.answer && (
                    <div className="answer">
                      <strong>A:</strong> {qna.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
