/**
 * Star Rating Component
 * 별점 표시 및 선택
 */

import './StarRating.css';

function StarRating({ rating = 0, onRatingChange, interactive = false }) {
  const handleClick = (value) => {
    if (interactive && onRatingChange) {
      onRatingChange(value);
    }
  };

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`star ${star <= rating ? 'filled' : ''}`}
          onClick={() => handleClick(star)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          ⭐
        </span>
      ))}
      {interactive && <span className="rating-text">{rating}/5</span>}
    </div>
  );
}

export default StarRating;