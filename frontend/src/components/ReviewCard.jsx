import { useNavigate } from 'react-router-dom';
import './ReviewCard.css';

function ReviewCard({ review }) {
  const navigate = useNavigate();

  const handleShopClick = () => {
    if (review.shopId) {
      navigate(`/shops/${review.shopId}`);
    }
  };

  return (
    <div className="review-card">
      <div className="review-card-header">
        <h3 
          className="shop-name"
          onClick={handleShopClick}
          style={{ cursor: 'pointer' }}
        >
          {review.shopName || '가게명 미등록'}
        </h3>
        <div className="review-rating">
          <span className="stars">{'⭐'.repeat(review.rating)}</span>
          <span className="rating-number">{review.rating}/5</span>
        </div>
      </div>

      <p className="review-content">{review.content}</p>

      <div className="review-card-footer">
        <span className="review-date">
          {new Date(review.createdAt).toLocaleDateString('ko-KR')}
        </span>
        <button 
          onClick={handleShopClick}
          className="btn-link"
        >
          가게 보기 →
        </button>
      </div>
    </div>
  );
}

export default ReviewCard;