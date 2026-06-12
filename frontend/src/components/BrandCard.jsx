import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/BrandCard.css';

export default function BrandCard({ brand }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/brand/${brand._id}`);
  };

  return (
    <div className="brand-card" onClick={handleClick}>
      <div className="brand-logo">
        {brand.logo}
      </div>
      <div className="brand-info">
        <h3 className="brand-name">{brand.name}</h3>
        <p className="brand-category">{brand.category}</p>
        <div className="brand-stats">
          <span className="stat">
            ⭐ {(brand.averageRating || 0).toFixed(1)}
          </span>
          <span className="stat">
            📝 {brand.reviewCount || 0}
          </span>
        </div>
      </div>
    </div>
  );
}